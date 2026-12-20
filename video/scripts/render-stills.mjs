// Render beberapa still QA sekaligus (satu bundle) untuk pengecekan visual.
// Pemakaian: node scripts/render-stills.mjs "s08_t1:8543" "s08_t2:8693" ...
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const jobs = process.argv.slice(2).map((arg) => {
  const idx = arg.lastIndexOf(':');
  return {name: arg.slice(0, idx), frame: Number(arg.slice(idx + 1))};
});

if (jobs.length === 0) {
  console.error('Tidak ada job. Contoh: node scripts/render-stills.mjs "s08_t1:8543"');
  process.exit(1);
}

const outDir = path.resolve('out/stills');
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  publicDir: path.resolve('public'),
});

const browser = await openBrowser('chrome', {
  chromiumOptions: {gl: 'angle'},
});

try {
  const composition = await selectComposition({
    serveUrl,
    id: 'MataKeduaUntukLab',
    puppeteerInstance: browser,
  });

  for (const job of jobs) {
    const output = path.join(outDir, `${job.name}.jpg`);
    await renderStill({
      composition,
      serveUrl,
      output,
      frame: job.frame,
      imageFormat: 'jpeg',
      jpegQuality: 88,
      puppeteerInstance: browser,
    });
    console.log(`rendered ${job.name} @ frame ${job.frame}`);
  }
} finally {
  await browser.close({silent: true});
}
