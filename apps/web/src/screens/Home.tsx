import { DEFAULT_CONFIG, type GameState } from '@chinchiro/rules';
import { useState } from 'react';
import { DieFace } from '../components/Die';
import { RulesSheet } from '../components/RulesSheet';
import { HapticsSheet } from '../components/HapticsSheet';
import { EffectPreview } from '../components/EffectPreview';
import { Capacitor } from '@capacitor/core';
import { unlockAudio } from '../lib/sfx';

interface Props {
  resumable: GameState | null;
  onLocal: (count: 3 | 5) => void;
  onOnline: (count: 3 | 5) => void;
  onResume: (g: GameState) => void;
}

export function Home({ resumable, onLocal, onOnline, onResume }: Props) {
  const [selected, setSelected] = useState<3 | 5 | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [showHaptics, setShowHaptics] = useState(false);
  const [showEffects, setShowEffects] = useState(false);
  return (
    <main className="setup">
      <header className="setup-hero">
        <div className="eyebrow">登録不要・すべて無料　2〜6人</div>
        <h1 className="logo">
          ドパチン
        </h1>
        <p className="sub">三つで、熱く。五つで、激しく。</p>
      </header>

      {selected === null ? (
        <section className="edition-grid" aria-label="遊ぶチンチロを選ぶ">
          <button className="edition-card classic" onClick={() => setSelected(3)}>
            <span className="edition-tag">はじめての人にも</span>
            <span className="edition-dice" aria-hidden="true">{[1,3,5].map(v => <DieFace key={v} value={v} />)}</span>
            <h2>通常のチンチロ</h2><strong>三つの賽で、ひと勝負。</strong>
            <p>役なしなら、もう一投。最後の一つに、息をのむ。</p>
            <span className="edition-cta">3個で遊ぶ →</span>
          </button>
          <button className="edition-card wild" onClick={() => setSelected(5)}>
            <span className="edition-tag">もっと刺激がほしい人へ</span>
            <span className="edition-dice" aria-hidden="true">{[0,1,2,3,4].map(v => <DieFace key={v} value={1} />)}</span>
            <h2>激しい五面チンチロ</h2><strong>五つ揃えば、大騒ぎ。</strong>
            <p>一投勝負の大逆転。金色の光と音で、勝負が弾ける。</p>
            <span className="edition-cta">5個で遊ぶ →</span>
          </button>
          <p className="small sub">どちらも無料。ションベンは1投ごとに1％。ゲーム内の点数で遊びます。</p>
        </section>
      ) : <>
      <div className="edition-selected"><button className="btn ghost" onClick={() => setSelected(null)}>← 選び直す</button><h2>{selected === 3 ? '通常のチンチロ・3個' : '激しい五面チンチロ・5個'}</h2></div>
      <div className="mode-grid">
        <button
          type="button"
          className="mode-card"
          onClick={() => {
            unlockAudio();
            onOnline(selected!);
          }}
        >
          <b>オンラインで遊ぶ</b>
          <span>部屋を作って招待リンクを送る。それぞれ自分のスマホで参加</span>
        </button>
        <button
          type="button"
          className="mode-card"
          onClick={() => {
            unlockAudio();
            onLocal(selected!);
          }}
        >
          <b>1台で遊ぶ</b>
          <span>1つの端末を順番に回して遊ぶ</span>
        </button>
      </div>
      </>}

      <button type="button" className="btn ghost" onClick={() => setShowRules(true)}>
        遊び方・役表
      </button>
      <button type="button" className="btn ghost" onClick={() => setShowEffects(true)}>演出を見る</button>
      {showEffects && <EffectPreview count={selected ?? 3} onClose={() => setShowEffects(false)} />}
      {showRules && (
        <RulesSheet config={{ ...DEFAULT_CONFIG, diceCount: selected ?? 3, shintaki: selected === 5, shonben: true }} onClose={() => setShowRules(false)} />
      )}
      {Capacitor.isNativePlatform() && (
        <button type="button" className="btn ghost" onClick={() => setShowHaptics(true)}>振動の設定・お試し</button>
      )}
      {showHaptics && <HapticsSheet onClose={() => setShowHaptics(false)} />}

      {resumable && (
        <section className="panel resume">
          <div>
            <b>1台版の続きがあります</b>
            <p className="small sub">
              第{resumable.round + 1}局 / {resumable.totalRounds}　{resumable.players.map((p) => p.name).join('・')}
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              unlockAudio();
              onResume(resumable);
            }}
          >
            続きから
          </button>
        </section>
      )}
    </main>
  );
}
