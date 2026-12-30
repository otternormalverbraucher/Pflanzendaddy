import { FLAGGEN, flaggenbild } from '../flaggen.js';
import { createRequire } from 'module'; import fs from 'fs'; const { chromium } = createRequire('/')('playwright');
const I = '#11201b', S = `stroke="${I}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"`, F = (id) => flaggenbild(FLAGGEN.find((f) => f.id === id));
const tuch = (id, x, y, w) => `<g transform="translate(${x} ${y})"><g transform="scale(${w / 60})">${F(id)}</g><rect width="${w}" height="${w * 2 / 3}" rx="6" fill="none"/></g>`;
const kopf = ({ x, y, w, haut, hinten = '', vorn = '', extra = '', kinn = 'M-126 -40C-126 -190 126 -190 126 -40C126 70 74 148 0 148C-74 148 -126 70 -126 -40Z', ohren = true, haar }) => `<g transform="translate(${x} ${y}) rotate(${w})"><g fill="${haar}">${hinten}</g>${ohren ? `<g fill="${haut}"><ellipse cx="-134" cy="0" rx="30" ry="38"/><ellipse cx="134" cy="0" rx="30" ry="38"/></g>` : ''}<path d="${kinn}" fill="${haut}"/>${extra}<g fill="${haar}">${vorn}</g></g>`;
const lach = '<g fill="none" stroke-width="15"><path d="M-82 4Q-58 -26 -34 4M34 4Q58 -26 82 4"/><path d="M-88 -46Q-62 -62 -36 -48M36 -48Q62 -62 88 -46"/></g><g fill="#ff8fab" stroke="none"><circle cx="-86" cy="34" r="17"/><circle cx="86" cy="34" r="17"/></g><path d="M-44 52Q0 70 44 52C40 96 22 108 0 108C-22 108 -40 96 -44 52Z" fill="#fff" stroke-width="14"/><path d="M-26 90Q0 74 26 90Q14 108 0 108Q-14 108 -26 90Z" fill="#ff7fa6" stroke="none"/>';
// Arm: Außenlinie dick, Haut darüber
const arm = (d, haut, b = 74) => `<path d="${d}" fill="none" stroke-width="${b + 22}"/><path d="${d}" fill="none" stroke="${haut}" stroke-width="${b - 22}"/>`;
const faust = (x, y, haut, s = 1) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="M-46 -20C-46 -52 44 -56 48 -22C54 -8 52 34 40 44C20 56 -34 54 -42 38C-50 24 -48 0 -46 -20Z" fill="${haut}"/><path d="M-14 -40V-4M14 -42V-4M-42 -4H46" fill="none" stroke-width="12"/></g>`;
// Emilia: breitet die Flagge hinter sich aus
const emilia = () => { const h = '#f3c6a0', haar = '#6b3a26'; return `<g ${S}>${tuch('trans', 60, 330, 880)}
 ${arm('M360 520C300 560 210 500 120 372', h)}${arm('M640 520C700 560 790 500 880 372', h)}
 <path d="M446 400V470C400 486 356 494 336 540C352 640 380 700 372 760C366 830 340 880 334 960H666C660 880 634 830 628 760C620 700 648 640 664 540C644 494 600 486 554 470V400Z" fill="${h}"/>
 <path d="M396 482C392 540 440 580 500 580C560 580 608 540 604 482L640 492C648 540 640 600 624 640C612 700 628 760 640 810L676 960H324L360 810C372 760 388 700 376 640C360 600 352 540 360 492Z" fill="#fffdf8"/>
 <path d="M372 640Q500 700 628 640M368 770Q500 822 632 770" fill="none" stroke-width="13" opacity=".9"/>
 ${kopf({ x: 500, y: 262, w: -8, haut: h, haar, ohren: false, hinten: '<path d="M-20 -214C-150 -230 -206 -130 -178 -40C-220 20 -150 70 -196 130C-226 190 -160 238 -104 214H104C160 238 226 190 196 130C150 70 220 20 178 -40C206 -130 120 -230 -20 -214Z"/>', extra: lach, vorn: '<path d="M-136 10C-160 -110 -110 -196 0 -200C116 -204 164 -110 136 10C124 -50 100 -90 44 -128C20 -84 -70 -60 -108 -58C-124 -40 -130 -14 -136 10Z"/><path d="M-60 -160Q-10 -176 30 -156" fill="none" stroke="#fff" stroke-width="12" opacity=".5"/>' })}
 <circle cx="372" cy="342" r="15" fill="#ffd35c" stroke-width="10"/>${faust(112, 366, h)}${faust(888, 366, h, -1)}</g>`; };
// Bruno: hält die Flagge vor dem Bauch
const bruno = () => { const h = '#ffd9b8', haar = '#6b4326', hemd = '#c2413a'; return `<g ${S}>
 <path d="M420 380V440C330 462 210 470 170 580C130 700 130 830 150 960H850C870 830 870 700 830 580C790 470 670 462 580 440V380Z" fill="${h}"/>
 <path d="M424 452C330 466 210 474 170 580C130 700 130 830 150 960H380C372 800 400 600 440 500ZM576 452C670 466 790 474 830 580C870 700 870 830 850 960H620C628 800 600 600 560 500Z" fill="${hemd}"/>
 <g fill="none" stroke-width="12" opacity=".55"><path d="M250 480V640M320 466V640M750 480V640M680 466V640M160 590H400M600 590H840"/></g>
 <g fill="none" stroke="${haar}" stroke-width="12"><path d="M470 540q10 16 -2 34M500 530q-8 18 2 38M530 542q8 16 0 32M484 590q8 14 0 28M516 592q-8 14 0 28"/></g>
 ${kopf({ x: 500, y: 236, w: 9, haut: h, haar, kinn: 'M-142 -40C-142 -196 142 -196 142 -40C142 74 84 150 0 150C-84 150 -142 74 -142 -40Z', extra: `<path d="M-142 -30C-158 90 -110 210 0 216C110 210 158 90 142 -30C130 30 96 44 60 36C34 14 -34 14 -60 36C-96 44 -130 30 -142 -30Z" fill="${haar}"/>${lach}<path d="M0 42C-26 26 -58 34 -72 58C-46 70 -20 66 0 54C20 66 46 70 72 58C58 34 26 26 0 42Z" fill="${haar}" stroke-width="12"/><path d="M-60 -140Q-20 -162 24 -156" fill="none" stroke="#fff" stroke-width="13" opacity=".7"/>` })}
 ${tuch('bear', 190, 500, 620)}${arm('M196 610C110 650 100 560 176 530', hemd, 92)}${arm('M804 610C890 650 900 560 824 530', hemd, 92)}${faust(202, 520, h)}${faust(798, 520, h, -1)}</g>`; };
// Kim: Flagge am Stab über der Schulter, Friedenszeichen
const kim = () => { const h = '#eebf95', haar = '#1d1a22', jacke = '#3f8f86'; return `<g ${S}>
 <g transform="rotate(5 660 700)"><path d="M660 60V900" fill="none" stroke-width="42"/><path d="M660 60V900" fill="none" stroke="#e0b777" stroke-width="16"/>${tuch('nonbinaer', 664, 74, 345)}</g>
 <path d="M320 400V462C240 480 160 492 140 580C126 700 150 840 160 960H600C612 840 636 700 620 580C600 492 520 480 440 462V400Z" fill="${h}"/>
 <path d="M290 480Q380 560 470 480L500 960H260Z" fill="#fffdf8"/>
 <path d="M316 462C236 480 158 492 138 580C126 700 150 840 160 960H300C296 800 270 620 300 500ZM444 462C524 480 602 492 622 580C634 700 610 840 600 960H460C464 800 490 620 460 500Z" fill="${jacke}"/>
 ${arm('M184 560C96 620 60 560 92 430', jacke, 96)}${arm('M576 580C610 690 676 690 676 612', jacke, 96)}${faust(668, 590, h, -1)}
 <g fill="${h}"><path d="M66 300L44 170C42 146 78 142 84 164L104 280M104 280L138 168C146 144 182 156 174 180L146 310"/><path d="M50 330C46 290 90 276 120 288C156 290 168 330 154 372C140 412 74 412 58 380Z"/><path d="M62 336Q100 318 128 344" fill="none" stroke-width="13"/></g>
 ${kopf({ x: 380, y: 252, w: -7, haut: h, haar, extra: `${lach}<g fill="#fff" fill-opacity=".3" stroke-width="13"><circle cx="-58" cy="-4" r="46"/><circle cx="58" cy="-4" r="46"/><path d="M-12 -8Q0 -16 12 -8" fill="none"/></g>`, vorn: '<path d="M-122 -58C-160 -150 -90 -226 20 -214C130 -220 176 -120 140 -34C96 -50 60 -80 36 -124C0 -84 -60 -60 -122 -58Z"/><path d="M-50 -164Q0 -190 60 -170" fill="none" stroke="#fff" stroke-width="12" opacity=".4"/>' })}</g>`; };
const b = await chromium.launch();
const svg = (x, w) => `<svg viewBox="0 0 1000 930" width="${w}" style="overflow:hidden">${x}</svg>`;
const s = await b.newPage({ viewport: { width: 1260, height: 440 } });
await s.setContent(`<body style="margin:0;display:flex;background:#eee">${[[emilia(), '#aee5fa'], [bruno(), '#f1c08d'], [kim(), '#d9c2f0']].map(([x, f]) => `<div style="background:${f};width:420px;height:440px;display:flex;align-items:end">${svg(x, 420)}</div>`).join('')}`);
await s.screenshot({ path: new URL('./figuren.png', import.meta.url).pathname });
// In der App: gleiche Bühne, etwas höher
const http = await import('http'), path = await import('path'), W = '/home/user/pflanzendaddy', typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(W, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); }); await new Promise((o) => srv.listen(0, o));
const u = `http://localhost:${srv.address().port}/`, p = await (await b.newContext({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 2, serviceWorkers: 'block', reducedMotion: 'reduce', bypassCSP: true })).newPage(); await p.goto(u); await p.click('[data-tu=ohne-installation]'); await p.click('[data-tu=loslegen]'); await p.getByText('Hier stehen bald').waitFor(); await p.goto(u + '#einstellungen'); await p.click('label:has([value=pride])');
for (const [id, x] of [['trans', emilia()], ['bear', bruno()], ['nonbinaer', kim()]]) { await p.goto(u + '#einstellungen'); await p.click(`label:has([value=${id}])`); await p.goto(u + '#heute'); await p.locator('.freund').waitFor(); await p.evaluate((x) => { document.querySelector('.freund').outerHTML = x; document.querySelector('.szene').style.height = '384px'; }, `<svg class="neu" viewBox="0 0 1000 930" style="position:absolute;left:-16px;bottom:-3px;width:212px;z-index:0">${x}</svg>`); await p.waitForTimeout(700); await p.screenshot({ path: new URL(`./e-${id}.png`, import.meta.url).pathname }); }
await b.close(); srv.close();
