import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { judge, judgeThree } from '@chinchiro/rules';

const impact = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true, isPluginAvailable: () => true } }));
vi.mock('@capacitor/haptics', () => ({ Haptics: { impact }, ImpactStyle: { Heavy: 'HEAVY', Medium: 'MEDIUM', Light: 'LIGHT' } }));

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  impact.mockClear();
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('document', { visibilityState: 'visible' });
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() });
});
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('iPhoneの触覚', () => {
  it('ピンゾロは暗転中に連打せず、650ms後から祝福し、途中で止められる', async () => {
    const h = await import('../src/lib/haptics');
    h.vibrateHand(judgeThree([1,1,1]));
    expect(impact).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(649);
    expect(impact).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(impact).toHaveBeenCalledTimes(2);
    h.stopVibration();
    await vi.runAllTimersAsync();
    expect(impact).toHaveBeenCalledTimes(2);
  });
  it('Vibration APIなしでも四面が3回、五面が4回の触覚になる', async () => {
    const h = await import('../src/lib/haptics');
    expect(h.canVibrate()).toBe(true);
    h.vibrateHand(judge([2, 2, 2, 2, 3], { shintaki: false }));
    expect(impact).toHaveBeenCalledWith({ style: 'MEDIUM' });
    await vi.runAllTimersAsync();
    expect(impact).toHaveBeenCalledTimes(3);
    impact.mockClear();
    h.vibrateHand(judge([2, 2, 2, 2, 2], { shintaki: false }));
    await vi.runAllTimersAsync();
    expect(impact).toHaveBeenCalledTimes(4);
    expect(impact.mock.calls.every(([arg]) => arg.style === 'HEAVY')).toBe(true);
  });

  it.each(['off', 'background', 'stop'])('連打中の%sで残りを取り消す', async (reason) => {
    const h = await import('../src/lib/haptics');
    h.vibrateHand(judge([1, 1, 1, 1, 1], { shintaki: false }));
    if (reason === 'off') h.setVibrationEnabled(false);
    else if (reason === 'background') h.setHapticsActive(false);
    else h.stopVibration();
    await vi.runAllTimersAsync();
    expect(impact).toHaveBeenCalledTimes(1);
  });

  it('非表示中は鳴らさず、復帰時に古い連打を再生しない', async () => {
    const h = await import('../src/lib/haptics');
    h.setHapticsActive(false);
    h.vibrate(100);
    await vi.runAllTimersAsync();
    expect(impact).not.toHaveBeenCalled();
    h.setHapticsActive(true);
    h.vibrate(12);
    expect(impact).toHaveBeenCalledWith({ style: 'LIGHT' });
  });

  it('新しい演出が前の連打を置き換え、端末エラーでも続行する', async () => {
    const h = await import('../src/lib/haptics');
    impact.mockRejectedValueOnce(new Error('unavailable'));
    h.vibrate([100, 70, 100]);
    h.vibrate(12);
    await vi.runAllTimersAsync();
    expect(impact).toHaveBeenCalledTimes(2);
  });
});
