// #calibrate: drag the corners of each floor, then copy the outlines into src/hotspots.json.
import type { Pt } from './content';

export function calibrate(svg: SVGSVGElement, spots: Record<string, Pt[]>, poly: (p: Pt[]) => string) {
  svg.innerHTML = ''; const NS = 'http://www.w3.org/2000/svg';
  for (const pts of Object.values(spots)) {
    const shape = document.createElementNS(NS, 'path'); shape.setAttribute('class', 'cal'); shape.setAttribute('d', poly(pts)); svg.append(shape);
    pts.forEach(p => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '3'); const put = () => { c.setAttribute('cx', String(p[0])); c.setAttribute('cy', String(p[1])); shape.setAttribute('d', poly(pts)); }; put(); svg.append(c);
      c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); c.onpointermove = m => { const q = new DOMPoint(m.clientX, m.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); p[0] = +q.x.toFixed(1); p[1] = +q.y.toFixed(1); put(); }; });
      c.addEventListener('pointerup', () => { c.onpointermove = null; });
    });
  }
  const b = document.createElement('button'); b.id = 'cal'; b.textContent = 'Copy floor outlines'; document.querySelector('#stage')!.append(b);
  b.onclick = async () => { const s = JSON.stringify(spots); try { await navigator.clipboard.writeText(s); b.textContent = 'Copied'; } catch { console.log(s); b.textContent = 'Printed to the console'; } };
}
