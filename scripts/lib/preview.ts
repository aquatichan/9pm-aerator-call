import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export interface PreviewHandle {
  url: string;
  stop: () => void;
}

/** Start `vite preview` on a dedicated port (requires `npm run build` first). */
export async function startPreview(port = 4181): Promise<PreviewHandle> {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const viteBin = fileURLToPath(new URL('../../node_modules/vite/bin/vite.js', import.meta.url));
  const proc = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort', '--bypass-lock'],
    { cwd: root, stdio: 'ignore' },
  );
  const url = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url + '/');
      if (res.ok) {
        return {
          url,
          stop: () => {
            try {
              proc.kill('SIGTERM');
            } catch {
              /* already gone */
            }
          },
        };
      }
    } catch {
      /* not ready yet */
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  try {
    proc.kill('SIGTERM');
  } catch {
    /* ignore */
  }
  throw new Error(`Preview server did not start on port ${port}. Run "npm run build" first.`);
}
