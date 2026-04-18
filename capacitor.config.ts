import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.parcial.misiones',
  appName: 'Misiones',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      iconColor: '#2563eb',
    },
    Camera: {
      presentationStyle: 'fullscreen',
    },
  },
};

export default config;
