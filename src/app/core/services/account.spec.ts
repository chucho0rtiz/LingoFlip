import { TestBed } from '@angular/core/testing';
import { CLOUD } from '../cloud/cloud';
import { FakeCloud } from '../cloud/testing';
import { PERSON, ProgressRepository } from '../data/progress-repository';
import { LOCAL_PERSON, PROGRESS_STORES } from '../db/db';
import { openTestDb } from '../db/testing';
import { oldProgressDevice, summarize } from '../domain/progress';
import { AccountService } from './account.service';
import { FileExportService } from './file-export.service';
import { NameService } from './name.service';
import { PersonService } from './person.service';
import { StorageService } from './storage.service';
import { SyncService } from './sync.service';

const go = { id: 'go', en: 'go', es: 'ir' };
const switchTo = vi.fn();
const download = vi.fn();
let cloud: FakeCloud;

/** Abre la aplicación de nuevo en este equipo como `person`. */
async function open(person: string) {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      { provide: PERSON, useValue: person },
      { provide: CLOUD, useValue: async () => cloud },
      { provide: PersonService, useValue: { switchTo } },
      { provide: FileExportService, useValue: { download, canShare: () => false } },
    ],
  });
  const storage = TestBed.inject(StorageService);
  await storage.whenLoaded;
  return { storage, sync: TestBed.inject(SyncService), account: TestBed.inject(AccountService), repository: TestBed.inject(ProgressRepository) };
}

const answer = (device: string, correct: number, incorrect: number, id = 'go') => ({ answers: [{ id, device, correct, incorrect }] });
const cloudTotal = () => summarize(cloud.read()).wordStats['go'];

