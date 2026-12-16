import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

function triggerWebDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Exports a text/code/VCD/JSON file across both Web (Blob download)
 * and Capacitor Android (Filesystem + Android Share/Save sheet).
 */
export async function exportTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain'
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    triggerWebDownload(filename, content, mimeType);
    return;
  }

  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  await Filesystem.writeFile({
    path: safeName,
    data: content,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
    recursive: true
  });

  const { uri } = await Filesystem.getUri({
    path: safeName,
    directory: Directory.Cache
  });

  await Share.share({
    title: safeName,
    text: `Mr. Quant export: ${safeName}`,
    url: uri,
    dialogTitle: `Save or Share ${safeName}`
  });
}

/**
 * Builds a clean, self-contained printable HTML document from the current
 * experiment page (including live filled input values in observation tables)
 * and shares/saves it on Android, or invokes window.print() on web browsers.
 */
export async function printOrShareLabRecord(title = 'Mr-Quant-Lab-Record'): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    window.print();
    return;
  }

  const mainEl = document.querySelector('main.mq-page-content');
  if (!mainEl) return;

  const clone = mainEl.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.no-print, button').forEach((el) => el.remove());

  // Freeze current input values into text nodes so the exported HTML shows filled observations
  const origInputs = Array.from(mainEl.querySelectorAll('input, textarea, select'));
  const cloneInputs = Array.from(clone.querySelectorAll('input, textarea, select'));
  cloneInputs.forEach((el, idx) => {
    const orig = origInputs[idx] as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | undefined;
    if (!orig) return;
    const span = document.createElement('span');
    span.textContent = orig.value || '—';
    span.style.fontFamily = 'monospace';
    el.replaceWith(span);
  });

  const safeTitle = title.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-|-$/g, '') || 'lab-record';
  const htmlDoc = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title} — Mr. Quant Lab Record</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111827; background: #ffffff; max-width: 900px; margin: 0 auto; padding: 24px; line-height: 1.55; }
  h1 { font-size: 1.45rem; border-bottom: 2px solid #1e3a8a; padding-bottom: 8px; }
  h2 { font-size: 1.15rem; margin-top: 20px; color: #1e3a8a; }
  h3 { font-size: 0.98rem; margin-top: 14px; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 0.88rem; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #f1f5f9; }
  pre, code { font-family: monospace; background: #f8fafc; border: 1px solid #cbd5e1; padding: 2px 4px; border-radius: 4px; }
  pre { padding: 10px; white-space: pre-wrap; }
  svg { max-width: 100%; height: auto; }
  .mq-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; margin-bottom: 14px; }
  .mq-badge { display: inline-block; border: 1px solid #94a3b8; border-radius: 999px; padding: 2px 8px; font-size: 0.75rem; margin-right: 6px; }
  .footer { margin-top: 24px; font-size: 0.8rem; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 8px; }
</style>
</head>
<body>
  <div style="font-size:0.8rem;color:#1e3a8a;font-weight:700;letter-spacing:0.08em;">MR. QUANT — THE LAB ASSISTANT</div>
  ${clone.innerHTML}
  <div class="footer">Exported from Mr. Quant (Created by Khizar Shaik) &bull; Open in browser or print service to save as PDF.</div>
</body>
</html>`;

  await exportTextFile(`${safeTitle}.html`, htmlDoc, 'text/html');
}

export function registerGlobalNativeExporters(): void {
  (window as any).__MR_QUANT_EXPORT_FILE__ = (filename: string, content: string, mimeType?: string) => {
    void exportTextFile(filename, content, mimeType || 'text/plain');
  };
}
