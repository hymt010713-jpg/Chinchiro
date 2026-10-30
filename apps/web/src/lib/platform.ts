import { Capacitor } from '@capacitor/core';
import { Clipboard } from '@capacitor/clipboard';
import { Share } from '@capacitor/share';

export const PUBLIC_ORIGIN = 'https://chinchiro-go.onrender.com';

export function wsUrl(): string {
  const override = import.meta.env.VITE_WS_URL as string | undefined;
  if (override) return override;
  if (Capacitor.isNativePlatform()) return `${PUBLIC_ORIGIN.replace('https:', 'wss:')}/ws`;
  return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
}

export function inviteUrl(code: string): string {
  const origin = Capacitor.isNativePlatform() ? PUBLIC_ORIGIN : location.origin;
  return `${origin}/?room=${encodeURIComponent(code)}`;
}

export async function copyInvite(url: string): Promise<void> {
  if (Capacitor.isNativePlatform()) await Clipboard.write({ string: url });
  else await navigator.clipboard.writeText(url);
}

export const canShareInvite = () => Capacitor.isNativePlatform() || typeof navigator.share === 'function';

export async function shareInvite(code: string): Promise<void> {
  const data = { title: 'チンチロ五', text: `部屋番号 ${code} で待っています`, url: inviteUrl(code) };
  if (Capacitor.isNativePlatform()) await Share.share(data);
  else await navigator.share(data);
}