describe('cuenta y sincronización', () => {
  beforeEach(async () => {
    localStorage.clear();
    switchTo.mockReset();
    download.mockReset();
    cloud = new FakeCloud();
    for (const person of [LOCAL_PERSON, 'ana', 'luis']) {
      const db = await openTestDb(person);
      await Promise.all(PROGRESS_STORES.map(store => db.clear(store)));
    }
  });

  it('el menú dice «Iniciar sesión» hasta que se entra', async () => {
    expect((await open(LOCAL_PERSON)).account.profileLabel()).toBe('Iniciar sesión');
    expect((await open('ana')).account.profileLabel()).toBe('Mi perfil');
  });

  it('sin cuenta no se envía nada', async () => {
    const { storage, sync } = await open(LOCAL_PERSON);
    await storage.recordAnswer(go, true);
    sync.start();
    await sync.sync();
    expect(cloud.exchanges).toBe(0);
  });

  it('suma lo de otro equipo, y repetir no cambia nada', async () => {
    cloud.user = { id: 'ana', email: '', name: 'Ana' };
    cloud.addFromOtherDevice(answer('celular', 2, 1));
    const { storage, sync } = await open('ana');
    await storage.recordAnswer(go, true);
    await sync.sync();
    await sync.sync();
    expect(storage.wordStats()['go']).toEqual({ correct: 3, incorrect: 1 });
    expect(cloudTotal()).toEqual({ correct: 3, incorrect: 1 });
    expect(sync.state().kind).toBe('done');
  });

  it('una respuesta dada mientras se sincroniza no se pierde', async () => {
    const { storage, sync } = await open('ana');
    cloud.addFromOtherDevice(answer('celular', 1, 0));
    cloud.meanwhile = async () => {
      cloud.meanwhile = async () => undefined;
      await storage.recordAnswer(go, true);
    };
    await sync.sync();
    expect(storage.wordStats()['go']).toEqual({ correct: 2, incorrect: 0 });
    await sync.sync();
    expect(cloudTotal()).toEqual({ correct: 2, incorrect: 0 });
    expect((await open('ana')).storage.wordStats()['go']).toEqual({ correct: 2, incorrect: 0 });
  });

  it.each(['offline', 'quota', 'denied', 'signed-out'] as const)('con la nube en "%s" se sigue estudiando y luego se envía', async failure => {
    const { storage, sync } = await open('ana');
    cloud.failure = failure;
    await storage.recordAnswer(go, true);
    await sync.sync();
    expect(sync.state()).toEqual({ kind: 'failed', reason: failure });
    await storage.recordAnswer(go, true);
    cloud.failure = null;
    await sync.sync();
    expect(cloudTotal()).toEqual({ correct: 2, incorrect: 0 });
  });

  it('un navegador clonado, con el mismo identificador, estrena contador', async () => {
    const { storage, sync, repository } = await open('ana');
    await storage.recordAnswer(go, true);
    const [{ device }] = (await repository.load()).answers;
    cloud.addFromOtherDevice(answer(device, 5, 0));
    await sync.sync();
    await storage.recordAnswer(go, true);
    const devices = new Set((await repository.load()).answers.map(row => row.device));
    expect(devices.size).toBe(2);
    expect(storage.wordStats()['go']).toEqual({ correct: 6, incorrect: 0 });
  });

  it('con dos avances antiguos distintos no cambia nada hasta que se elige', async () => {
    const { storage, sync, repository } = await open('ana');
    await repository.merge({ days: [], reviews: [], savedWords: [], ...answer(oldProgressDevice('pc'), 5, 0) });
    cloud.addFromOtherDevice(answer(oldProgressDevice('celular'), 1, 4));
    await sync.sync();
    expect(sync.state()).toMatchObject({ kind: 'conflict', totals: { mine: { correct: 5 }, theirs: { correct: 1 } } });
    await sync.sync();
    expect(cloudTotal()).toEqual({ correct: 1, incorrect: 4 });
    await sync.sync('theirs');
    expect(storage.wordStats()['go']).toEqual({ correct: 1, incorrect: 4 });
    expect(cloudTotal()).toEqual({ correct: 1, incorrect: 4 });
  });

  it('al entrar pregunta de quién es el avance del equipo, y lo lleva solo si se acepta', async () => {
    const { storage, account } = await open(LOCAL_PERSON);
    await storage.recordAnswer(go, true);
    expect(await account.signIn()).toBeNull();
    expect(account.state().kind).toBe('found-progress');
    expect(switchTo).not.toHaveBeenCalled();

    await account.bringProgress({ id: 'ana', email: '', name: 'Ana' });
    expect(switchTo).toHaveBeenCalledWith('ana');
    expect((await open(LOCAL_PERSON)).storage.wordStats()).toEqual({});
    expect((await open('ana')).storage.wordStats()['go']).toEqual({ correct: 1, incorrect: 0 });
  });

  it('sin aceptar el aviso no se envía nada, y al aceptarlo se envía', async () => {
    cloud.hasAccepted = false;
    const { storage, sync, account } = await open('ana');
    await storage.recordAnswer(go, true);
    await sync.sync();
    expect(sync.state()).toEqual({ kind: 'failed', reason: 'consent' });
    expect(sync.needsAttention()).toBe(true);
    expect(cloud.read().answers).toEqual([]);
    expect(await account.acceptNotice(null)).toBeNull();
    expect(cloudTotal()).toEqual({ correct: 1, incorrect: 0 });
  });

  describe('registro nuevo', () => {
    beforeEach(() => {
      cloud.hasAge = false;
      cloud.hasAccepted = false;
    });

    it('queda incompleto hasta decir la edad, también al volver a abrir', async () => {
      const { account, sync } = await open(LOCAL_PERSON);
      expect(await account.signIn()).toBeNull();
      expect(account.state().kind).toBe('incomplete');
      expect(switchTo).not.toHaveBeenCalled();
      expect(cloud.exchanges).toBe(0);
      expect(sync.hasAccount).toBe(false);

      const again = (await open(LOCAL_PERSON)).account;
      expect(again.isIncomplete()).toBe(true);
      await again.load();
      expect(again.state()).toMatchObject({ kind: 'incomplete', user: { name: 'Ana' } });

      expect(await again.completeRegistration(cloud.user!, '25-34', 'Lola')).toBeNull();
      expect(again.isIncomplete()).toBe(false);
      expect(switchTo).toHaveBeenCalledWith('ana');
      await (await open('ana')).account.load();
      expect(cloud.user!.name).toBe('Lola');
    });

    it('después de completarlo pregunta por el avance del equipo', async () => {
      const { storage, account } = await open(LOCAL_PERSON);
      await storage.recordAnswer(go, true);
      await account.signIn();
      await account.completeRegistration(cloud.user!, '25-34', 'Ana');
      expect(account.state().kind).toBe('found-progress');
    });

    it('un menor o quien cancela no deja nada en la nube, y su avance sigue', async () => {
      const { storage, account } = await open(LOCAL_PERSON);
      await storage.recordAnswer(go, true);
      await account.signIn();
      expect(await account.discardRegistration()).toBeNull();
      expect(cloud.user).toBeNull();
      expect(account.isIncomplete()).toBe(false);
      expect(account.state().kind).toBe('signed-out');
      expect(storage.wordStats()['go']).toEqual({ correct: 1, incorrect: 0 });
    });

    it('con el registro cerrado tampoco queda nada', async () => {
      const { account } = await open(LOCAL_PERSON);
      await account.signIn();
      cloud.failure = 'denied';
      expect(await account.completeRegistration(cloud.user!, '25-34', 'Ana')).toBe('denied');
      expect(cloud.user).toBeNull();
      expect(switchTo).not.toHaveBeenCalled();
    });

    it('a una cuenta sin edad se le pide antes de enviar', async () => {
      const { storage, sync, account } = await open('ana');
      await storage.recordAnswer(go, true);
      await sync.sync();
      expect(sync.state()).toEqual({ kind: 'failed', reason: 'incomplete' });
      expect(sync.needsAttention()).toBe(true);
      await account.acceptNotice('25-34');
      expect(cloudTotal()).toEqual({ correct: 1, incorrect: 0 });
    });
  });

  it('cuenta a un menor una sola vez por equipo, y reintenta si falló', async () => {
    const { account } = await open(LOCAL_PERSON);
    cloud.failure = 'offline';
    await account.countUnderage();
    expect(cloud.underage).toBe(0);
    cloud.failure = null;
    await account.countUnderage();
    await account.countUnderage();
    expect(cloud.underage).toBe(1);
    expect(switchTo).not.toHaveBeenCalled();
  });

  it('si no se puede entrar no cambia nada', async () => {
    const { storage, account } = await open(LOCAL_PERSON);
    await storage.recordAnswer(go, true);
    cloud.failure = 'denied';
    expect(await account.signIn()).toBe('denied');
    expect(switchTo).not.toHaveBeenCalled();
    expect(storage.wordStats()['go']).toEqual({ correct: 1, incorrect: 0 });
  });

  it('Ana sale y Luis entra: no ve ni envía nada de Ana', async () => {
    const ana = await open('ana');
    cloud.user = { id: 'ana', email: '', name: 'Ana' };
    await ana.storage.recordAnswer(go, true);
    await ana.account.signOut();
    expect(switchTo).toHaveBeenCalledWith(LOCAL_PERSON);
    expect(cloudTotal()).toEqual({ correct: 1, incorrect: 0 });
    expect((await open(LOCAL_PERSON)).storage.wordStats()).toEqual({});

    const luis = await open('luis');
    expect(luis.storage.wordStats()).toEqual({});
    await luis.sync.sync();
    expect(cloud.read('luis').answers).toEqual([]);
  });

  it('borrar la cuenta limpia la nube y deja el avance en el equipo', async () => {
    const { storage, account, sync } = await open('ana');
    cloud.user = { id: 'ana', email: '', name: 'Ana' };
    await storage.recordAnswer(go, true);
    await sync.sync();
    expect(await account.deleteAccount()).toBeNull();
    expect(cloud.read().answers).toEqual([]);
    expect((await open(LOCAL_PERSON)).storage.wordStats()['go']).toEqual({ correct: 1, incorrect: 0 });
  });

  it('si al dejar la cuenta había otro avance antiguo, lo entrega en un archivo', async () => {
    const local = await open(LOCAL_PERSON);
    await local.repository.merge({ days: [], reviews: [], savedWords: [], ...answer(oldProgressDevice('x'), 5, 0) });
    const ana = await open('ana');
    await ana.repository.merge({ days: [], reviews: [], savedWords: [], ...answer(oldProgressDevice('y'), 1, 4) });
    expect(await ana.account.leaveAccount()).toBeNull();
    expect(download.mock.calls[0][1]).toContain('anterior:x');
    expect((await open(LOCAL_PERSON)).storage.wordStats()['go']).toEqual({ correct: 1, incorrect: 4 });
  });

  describe('nombre o alias', () => {
    const account = async (person: string) => {
      const app = await open(person);
      return { ...app, names: TestBed.inject(NameService) };
    };

    it('sin cuenta queda solo en este equipo', async () => {
      const { account: local } = await account(LOCAL_PERSON);
      expect(await local.saveName('  Lola ')).toBeNull();
      expect((await account(LOCAL_PERSON)).names.name()).toBe('Lola');
      expect((await account('ana')).names.name()).toBe('');
    });

    it('con cuenta se ve en otro equipo, y se puede quitar', async () => {
      cloud.user = { id: 'ana', email: '', name: 'Ana' };
      await (await account('ana')).account.saveName('Lola');
      localStorage.clear();
      const other = await account('ana');
      await other.account.load();
      expect(other.names.name()).toBe('Lola');
      await other.account.saveName('');
      expect(cloud.user.name).toBe('');
    });

    it('sin internet no se pierde y se envía después', async () => {
      cloud.user = { id: 'ana', email: '', name: 'Ana' };
      cloud.failure = 'offline';
      expect(await (await account('ana')).account.saveName('Lola')).toBe('offline');
      cloud.failure = null;
      const again = await account('ana');
      await again.account.load();
      expect(again.names.name()).toBe('Lola');
      expect(cloud.user.name).toBe('Lola');
    });

    it('quien ya tenía cuenta conserva el suyo aunque en el equipo hubiera otro', async () => {
      const local = await account(LOCAL_PERSON);
      await local.storage.recordAnswer(go, true);
      await local.account.saveName('Lola');
      await local.account.signIn();
      await local.account.bringProgress(cloud.user!);
      expect((await account('ana')).names.name()).toBe('Ana');
      expect((await account(LOCAL_PERSON)).names.name()).toBe('');
    });

    it('va con el avance: al llevarlo a la cuenta y al borrarla', async () => {
      const local = await account(LOCAL_PERSON);
      await local.storage.recordAnswer(go, true);
      await local.account.saveName('Lola');
      await local.account.bringProgress({ id: 'ana', email: '', name: 'Ana' });
      cloud.user = { id: 'ana', email: '', name: 'Ana' };
      const ana = await account('ana');
      expect(ana.names.name()).toBe('Lola');
      await ana.account.deleteAccount();
      expect((await account(LOCAL_PERSON)).names.name()).toBe('Lola');
      expect((await account('ana')).names.name()).toBe('');
    });
  });
});
