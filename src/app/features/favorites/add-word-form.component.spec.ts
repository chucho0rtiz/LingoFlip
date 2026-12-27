import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ProgressRepository } from '@app/core/data/progress-repository';
import { StorageService } from '@app/core/services/storage.service';
import { AddWordFormComponent } from './add-word-form.component';

describe('AddWordFormComponent', () => {
  let fixture: ComponentFixture<AddWordFormComponent>;
  let storage: StorageService;
  let page: HTMLElement;

  const field = (name: string) => page.querySelector<HTMLInputElement>(`[name=${name}]`)!;
  const status = () => page.querySelector('[role=status]')?.textContent ?? '';
  const button = (text: string) => [...page.querySelectorAll('button')].find(b => b.textContent?.includes(text));

  async function fill(en: string, es: string): Promise<void> {
    for (const [name, value] of [['en', en], ['es', es]]) {
      field(name).value = value;
      field(name).dispatchEvent(new Event('input'));
    }
    await fixture.whenStable();
  }

  async function press(text: string): Promise<void> {
    button(text)!.click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(status()).not.toBe('');
    });
  }

  beforeEach(async () => {
    localStorage.clear();
    await new ProgressRepository().replaceAll({ favorites: [], customFavorites: [], mistakes: [], wordStats: [], practiceDays: [] });
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    storage = TestBed.inject(StorageService);
    await storage.whenLoaded;
    fixture = TestBed.createComponent(AddWordFormComponent);
    fixture.autoDetectChanges();
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('si falta un dato lo dice y conserva lo escrito', async () => {
    await fill('gig', '');
    await press('Agregar palabra');
    expect(status()).toContain('español');
    expect(field('en').value).toBe('gig');
  });

  it('guarda limpia de espacios y vacía el formulario', async () => {
    await fill('  gig  economy ', 'economía de encargos');
    await press('Agregar palabra');
    expect(storage.customFavorites()[0].en).toBe('gig economy');
    expect(field('en').value).toBe('');
  });

  it('si ya la tienes, avisa y conserva lo escrito', async () => {
    await storage.addCustomWord({ en: 'gig', es: 'concierto' });
    await fill('Gig', 'actuación');
    await press('Agregar palabra');
    expect(status()).toContain('Ya tienes');
    expect(field('es').value).toBe('actuación');
    expect(storage.customFavorites()).toHaveLength(1);
  });

  it('si está en el vocabulario con ese significado, ofrece guardar la oficial', async () => {
    await fill('Dog', 'perro');
    await press('Agregar palabra');
    expect(status()).toContain('ya está en el vocabulario');
    expect(button('Agregar otro significado')).toBeUndefined();
    button('Guardar la que ya existe')!.click();
    await vi.waitFor(() => expect(storage.favorites().map(w => w.en)).toEqual(['dog']));
    expect(storage.customFavorites()).toHaveLength(0);
  });

  it('permite agregar otro significado', async () => {
    await fill('dog', 'seguir de cerca');
    await press('Agregar palabra');
    button('Agregar otro significado')!.click();
    await vi.waitFor(() => expect(storage.customFavorites()).toHaveLength(1));
  });
});
