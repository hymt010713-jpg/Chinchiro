import type { RoomConfig } from '@chinchiro/rules';

const ROWS: Array<[string, string, string, string, 'shintaki' | 'shonben' | null]> = [
  ['五ピン', '1・1・1・1・1', '15倍', '1倍', null],
  ['五ゾロ', '5個とも同じ（2〜6）', '10倍', '1倍', null],
  ['四ピン', '1が4個', '8倍', '1倍', null],
  ['四ゾロ', '2〜6のどれかが4個', '5倍', '1倍', null],
  ['ピンゾロ', '1が3個', '5倍', '1倍', null],
  ['順新滝', '2・3・4・5・6', '5倍', '1倍', 'shintaki'],
  ['嵐', '2〜6のどれかが3個', '3倍', '1倍', null],
  ['シゴロ', '4・5・6を含む', '2倍', '1倍', null],
  ['6〜4の目', 'ペア＋1個。残り1個の最大値', '1倍', '1倍', null],
  ['ヒフミ', '1・2・3を含む', '1倍', '2倍払い', null],
  ['逆新滝', '1・2・3・4・5', '1倍', '5倍払い', 'shintaki'],
  ['ションベン', '1%で賽が丼の外へ', '1倍', '1倍', 'shonben'],
];

export function RulesSheet({ config, onClose }: { config: RoomConfig; onClose: () => void }) {
  const classic = config.diceCount === 3;
  const rows: typeof ROWS = classic ? [
    ['ピンゾロ', '1・1・1', '5倍', '1倍', null],
    ['ゾロ目', '2〜6の同じ目が3個', '3倍', '1倍', null],
    ['シゴロ', '4・5・6', '2倍', '1倍', null],
    ['6〜1の目', 'ペア以外の1個が目', '1倍', '1倍', null],
    ['役なし', '3投して役が出ない', '1倍', '1倍', null],
    ['ヒフミ', '1・2・3', '1倍', '2倍払い', null],
    ['ションベン', '毎投1％で丼の外へ', '1倍', '1倍', null],
  ] : ROWS;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="役表" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>遊び方・役表</h2>
          <button type="button" className="btn ghost" onClick={onClose}>
            閉じる
          </button>
        </div>
        <p>{classic ? '三つ' : '五つ'}のサイコロを振り、子はそれぞれ親と役の強さを競います。点数はゲーム内だけで使うもので、購入や換金はできません。</p>
        <ol>
          <li>最初に1個ずつ振り、最も大きい目が出た人が親になります。</li>
          <li>子は1〜5口を選びます。1口は100点です。</li>
          <li>子から順に{classic ? '三つ' : '五つ'}の賽を振り、最後に親が振ります。</li>
          <li>勝負が終わると親が交代します。決めた周数を終えたとき、点数が最も多い人の勝ちです。</li>
        </ol>
        {classic && <p className="small">役なしのときだけ最大3投まで振り直し。役が出るか、ションベンになったら確定します。</p>}
        <p className="small sub">上ほど強い。同じ倍率でも、役表で上にある役が勝つ。同じ役どうしなら親の勝ち。目は数字で比べ、同じ目なら親の勝ち。</p>
        <p className="small">
          支払い ＝ 口数 × 勝った側の倍率 × 負けた側の払い倍率
        </p>
        <div className="tscroll">
          <table>
            <thead>
              <tr>
                <th>役</th>
                <th>条件</th>
                <th>勝ち</th>
                <th>負け</th>
              </tr>
            </thead>
            <tbody>
              {rows.filter(([, , , , opt]) => opt === null || config[opt]).map(([name, cond, win, lose]) => (
                <tr key={name}>
                  <td className="yk">{name}</td>
                  <td>{cond}</td>
                  <td className="num">{win}</td>
                  <td className="num">{lose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small sub">{!classic && '順新滝・逆新滝は新滝ルールONのときだけ出ます。'}{config.diceCount || config.shonben ? 'ションベンは毎投1％です。' : 'この卓ではションベンはOFFです。'}長押しの長さや端末の振動は、出目に影響しません。</p>
      </div>
    </div>
  );
}
