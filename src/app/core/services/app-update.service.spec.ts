import { TestBed } from '@angular/core/testing';
import { SwUpdate } from '@angular/service-worker';
import { NEVER } from 'rxjs';
import { AppUpdateService } from './app-update.service';

describe('AppUpdateService', () => {
  it.each([
    ['avisa si la consulta encuentra una versión, aunque no llegue el evento', async () => true, true],
    ['no avisa si no hay versión nueva', async () => false, false],
    ['no avisa si no hay internet', async () => { throw new Error('sin internet'); }, false],
  ])('%s', async (_name, checkForUpdate, expected) => {
    TestBed.configureTestingModule({
      providers: [{ provide: SwUpdate, useValue: { isEnabled: true, versionUpdates: NEVER, unrecoverable: NEVER, checkForUpdate } }],
    });
    const service = TestBed.inject(AppUpdateService);
    document.dispatchEvent(new Event('visibilitychange'));
    await new Promise(resolve => setTimeout(resolve));
    expect(service.isReady()).toBe(expected);
  });
});
