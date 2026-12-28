import type { CloudConfig } from './cloud-config.model';

/** El prefijo `demo-` impide que los simuladores toquen un proyecto real. */
export const CLOUD_CONFIG: CloudConfig | null = {
  apiKey: 'demo',
  authDomain: 'demo-lingoflip.firebaseapp.com',
  projectId: 'demo-lingoflip',
  emulators: { auth: 'http://127.0.0.1:9099', firestoreHost: '127.0.0.1', firestorePort: 8085 },
};
