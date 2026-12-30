import pronunciations from '../../../../audio-site/pronunciations.json';
import { pastRecordingName } from './recording-name';

it('los pasados que suenan distinto tienen su propia grabación', () => {
  expect(pastRecordingName('read')).toBe('read (past)');
  expect(pastRecordingName('went')).toBe('went');
  const past = Object.keys(pronunciations).filter(name => name.endsWith(' (past)'));
  expect(past.map(name => pastRecordingName(name.replace(' (past)', '')))).toEqual(past);
});
