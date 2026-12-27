import { Injectable } from '@angular/core';

export type ShareOutcome = 'shared' | 'cancelled' | 'failed';

/** Saca un archivo de texto de la aplicación: por el menú Compartir o como descarga. */
@Injectable({ providedIn: 'root' })
export class FileExportService {
  canShare(): boolean {
    return typeof navigator.canShare === 'function'
      && navigator.canShare({ files: [createSharedFile('prueba', '')] });
  }

  async share(name: string, text: string): Promise<ShareOutcome> {
    try {
      await navigator.share({ files: [createSharedFile(name, text)] });
      return 'shared';
    } catch (error) {
      return error instanceof DOMException && error.name === 'AbortError' ? 'cancelled' : 'failed';
    }
  }

  /** El navegador no informa si la descarga llegó a guardarse. */
  download(name: string, text: string): string {
    const fileName = `${name}.json`;
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return fileName;
  }
}

/** Va como .txt porque el menú Compartir de Chrome no admite archivos .json. */
function createSharedFile(name: string, text: string): File {
  return new File([text], `${name}.txt`, { type: 'text/plain' });
}
