# ドパチン：iPhone版の開発と公開

更新：2026-11-30

## 今できていること

- 元のWeb版 `c209d93` を取得し、`codex/ios-app` ブランチでiPhone版を作成。
- Capacitor 8.6のXcodeプロジェクトを生成。画面とゲームのルールをアプリ内に同梱。
- 1台版は外部フォントを読み込まず、端末内の日本語フォントを使用。オンライン版は既存のRenderサーバーへ接続。
- 四面・五面の役別の触覚、振動OFF・画面離脱・バックグラウンド移行で残りの連打を取り消す処理。
- iOSの共有シートとクリップボードで招待を送る機能。招待URLは公開Web版を開く。アプリで参加する人は4文字の部屋番号を入力する。Universal Linksは未実装。
- 和風の仮アイコンを同梱。元データは `design/app-icon.svg`。
- iPhone版のホームに「振動の設定・お試し」を追加。四面・五面の触覚をいつでも確認できる。
- ホームから遊び方・役表を表示できる。隠し機能の説明は利用者向け画面・ストア掲載文には出さない。
- 3個版と5個版をホームで選択。新しい卓はどちらも毎投1％のションベン。3個版は役なしなら最大3投。
- 3個版ピンゾロは暗転後に全画面演出。ゾロ目とシゴロも専用の演出・音・触覚で表示。

まだiPhoneへのインストール、Xcodeでのコンパイル、TestFlight配布、App Store申請は行っていない。ブラウザ確認や自動テストでは実際の振動は検証できない。

## 保存場所

`/Users/hy/Documents/ChatGPT/感覚診断/chinchiro-ios`

独立したGitリポジトリ。親の「感覚診断」リポジトリには追加・コミットしない。
Web版はGitHubのmainからRenderへ反映する。iPhone版のApp Store提出・配布は別途必要。

## 次に必要なMac側の準備

確認時のMacはmacOS 15.5で、Xcode本体は未インストール。Command Line Toolsのみ。

1. 使用するXcodeに対応するmacOSへ更新する。Capacitor 8はXcode 26以上を要求する。Appleの対応表ではXcode 26〜26.3もmacOS 15.6以上が必要。Mac全体の更新は自動で行っていない。
2. Xcodeをインストールして起動し、初回設定とiOSプラットフォームの追加を完了する。バージョンは接続するiPhoneのiOSにも合わせる。
3. XcodeのSettings → AccountsでApple Accountにサインインする。
4. iPhoneをMacにつなぐ。必要に応じて「このコンピュータを信頼」とデベロッパモードを設定する。

参照：[Capacitor開発環境](https://capacitorjs.com/docs/getting-started/environment-setup)、[AppleのXcode対応表](https://developer.apple.com/xcode/system-requirements)。

## ビルド方法

Node.js 22以上が必要。このリポジトリの `.nvmrc` は24を指定している。通常のWeb版のNode 20設定は変更していない。

```bash
cd /Users/hy/Documents/ChatGPT/感覚診断/chinchiro-ios
nvm install
nvm use
npm ci
npm run ios:sync
npm run ios:open
```

Xcodeで `App` ターゲット → Signing & Capabilities → Teamを選択し、接続したiPhoneを実行先にしてRunする。

- プロジェクト：`apps/web/ios/App/App.xcodeproj`
- 仮Bundle ID：`com.hymt010713.chinchiro`（Apple側には未登録）
- アプリ名：チンチロ五
- 対象：iPhone、iOS 15以上
- バージョン：1.0、ビルド1
- Web変更後は必ず `npm run ios:sync` を実行する。`npm run build` だけではアプリに反映されない。
- `ios:sync` は必ず `--mode native` でビルドし、外部フォントへの通信を除いたアプリ用ファイルをコピーする。
- 開発用接続先を変える場合は `VITE_WS_URL` を設定する。配布前はこの上書きを外す。

作業時は既存のNode 24.19.0を使用しており、システムのNode 20は置き換えていない。

## 確認済み／これから確認すること

確認済み：ルール69件、サーバー19件、Web・ネイティブ連携16件の自動テスト。型チェック、Webビルド、ネイティブ用Webビルド、iOS同期。
ビルド／テスト用ライブラリをVite 8.3.5以降、Reactプラグイン6.1.2以降、Vitest 4.1.12以降に更新。インストール時のnpm監査で警告0件を確認。iOS 15向けの変換対象を明示し、ツールの既定値変更で対応OSが変わらないようにしている。

ローカルブラウザでも、アプリ用ビルドで1台版の対局開始・投擲・役の確定、オンラインの部屋作成・招待コピーを確認済み。これはiOS実機試験の代わりにはならない。

実機で確認すること：

- 機内モードで起動し、1台版で対局・保存・再開ができる。
- ノッチ、ホームインジケータ、横向き、キーボード表示で操作が隠れない。
- 四面は3回、五面は4回の触覚。OFFとバックグラウンド移行で残りが止まる。実機で強さを調整する。
- 音のON/OFF、画面ロックと復帰、オンライン再接続。
- iPhoneアプリとブラウザの2人で部屋作成・参加・対局・再戦ができる。
- 招待のコピーと共有、共有キャンセル、部屋番号での参加。

iOSでは既に発火した短いimpact自体は中断できない。以降の連打をキャンセルする。Taptic Engine非搭載機では触覚が発生しない。

## App Store公開前

Apple Developer Programは未登録。自分の端末で試す準備を進め、公開には登録と署名用Teamが必要。

残っているもの：

- 公開者名とBundle IDの確定、Apple Developer Program登録。
- 実機試験、Archive、TestFlight、審査提出。
- アイコンの確定、実機スクリーンショット、ストア説明、年齢区分の回答。
- 無料／有料、配信地域、サポート連絡先。
- 実際のデータ取扱いに基づくプライバシーポリシー、アプリ内とストアの掲載先、App Privacy回答。
- 審査ノートの最終確認。隠し機能の仕様・再現手順は、公開用資料とは別のローカルメモに保管。

ストア文面・スクリーンショット案・データ取扱いの整理は [app-store-draft.md](app-store-draft.md) にまとめている。

オンラインでは名前・部屋・対局情報をサーバーで扱い、再接続用の鍵や設定を端末に保存する。サーバー実装は部屋をメモリ管理しているが、Render側のログ保持などは未確認。「データを一切収集しない」とはまだ記載しない。

[Apple Developer Program](https://developer.apple.com/programs/) / [審査ガイドライン](https://developer.apple.com/app-store/review/guidelines/)
