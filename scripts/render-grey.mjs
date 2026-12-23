// Renders the grey blockout: node scripts/render-grey.mjs [stills] [clips] [test]
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const want = new Set(process.argv.slice(2)); if (!want.size) { want.add('stills'); want.add('clips'); }
const out = 'renders'; mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root: '.', server: { port: 5199 }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage(); page.on('console', m => m.type() === 'error' && console.log('page:', m.text())); page.on('pageerror', e => console.log('pageerror:', e.message));
await page.goto('http://localhost:5199/scene/index.html'); await page.waitForFunction('window.ready', null, { timeout: 60000 });
const save = (f, d) => writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));

if (want.has('stills')) {
  save(`${out}/hero.png`, await page.evaluate(() => window.still('hero', 1920, 1080)));
  for (const n of ['lounge', 'kitchen', 'suite']) save(`${out}/${n}.png`, await page.evaluate(n => window.still(n, 2520, 1080), n));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${out}/hero.png`, '-quality', '90', 'public/media/hero.webp']); for (const n of ['lounge', 'kitchen', 'suite']) execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${out}/${n}.png`, '-quality', '88', `public/media/${n}.webp`]);
  writeFileSync('src/hotspots.json', JSON.stringify(await page.evaluate(() => window.hotspots()), null, 1));
}
const clips = await page.evaluate(() => Object.fromEntries(Object.entries(window.clips).map(([k, v]) => [k, v.sec])));
if (want.has('test')) { // a contact sheet of every clip
  for (const c of Object.keys(clips)) { const N = 12; for (let i = 0; i < N; i++) save(`${out}/t_${c}_${String(i).padStart(2, '0')}.jpg`, await page.evaluate(([c, t]) => window.frame(c, t, 640, 360), [c, i / (N - 1)]));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${out}/t_${c}_%02d.jpg`, '-vf', 'scale=480:-1,tile=4x3:padding=4', '-frames:v', '1', `${out}/sheet_${c}.jpg`]); }
}
if (want.has('clips')) {
  const FPS = 30, W = 1600, H = 900;
  for (const [c, sec] of Object.entries(clips)) {
    const dir = `${out}/f_${c}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir); const N = Math.round(sec * FPS), t0 = Date.now();
    for (let i = 0; i < N; i++) save(`${dir}/${String(i).padStart(4, '0')}.jpg`, await page.evaluate(([c, t, W, H]) => window.frame(c, t, W, H), [c, i / (N - 1), W, H]));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/%04d.jpg`, '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', `public/media/${c}.mp4`]);
    console.log(c, N, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
}
await browser.close(); await server.close();
