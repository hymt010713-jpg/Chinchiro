import { handEffect, isBlackoutPin, BLACKOUT_MS } from './handEffect';
import type { Hand } from '@chinchiro/rules';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

const KEY = 'chinchiro-go:vibration';
let enabled = true;
try {
  enabled = localStorage.getItem(KEY) !== 'off';
} catch { /* 保存できない環境では初期設定を使う */ }

const nativeHaptics = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Haptics');
const timers = new Set<ReturnType<typeof setTimeout>>();
let active = true;
export const canVibrate = () => nativeHaptics() || (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function');
export const isVibrationEnabled = () => enabled;

export function stopVibration() {
  for (const timer of timers) clearTimeout(timer);
  timers.clear();
  // 既に発火したiOSの短いimpactは中断できない。残りの連打を取り消す。
  if (!nativeHaptics()) {
    try { navigator.vibrate?.(0); } catch { /* 非対応でも続行 */ }
  }
}

export function setHapticsActive(value: boolean) {
  active = value;
  if (!value) stopVibration();
}

export function setVibrationEnabled(value: boolean) {
  enabled = value;
  if (!value) stopVibration();
  try { localStorage.setItem(KEY, value ? 'on' : 'off'); } catch { /* 設定はこの画面では有効 */ }
}

export function vibrate(pattern: number | number[]) {
  if (!enabled || !active || !canVibrate()) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  if (nativeHaptics()) {
    stopVibration();
    const parts = Array.isArray(pattern) ? pattern : [pattern];
    let delay = 0;
    parts.forEach((duration, i) => {
      if (i % 2 === 0 && duration > 0) {
        const impact = () => {
          if (!enabled || !active || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) return;
          const style = duration >= 100 ? ImpactStyle.Heavy : duration >= 50 ? ImpactStyle.Medium : ImpactStyle.Light;
          void Haptics.impact({ style }).catch(() => { /* 触覚が使えなくても対局は続く */ });
        };
        if (delay === 0) impact();
        else {
          const timer = setTimeout(() => { timers.delete(timer); impact(); }, delay);
          timers.add(timer);
        }
      }
      delay += duration;
    });
    return;
  }
  try { navigator.vibrate(pattern); } catch { /* 端末側で拒否されても対局を続行 */ }
}

export function vibrateHand(hand: Hand) {
  if (isBlackoutPin(hand)) {
    vibrate([12, BLACKOUT_MS - 12, 100, 70, 100, 70, 180, 110, 300]);
    return;
  }
  const key = handEffect(hand);
  if (key === 'gopin' || key === 'gozoro') {
    vibrate([100, 70, 100, 70, 180, 110, 300]);
  } else if (key === 'yonpin' || key === 'yonzoro') {
    vibrate([70, 50, 70, 50, 140]);
  } else if (key === 'shigoro') vibrate([20, 180, 35, 165, 60]);
  else if (key === 'arashi') vibrate([35, 125, 45, 75, 60, 40, 90]);
  else if (hand.tier === 'dai') vibrate([20, 40, 60]);
  else vibrate(12);
}
