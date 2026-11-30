import { describe, expect, it } from 'vitest';
import { isRetryRoll, rollPresentationMs, LAND_DELAY_MS, rollAnimMs, DEFAULT_CONFIG, closeBets, createGame, currentRoller, judgeThree, makeRoll, mulberry32, nextRound, rollFor, type RoomConfig } from '../src';

const config: RoomConfig = { ...DEFAULT_CONFIG, diceCount: 3, shonben: true };
const players = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }];
const fixed = (dice: number[]) => ({ dice, shonben: false, hand: judgeThree(dice) });

describe('3個のチンチロ', () => {
  it('役なし1・2投目は着地だけ、3投目と他の役は通常の演出時間', () => {
    for (const attempt of [1,2,3]) {
      const roll = { ...fixed([1,3,5]), attempt };
      expect(isRetryRoll(roll)).toBe(attempt < 3);
      expect(rollPresentationMs(roll)).toBe(attempt < 3 ? LAND_DELAY_MS : rollAnimMs(roll.hand.tier));
      const win = { ...fixed([1,1,1]), attempt };
      expect(isRetryRoll(win)).toBe(false);
      expect(rollPresentationMs(win)).toBe(rollAnimMs(win.hand.tier));
    }
  });

  it('全216通りを判定し、並べ替えても同じ役・目になる', () => {
    const counts: Record<string, number> = {};
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) {
      const h = judgeThree([a,b,c]);
      expect(judgeThree([c,a,b]).rank).toBe(h.rank);
      expect(h.used.every(i => i < 3)).toBe(true);
      counts[h.key] = (counts[h.key] ?? 0) + 1;
    }
    expect(counts).toEqual({ pinzoro: 1, arashi: 5, me: 90, none: 108, hifumi: 6, shigoro: 6 });
  });

  it('強さと倍率はピンゾロ、ゾロ目、シゴロ、6〜1の目、役なし、ヒフミ', () => {
    const hands = [[1,1,1],[2,2,2],[4,5,6],[2,2,6],[2,2,1],[1,3,5],[1,2,3]].map(judgeThree);
    expect(hands.slice(0,3).map(h => h.win)).toEqual([5,3,2]);
    hands.slice(1).forEach((h,i) => expect(hands[i]!.rank).toBeGreaterThan(h.rank));
    expect(hands.at(-1)!.lose).toBe(2);
    expect(() => judgeThree([1,2,7])).toThrow();
    expect(() => judgeThree([1,2,3,4,5])).toThrow();
  });

  it('役なしは同じ人が3投まで。親も振り直し、精算は最後の出目だけ', () => {
    let s = closeBets(createGame(players, config, 0));
    s = rollFor(s, 'b', () => 0.5, fixed([1,3,5]));
    expect(currentRoller(s)).toBe('b');
    s = rollFor(s, 'b', () => 0.5, fixed([1,3,5]));
    expect(s.rolls.b!.attempt).toBe(2);
    s = rollFor(s, 'b', () => 0.5, fixed([1,1,1]));
    expect(currentRoller(s)).toBe('a');
    s = rollFor(s, 'a', () => 0.5, fixed([1,3,5]));
    expect(s.phase).toBe('oyaRoll');
    s = rollFor(s, 'a', () => 0.5, fixed([1,3,5]));
    s = rollFor(s, 'a', () => 0.5, fixed([1,3,5]));
    expect(s.phase).toBe('settled');
    expect(s.deltas).toEqual({ a: -500, b: 500 });
    expect(s.history).toHaveLength(1);
    expect(nextRound(s).rolls).toEqual({});
  });

  it('振り直し中のションベンでも直ちに次の人へ移る', () => {
    let s = closeBets(createGame(players, config, 0));
    s = rollFor(s, 'b', () => 0.5, fixed([1,3,5]));
    s = rollFor(s, 'b', () => 0);
    expect(s.rolls.b!.hand.key).toBe('shonben');
    expect(s.rolls.b!.attempt).toBe(2);
    expect(currentRoller(s)).toBe('a');
  });

  it.each([3,5] as const)('%i個版のションベンは毎投1％の境界で判定', diceCount => {
    const sample = (first: number) => {
      let n = 0;
      return makeRoll({ ...config, diceCount, shonben: false }, () => n++ === 0 ? first : 0.5);
    };
    expect(sample(0.009999).shonben).toBe(true);
    expect(sample(0.01).shonben).toBe(false);
    expect(sample(0.5).dice).toHaveLength(diceCount);
  });

  it('3個版は名前に依存せず、同じ乱数なら同じ結果', () => {
    const a = mulberry32(8), b = mulberry32(8);
    for (let i = 0; i < 300; i++) expect(makeRoll(config,a,'ひろきち')).toEqual(makeRoll(config,b,'A'));
  });
});
