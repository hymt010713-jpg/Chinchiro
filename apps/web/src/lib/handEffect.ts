import type { Hand, HandKey } from '@chinchiro/rules';

// 3個版の演出だけ格上げする。役の強さ・倍率は変更しない。
export function handEffect(hand: Hand): HandKey {
  if (hand.key === 'arashi' && hand.tier === 'dai') return 'yonzoro';
  if (hand.key === 'shigoro' && hand.tier === 'chu') return 'arashi';
  return hand.key;
}
export const isBlackoutPin = (hand: Hand) => hand.key === 'pinzoro' && hand.tier === 'kiwami';
export const BLACKOUT_MS = 650;
