// Pruebas de la grabación con un Google simulado: no usan clave ni internet. npm run test:audio
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

const require = createRequire(import.meta.url);
const { GoogleVoice, billedCharacters, voiceInput } = require('../scripts/audio/google-voice.js');
const { recordAll } = require('../scripts/audio/record-all.js');
const { RecordingList, loadPronunciations, textsToRecord, vocabularyItems } = require('../scripts/audio/recordings.js');
const { chooseSample } = require('../scripts/audio/sample.js');
const { Spending } = require('../scripts/audio/spending.js');

const MP3 = Buffer.from([0xff, 0xf3, 0x44, 0xc4, 0, 0]).toString('base64');
const answer = (status, body) => ({ ok: status === 200, status, json: async () => body });
const audioAnswer = () => answer(200, { audioContent: MP3 });
const words = count => Array.from({ length: count }, (_, i) => ({ key: `word ${i}`, text: `word ${i}`, kind: 'word' }));

let folder;
beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'audios-')); });
afterEach(() => rmSync(folder, { recursive: true, force: true }));

function setUp({ request = async () => audioAnswer(), limit = 1_000_000 } = {}) {
  const spending = new Spending({ file: join(folder, 'usage.json'), limit, month: '2026-12' });
  const list = new RecordingList(join(folder, 'recordings.json'));
  const voice = new GoogleVoice({ apiKey: 'prueba', spend: count => spending.spend(count), request, waits: [0, 0] });
  const run = (pending, options = {}) => recordAll({ pending: list.pending(pending), voice, list, spending, folder, interval: 0, ...options });
  return { spending, list, run };
}
const mp3Files = () => readdirSync(folder).filter(name => name.endsWith('.mp3'));

test('graba todo una sola vez y lo anota', async () => {
  const { list, run, spending } = setUp();
  const texts = words(60);
  assert.deepEqual(await run(texts), { done: 60, failed: [], stopReason: null });
  assert.equal(mp3Files().length, 60);
  assert.equal(new Set(Object.values(list.entries).map(({ file }) => file)).size, 60);
  assert.equal(spending.used, texts.reduce((total, { text }) => total + text.length, 0));
  assert.equal(setUp().list.pending(texts).length, 0);
});

test('se detiene antes de pasar el tope, también al repetir el comando', async () => {
  const texts = words(60);
  const { run } = setUp({ limit: 100 });
  const { stopReason, done } = await run(texts);
  assert.match(stopReason, /Tope propio/);
  assert.ok(done > 0 && done < 60);
  const again = setUp({ limit: 100 });
  assert.ok(again.spending.used > 90 && again.spending.used <= 100);
  assert.equal((await again.run(texts)).done, 0);
});

test('los reintentos también cuentan para el tope', async () => {
  let calls = 0;
  const { run, spending } = setUp({ request: async () => (++calls === 1 ? answer(500) : audioAnswer()) });
  assert.equal((await run(words(1))).done, 1);
  assert.equal(spending.used, 2 * 'word 0'.length);
});

test('con la clave rechazada se detiene enseguida', async () => {
  for (const response of [answer(403), answer(400, { error: { status: 'INVALID_ARGUMENT', message: 'API key not valid.' } })]) {
    let calls = 0;
    const { run } = setUp({ request: async () => { calls++; return response; } });
    const { done, stopReason } = await run(words(50));
    assert.equal(done, 0);
    assert.match(stopReason, /Google/);
    assert.ok(calls <= 5, `${calls} peticiones`);
  }
});

test('un texto rechazado no detiene a los demás', async () => {
  const request = async (url, { body }) => (body.includes('"word 3"') ? answer(400, { error: { status: 'INVALID_ARGUMENT' } }) : audioAnswer());
  const { done, failed, stopReason } = await setUp({ request }).run(words(10));
  assert.deepEqual([done, failed.map(({ text }) => text), stopReason], [9, ['word 3'], null]);
});

test('si se corta, sigue con lo que falta y no repite números', async () => {
  let isStopRequested = false;
  const texts = words(60);
  await setUp().run(texts, { onProgress: count => { isStopRequested = count >= 20; }, isStopRequested: () => isStopRequested });
  const { list, run } = setUp();
  const missing = list.pending(texts).length;
  assert.ok(missing > 0 && missing <= 40);
  assert.equal((await run(texts)).done, missing);
  assert.equal(new Set(Object.values(list.entries).map(({ file }) => file)).size, 60);
});

test('no pasa del máximo de archivos del sitio', async () => {
  const { run } = setUp();
  const { stopReason } = await run(words(30), { maxFiles: 10 });
  assert.match(stopReason, /10 archivos/);
  assert.equal(mp3Files().length, 10);
});

test('la clave no va en la dirección', async () => {
  let address = '';
  await setUp({ request: async url => { address = url; return audioAnswer(); } }).run(words(1));
  assert.ok(!address.includes('prueba'));
});

test('indica el sonido exacto y lee las opciones separadas', () => {
  assert.equal(voiceInput({ text: 'read', ipa: 'ˈɹɛd' }).ssml, '<speak><phoneme alphabet="ipa" ph="ˈɹɛd">read</phoneme></speak>');
  assert.equal(voiceInput({ text: 'sneaked/snuck' }).text, 'sneaked, snuck');
});

test('vuelve a grabar solo lo que cambió de pronunciación', async () => {
  const { list, run } = setUp();
  await run([{ key: 'live', text: 'live', kind: 'word' }]);
  const guided = [{ key: 'live', text: 'live', kind: 'word', ipa: 'ˈlɪv' }];
  assert.equal((await run(guided)).done, 1);
  assert.equal(list.entries.live.file, 1);
  assert.equal(list.pending(guided).length, 0);
});

test('el vocabulario real cabe en el tope y en el sitio', () => {
  const texts = textsToRecord(vocabularyItems(), loadPronunciations());
  const list = new RecordingList();
  const pending = list.pending(texts);
  assert.equal(new Set(texts.map(({ key }) => key)).size, texts.length);
  assert.ok(pending.reduce((total, text) => total + billedCharacters(text), 0) < 400_000);
  assert.ok(list.fileCount + pending.length < 19_900);
});

test('las pronunciaciones usan solo sonidos que Google admite', () => {
  const symbols = /^(?:[pbtdkɡmnŋfvszθðʃʒhlɹʧʤjwæəɚɛɪʊʌ]|[ɑiɔu]ː|aɪ|aʊ|eɪ|ɔɪ|oʊ|ˈ|ˌ)+$/u;
  for (const [key, { ipa }] of Object.entries(loadPronunciations())) assert.match(ipa, symbols, key);
});

test('la muestra trae 20 grabaciones variadas', () => {
  const sample = chooseSample(textsToRecord(vocabularyItems(), loadPronunciations()));
  assert.equal(new Set(sample).size, 20);
  assert.ok(sample.some(({ key }) => key === 'read (past)') && sample.filter(({ kind }) => kind === 'example').length >= 8);
});
