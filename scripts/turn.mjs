// Turns the camera to both ends of each room and saves the views, to check the depth maps.
import { chromium } from 'playwright-core'; import { preview } from 'vite'; const srv = await preview({ preview: { port: 4182 }, logLevel: 'error' });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
for (const h of process.argv.slice(2)) { await p.goto('about:blank'); await p.goto('http://localhost:4182/#tour-' + h); await p.waitForFunction(() => document.body.dataset.state === 'room', null, { timeout: 60000 }); await p.waitForTimeout(500); await p.screenshot({ path: `shots/t_${h}_0.jpg`, type: 'jpeg' });
  await p.mouse.move(640, 600); await p.mouse.down(); await p.mouse.move(60, 600, { steps: 8 }); await p.waitForTimeout(1500); await p.screenshot({ path: `shots/t_${h}_r.jpg`, type: 'jpeg' }); await p.mouse.move(1275, 600, { steps: 16 }); await p.waitForTimeout(1500); await p.screenshot({ path: `shots/t_${h}_l.jpg`, type: 'jpeg' }); await p.mouse.up(); }
await b.close(); process.exit(0);
