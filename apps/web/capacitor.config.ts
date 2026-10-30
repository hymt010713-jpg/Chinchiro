import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // 署名用Teamを決めた時点で、所有する識別子に確定する。
  appId: 'com.hymt010713.chinchiro',
  appName: 'チンチロ五',
  webDir: 'dist',
  backgroundColor: '#0f1a2b',
  ios: { contentInset: 'never', preferredContentMode: 'mobile' },
};

export default config;
