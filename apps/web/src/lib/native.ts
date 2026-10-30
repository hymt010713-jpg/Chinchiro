import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { setHapticsActive } from './haptics';

export function initializeNative() {
  if (!Capacitor.isNativePlatform()) return;
  void App.addListener('appStateChange', ({ isActive }) => {
    setHapticsActive(isActive);
  }).catch(() => { /* Web側のvisibilitychangeでも停止する */ });
}
