/** Subir la versión vuelve a pedir la aceptación a todos antes de sincronizar. */
export const PRIVACY_NOTICE_VERSION = 2;

export interface NoticeDetails {
  /** Quién responde por los datos y dónde escribirle. */
  responsible: string;
  contact: string;
  databaseRegion: string;
}

/** Mientras falte, el aviso se muestra como borrador y no se debe abrir el registro. */
export const NOTICE_DETAILS: NoticeDetails | null = {
  responsible: 'Jesus Stiven Ortiz Ortiz',
  contact: 'jesusstivenortiz0@gmail.com',
  databaseRegion: 'Estados Unidos (nam5)',
};
