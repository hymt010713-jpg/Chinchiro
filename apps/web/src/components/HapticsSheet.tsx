import { judge } from '@chinchiro/rules';
import { useEffect, useState } from 'react';
import { canVibrate, isVibrationEnabled, setVibrationEnabled, stopVibration, vibrateHand } from '../lib/haptics';

export function HapticsSheet({ onClose }: { onClose: () => void }) {
  const [enabled, setEnabled] = useState(isVibrationEnabled);
  const supported = canVibrate();
  useEffect(() => {
    const onVisibility = () => { if (document.visibilityState === 'hidden') stopVibration(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => { document.removeEventListener('visibilitychange', onVisibility); stopVibration(); };
  }, []);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label="振動の設定" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>振動の設定</h2>
          <button type="button" className="btn ghost" onClick={onClose}>閉じる</button>
        </div>
        <p>四面と五面の手応えを、ここで試せます。</p>
        <label>
          <input type="checkbox" checked={enabled} disabled={!supported} onChange={(e) => {
            setEnabled(e.target.checked);
            setVibrationEnabled(e.target.checked);
          }} />
          振動を使う
        </label>
        <button type="button" className="btn" disabled={!supported || !enabled}
          onClick={() => vibrateHand(judge([2, 2, 2, 2, 3], { shintaki: false }))}>四面の振動を試す</button>
        <button type="button" className="btn" disabled={!supported || !enabled}
          onClick={() => vibrateHand(judge([2, 2, 2, 2, 2], { shintaki: false }))}>五面の振動を試す</button>
        <p className="small sub">振動の感じ方は端末や本体の設定によって変わります。対局画面からもON／OFFを切り替えられます。</p>
      </section>
    </div>
  );
}
