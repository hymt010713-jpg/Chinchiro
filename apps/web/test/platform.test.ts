import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const native = vi.hoisted(() => ({ value: false }));
const share = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const write = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => native.value } }));
vi.mock('@capacitor/share', () => ({ Share: { share } }));
vi.mock('@capacitor/clipboard', () => ({ Clipboard: { write } }));
import { canShareInvite, copyInvite, inviteUrl, shareInvite, wsUrl } from '../src/lib/platform';

beforeEach(() => {
  native.value = false;
  vi.stubEnv('VITE_WS_URL', '');
  vi.stubGlobal('location', new URL('https://example.com/'));
  vi.stubGlobal('navigator', {});
  vi.clearAllMocks();
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it('アプリは公開サーバーへ接続し、共有先にローカルURLを漏らさない', async () => {
  native.value = true;
  vi.stubGlobal('location', new URL('capacitor://localhost/'));
  expect(wsUrl()).toBe('wss://chinchiro-go.onrender.com/ws');
  const url = inviteUrl('ABCD');
  expect(url).toBe('https://chinchiro-go.onrender.com/?room=ABCD');
  expect(canShareInvite()).toBe(true);
  await copyInvite(url);
  expect(write).toHaveBeenCalledWith({ string: url });
  await shareInvite('ABCD');
  expect(share).toHaveBeenCalledWith(expect.objectContaining({ url }));
});

it('Web版・開発環境は元のホストと共有機能を使う', async () => {
  expect(wsUrl()).toBe('wss://example.com/ws');
  expect(inviteUrl('ABCD')).toBe('https://example.com/?room=ABCD');
  expect(canShareInvite()).toBe(false);
  vi.stubGlobal('location', new URL('http://localhost:5173/'));
  expect(wsUrl()).toBe('ws://localhost:5173/ws');
  const copy = vi.fn();
  const webShare = vi.fn();
  vi.stubGlobal('navigator', { clipboard: { writeText: copy }, share: webShare });
  await copyInvite(inviteUrl('ABCD'));
  await shareInvite('ABCD');
  expect(copy).toHaveBeenCalledWith('http://localhost:5173/?room=ABCD');
  expect(webShare).toHaveBeenCalledTimes(1);
  expect(write).not.toHaveBeenCalled();
});

it('明示した接続先はアプリでも優先される', () => {
  native.value = true;
  vi.stubEnv('VITE_WS_URL', 'wss://staging.example.com/ws');
  expect(wsUrl()).toBe('wss://staging.example.com/ws');
});
