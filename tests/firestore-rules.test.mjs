// Se ejecuta con el simulador: ver `test:rules` en package.json.
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, collection, getDocs, writeBatch } from 'firebase/firestore';

let env;
const as = (uid, email = `${uid}@example.com`, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).firestore();
const shard = (db, person, id = '0') => doc(db, 'people', person, 'progress', id);
const consent = (db, person) => doc(db, 'people', person, 'consent', 'privacy');
const acceptance = (extra = {}) => ({ version: 1, isAdult: true, acceptedAt: serverTimestamp(), ...extra });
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
    for (const name of ['ana', 'luis', 'sara']) await setDoc(doc(context.firestore(), 'invited', `${name}@example.com`), {});
    for (const name of ['ana', 'luis', 'eva']) await setDoc(consent(context.firestore(), name), { version: 1 });
  });
});
after(() => env.cleanup());

test('una persona invitada lee y guarda lo suyo, las ocho partes a la vez', async () => {
  const db = as('ana');
  await assertSucceeds(getDoc(shard(db, 'ana')));
  const batch = writeBatch(db);
  for (let i = 0; i < 8; i++) batch.set(shard(db, 'ana', String(i)), content());
  await assertSucceeds(batch.commit());
});

test('sin aceptar el aviso no se guarda avance', async () => {
  const db = as('sara');
  await assertFails(setDoc(shard(db, 'sara'), content()));
  for (const wrong of [{ isAdult: false }, { version: 0 }, { version: 'x' }, { acceptedAt: new Date(0) }, { otro: 1 }]) {
    await assertFails(setDoc(consent(db, 'sara'), acceptance(wrong)));
  }
  await assertSucceeds(setDoc(consent(db, 'sara'), acceptance()));
  await assertSucceeds(setDoc(shard(db, 'sara'), content()));
});

test('nadie acepta por otra persona, ni sin invitación', async () => {
  await assertFails(setDoc(consent(as('luis'), 'sara'), acceptance()));
  await assertFails(getDoc(consent(as('luis'), 'ana')));
  await assertFails(setDoc(consent(as('eva'), 'eva'), acceptance()));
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

test('quien no está invitado, o no verificó su correo, no lee ni guarda', async () => {
  for (const [person, db] of [['eva', as('eva')], ['ana', as('ana', 'ana@example.com', false)]]) {
    await assertFails(getDoc(shard(db, person)));
    await assertFails(setDoc(shard(db, person), content()));
  }
});

test('la lista de invitados no se puede leer ni cambiar', async () => {
  const db = as('ana');
  await assertFails(getDoc(doc(db, 'invited', 'luis@example.com')));
  await assertFails(getDocs(collection(db, 'invited')));
  await assertFails(setDoc(doc(db, 'invited', 'eva@example.com'), {}));
});

test('retirar la invitación corta el acceso, pero deja borrar lo propio', async () => {
  const db = as('ana');
  await setDoc(shard(db, 'ana'), content());
  await env.withSecurityRulesDisabled(context => deleteDoc(doc(context.firestore(), 'invited', 'ana@example.com')));
  await assertFails(getDoc(shard(db, 'ana')));
  await assertFails(setDoc(shard(db, 'ana'), content()));
  await assertSucceeds(deleteDoc(shard(db, 'ana')));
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
