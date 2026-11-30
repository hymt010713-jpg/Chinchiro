import { judge, judgeThree, shonbenHand, type Hand } from '@chinchiro/rules';
import { useEffect, useState } from 'react';
import { Bowl } from './Bowl';
import { HandReveal } from './HandReveal';
import { playHand, unlockAudio } from '../lib/sfx';
import { stopVibration, vibrateHand } from '../lib/haptics';

export function EffectPreview({ count, onClose }: { count: 3 | 5; onClose: () => void }) {
  const [sample, setSample] = useState<{ dice: number[]; hand: Hand; id: number } | null>(null);
  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') stopVibration(); };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); stopVibration(); };
  }, []);
  const show = (key: 'shigoro' | 'arashi' | 'top' | 'shonben') => {
    const dice = key === 'shigoro' ? (count === 3 ? [4,5,6] : [4,4,5,6,2])
      : key === 'arashi' ? (count === 3 ? [2,2,2] : [2,2,2,4,5])
      : Array.from({ length: count }, () => 1);
    const hand = key === 'shonben' ? shonbenHand() : count === 3 ? judgeThree(dice) : judge(dice, { shintaki: false });
    unlockAudio();
    playHand(hand);
    vibrateHand(hand);
    setSample(prev => ({ dice, hand, id: (prev?.id ?? 0) + 1 }));
  };
  return <div className="sheet-backdrop" onClick={onClose}>
    <section className="sheet" role="dialog" aria-modal="true" aria-label="演出の見本" onClick={e => e.stopPropagation()}>
      <div className="sheet-head"><h2>演出を体験</h2><button className="btn ghost" onClick={onClose}>閉じる</button></div>
      <p className="small sub">{count}個版の見本です。対局の出目や点数には影響しません。音・振動は設定に従います。</p>
      <div className="effect-buttons">
        <button className="btn" onClick={() => show('shigoro')}>シゴロ</button>
        <button className="btn" onClick={() => show('arashi')}>{count === 3 ? 'ゾロ目' : '嵐'}</button>
        <button className="btn" onClick={() => show('top')}>{count === 3 ? 'ピンゾロ' : '五ピン'}</button>
        <button className="btn" onClick={() => show('shonben')}>ションベン</button>
      </div>
      <div className="effect-stage">
        <Bowl count={count} mode={sample ? 'landed' : 'empty'} dice={sample?.dice ?? []} hand={sample?.hand ?? null}
          shonben={sample?.hand.key === 'shonben'} throwId={sample?.id ?? 0} caption="気になる役を押してみよう" />
        {sample && <HandReveal key={sample.id} hand={sample.hand} />}
      </div>
    </section>
  </div>;
}
