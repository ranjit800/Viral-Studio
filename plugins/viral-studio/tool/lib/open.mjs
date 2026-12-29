import { spawn } from 'node:child_process';
/** Opens a link in the person's normal browser. */
export function openInBrowser(url) {
  const [bin, args] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(bin, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}
