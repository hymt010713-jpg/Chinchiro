import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  // Vite更新後もiOS 15向けに変換する（既定値はSafari 16.4以上）。
  build: { target: ['es2020', 'safari15', 'chrome87', 'firefox78', 'edge88'], cssTarget: 'safari15' },
  plugins: [react(), {
    name: 'native-offline-fonts',
    // アプリは端末内の日本語フォントで起動。Web版のフォント指定は維持する。
    transformIndexHtml(html) {
      return mode === 'native' ? html.replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, '') : html;
    },
  }],
  server: {
    port: 5173,
    // 開発中は /ws をゲームサーバーへ回す（npm run dev:server で起動）
    proxy: { '/ws': { target: 'ws://localhost:8787', ws: true } },
  },
}));
