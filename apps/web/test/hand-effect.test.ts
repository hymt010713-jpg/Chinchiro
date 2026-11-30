import { describe, expect, it } from 'vitest';
import { judge, judgeThree, HOLD_AFTER_LAND_MS } from '@chinchiro/rules';
import { handEffect, isBlackoutPin, BLACKOUT_MS } from '../src/lib/handEffect';

describe('3個版の演出とオンライン待ち時間', () => {
  it.each([
    [[2,2,2], [2,2,2,2,3]],
    [[4,5,6], [2,2,2,4,5]],
  ])('対応する5個版と同じ演出・表示時間になる：%j', (three, five) => {
    const a = judgeThree(three), b = judge(five, { shintaki: false });
    expect(handEffect(a)).toBe(handEffect(b));
    expect(HOLD_AFTER_LAND_MS[a.tier]).toBe(HOLD_AFTER_LAND_MS[b.tier]);
  });
  it('暗転は3個版ピンゾロだけで、暗転後の演出時間を確保する', () => {
    const three = judgeThree([1,1,1]);
    expect(isBlackoutPin(three)).toBe(true);
    expect(isBlackoutPin(judge([1,1,1,2,3], { shintaki: false }))).toBe(false);
    expect(HOLD_AFTER_LAND_MS[three.tier] - BLACKOUT_MS).toBe(2950);
    expect(three.win).toBe(5);
  });
});
