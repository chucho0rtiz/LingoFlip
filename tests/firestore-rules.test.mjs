// Se ejecuta con el simulador: ver `test:rules` en package.json.
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc, increment, collection, getDocs, writeBatch } from 'firebase/firestore';

let env;
const as = (uid, email = `${uid}@example.com`, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).firestore();
const shard = (db, person, id = '0') => doc(db, 'people', person, 'progress', id);
const consent = (db, person) => doc(db, 'people', person, 'consent', 'privacy');
const registration = db => doc(db, 'settings', 'registration');
const closeRegistration = () => env.withSecurityRulesDisabled(context => setDoc(registration(context.firestore()), { open: false }));
const acceptance = (extra = {}) => ({ version: 1, ageRange: '25-34', acceptedAt: serverTimestamp(), ...extra });
const content = (extra = {}) => ({ data: '{}', updatedAt: serverTimestamp(), ...extra });

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-reglas',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(registration(context.firestore()), { open: true });
    for (const name of ['ana', 'luis']) await setDoc(consent(context.firestore(), name), { version: 1 });
  });
});
after(() => env.cleanup());

test('una persona registrada lee y guarda lo suyo, las ocho partes a la vez', async () => {
  const db = as('ana');
  await assertSucceeds(getDoc(shard(db, 'ana')));
  const batch = writeBatch(db);
  for (let i = 0; i < 8; i++) batch.set(shard(db, 'ana', String(i)), content());
  await assertSucceeds(batch.commit());
});

test('sin aceptar el aviso no se guarda avance', async () => {
  const db = as('sara');
  await assertFails(setDoc(shard(db, 'sara'), content()));
  for (const wrong of [{ ageRange: '0-17' }, { ageRange: 30 }, { version: 0 }, { version: 'x' }, { acceptedAt: new Date(0) }, { otro: 1 }]) {
    await assertFails(setDoc(consent(db, 'sara'), acceptance(wrong)));
  }
  await assertSucceeds(setDoc(consent(db, 'sara'), acceptance()));
  await assertSucceeds(setDoc(shard(db, 'sara'), content()));
});

test('nadie acepta por otra persona, ni con un correo sin verificar', async () => {
  await assertFails(setDoc(consent(as('luis'), 'sara'), acceptance()));
  await assertFails(getDoc(consent(as('luis'), 'ana')));
  await assertFails(setDoc(consent(as('sara', 'sara@example.com', false), 'sara'), acceptance()));
  await assertFails(setDoc(consent(env.unauthenticatedContext().firestore(), 'sara'), acceptance()));
});

test('con el registro cerrado no entra nadie nuevo, y quien ya estaba sigue', async () => {
  await closeRegistration();
  await assertFails(setDoc(consent(as('sara'), 'sara'), acceptance()));
  await assertFails(setDoc(shard(as('sara'), 'sara'), content()));
  await assertSucceeds(setDoc(shard(as('ana'), 'ana'), content()));
  await assertSucceeds(setDoc(consent(as('ana'), 'ana'), acceptance({ version: 2 })));
});

test('si falta el interruptor, el registro está cerrado', async () => {
  await env.withSecurityRulesDisabled(context => deleteDoc(registration(context.firestore())));
  await assertFails(setDoc(consent(as('sara'), 'sara'), acceptance()));
});

test('nadie ve, cambia ni borra lo ajeno', async () => {
  await setDoc(shard(as('ana'), 'ana'), content());
  for (const db of [as('luis'), env.unauthenticatedContext().firestore()]) {
    await assertFails(getDoc(shard(db, 'ana')));
    await assertFails(setDoc(shard(db, 'ana'), content()));
    await assertFails(deleteDoc(shard(db, 'ana')));
    await assertFails(setDoc(doc(db, 'people', 'ana'), { deletedAt: serverTimestamp() }));
    await assertFails(getDocs(collection(db, 'people', 'ana', 'progress')));
  }
});

test('el contador de menores solo sube de uno en uno, y nadie lo lee', async () => {
  const counter = doc(env.unauthenticatedContext().firestore(), 'stats', 'audience');
  await assertFails(updateDoc(counter, { under18: increment(1) }));
  await env.withSecurityRulesDisabled(context => setDoc(doc(context.firestore(), 'stats', 'audience'), { under18: 0 }));
  await assertSucceeds(updateDoc(counter, { under18: increment(1) }));
  for (const wrong of [{ under18: increment(2) }, { under18: 0 }, { under18: increment(1), nombre: 'x' }]) {
    await assertFails(updateDoc(counter, wrong));
  }
  await assertFails(getDoc(counter));
  await assertFails(deleteDoc(counter));
});

test('nadie abre ni cierra el registro desde la aplicación', async () => {
  for (const db of [as('ana'), env.unauthenticatedContext().firestore()]) {
    await assertFails(getDoc(registration(db)));
    await assertFails(setDoc(registration(db), { open: true }));
  }
});

test('tras borrar la cuenta, otro equipo no puede volver a subir el avance', async () => {
  const db = as('ana');
  await setDoc(shard(db, 'ana'), content());
  const batch = writeBatch(db);
  batch.delete(shard(db, 'ana'));
  batch.set(doc(db, 'people', 'ana'), { deletedAt: serverTimestamp() });
  await assertSucceeds(batch.commit());
  await assertFails(setDoc(shard(db, 'ana'), content()));
  await assertFails(deleteDoc(doc(db, 'people', 'ana')));
  await assertFails(setDoc(consent(db, 'ana'), acceptance()));
});

test('solo se guarda lo previsto, y con un tamaño máximo', async () => {
  const db = as('ana');
  await assertFails(setDoc(shard(db, 'ana', '8'), content()));
  await assertFails(setDoc(shard(db, 'ana'), content({ otro: 1 })));
  await assertFails(setDoc(shard(db, 'ana'), content({ data: 5 })));
  await assertFails(setDoc(shard(db, 'ana'), content({ data: 'x'.repeat(1_000_000) })));
  await assertFails(setDoc(shard(db, 'ana'), content({ updatedAt: new Date(0) })));
  await assertFails(setDoc(doc(db, 'otra', 'cosa'), {}));
});
