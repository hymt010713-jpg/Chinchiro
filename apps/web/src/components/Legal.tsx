import { useState } from 'react';
import { contactEmail, legalVersion, operatorName, privacy, terms } from '../legal/content';

type Page = 'terms' | 'privacy' | 'contact';
export function LegalLinks() {
  const [page, setPage] = useState<Page | null>(null);
  return <div className="legal-links">
    <button className="btn ghost" onClick={() => setPage('terms')}>利用規約</button>
    <button className="btn ghost" onClick={() => setPage('privacy')}>プライバシーポリシー</button>
    <button className="btn ghost" onClick={() => setPage('contact')}>問い合わせ・違反報告</button>
    {page && <LegalSheet page={page} onClose={() => setPage(null)} />}
  </div>;
}
function LegalSheet({ page, onClose }: { page: Page; onClose: () => void }) {
  const title = page === 'terms' ? '利用規約' : page === 'privacy' ? 'プライバシーポリシー' : '問い合わせ・違反報告';
  return <div className="sheet-backdrop" onClick={onClose}>
    <section className="sheet legal-sheet" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
      <div className="sheet-head"><h2>{title}</h2><button className="btn ghost" onClick={onClose}>閉じる</button></div>
      {page !== 'contact' && <><p>ドパチン／適用日：{legalVersion}</p>{(page === 'terms' ? terms : privacy).map(([h,p]) => <section key={h}><h3>{h}</h3><p>{p}</p></section>)}</>}
      <h3>運営者・問い合わせ先</h3>
      <p>{operatorName || '運営者名は公開前に設定します（草案）'}</p>
      <a href={'mailto:' + contactEmail + '?subject=' + encodeURIComponent('ドパチン：問い合わせ・違反報告')}>{contactEmail}</a>
      {page === 'contact' && <p>違反の報告には、部屋番号、発生日時、状況を記載してください。添付する画像には、他人の個人情報や再接続用の鍵を含めないでください。受信後、内容を確認して必要な対応を行います。</p>}
      {page === 'privacy' && <p><a href="https://render.com/privacy" target="_blank" rel="noreferrer">Renderのプライバシーポリシー</a> ／ <a href="https://policies.google.com/privacy?hl=ja" target="_blank" rel="noreferrer">Googleのプライバシーポリシー</a></p>}
    </section>
  </div>;
}
export function Consent({ onAccept, onBack }: { onAccept: () => void; onBack: () => void }) {
  const [checked, setChecked] = useState(false);
  return <main className="setup">
    <h1 className="screen-title">遊ぶ前に、ひとつだけ。</h1>
    <p>お金は賭けず、ゲームを楽しもう。</p>
    <p>ドパチンは無料のゲームです。点数の購入・換金・賞品交換はできません。外部での約束も含め、お金や物品を賭ける行為は禁止しています。</p>
    <LegalLinks />
    <label className="consent-check"><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />利用規約に同意します。プライバシーポリシーを確認しました。</label>
    <p className="small sub">未成年の方は保護者の同意を得てください。1台で遊ぶときも、参加者全員で規約を確認してください。</p>
    <button className="btn primary big" disabled={!checked} onClick={onAccept}>同意して遊ぶ</button>
    <button className="btn ghost" onClick={onBack}>ホームへ戻る</button>
  </main>;
}
