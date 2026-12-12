import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.draftline.app',
  appName: 'Draftline',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
