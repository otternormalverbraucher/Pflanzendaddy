// Alle Zeichnungen der App als SVG. Farben kommen aus dem Theme (stil.css), die Striche der Figuren bleiben immer dunkel.
const I = 'var(--strich)';
const LINIE = `stroke="${I}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
const blatt=(x,y,w,l,b,f='var(--gruen)')=>`<g transform="translate(${x} ${y}) rotate(${w})"><path d="M0 0C${l*.18} ${-b*.95} ${l*.62} ${-b*.85} ${l} 0C${l*.68} ${b*.7} ${l*.24} ${b*.9} 0 0Z" fill="${f}"/><path d="M${l*.18} 0Q${l*.45} ${-b*.1} ${l*.72} 0" fill="none"/></g>`;
const weihnacht = () => document.documentElement.dataset.thema === 'noel';
/** Geschenkschleife um den Topf, nur im Theme „Christmas Diva“. */
const schleife=(f)=>weihnacht()?`<g fill="${f==='var(--pink)'?'var(--gelb)':'var(--pink)'}" stroke-width="3.500"><path d="M97 152L84 174L95 171L100 181L105 171L116 174L103 152Z"/><path d="M100 147C88 128 66 128 67 146C67 164 88 165 100 147ZM100 147C112 128 134 128 133 146C133 164 112 165 100 147Z"/><circle cx="100" cy="147" r="6.500"/></g>`:'';
const topf=(f)=>`<path d="M68 150L76 190H124L132 150Z" fill="${f}"/><rect x="62" y="138" width="76" height="17" rx="5" fill="${f}"/>${schleife(f)}`;
function herz(x,y,r,s){return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 14C-10 22 -32 14 -31 -8L-19 -8L-29 -17C-25 -29 -15 -36 -9 -39L-9 -27L0 -45L9 -27L9 -39C15 -36 25 -29 29 -17L19 -8L31 -8C32 14 10 22 0 14Z" fill="var(--gruen)"/><path d="M0 12V-26M0 0L-14 -6M0 0L14 -6" fill="none"/></g>`}
const wuchs={
monstera:()=>`<path d="M100 140C98 110 84 92 66 80M100 140C101 100 110 72 126 52M100 140C104 118 122 108 142 104" fill="none"/>${herz(62,76,-38,1)}${herz(128,48,18,1.12)}${herz(146,102,58,.82)}`,
 bogen:()=>`<path d="M100 140V48" fill="none"/>${blatt(100,128,-160,46,17)}${blatt(100,128,-20,46,17)}${blatt(100,102,-148,48,17)}${blatt(100,102,-32,48,17)}${blatt(100,76,-136,42,15)}${blatt(100,76,-44,42,15)}${blatt(100,52,-90,42,15)}`,
 schwert:()=>[[84,-14,78],[116,13,84],[100,-2,108],[74,-26,52],[126,26,56]].map(([x,r,h])=>`<g transform="translate(${x} 142) rotate(${r})"><path d="M-8 0C-13 ${-h*.5} -7 ${-h*.85} 0 ${-h}C7 ${-h*.85} 13 ${-h*.5} 8 0Z" fill="var(--gruen)"/><path d="M0 -10V${-h*.7}" fill="none"/></g>`).join(''),
 kaktus:()=>`<path d="M74 142C66 96 72 46 100 46C128 46 134 96 126 142Z" fill="var(--gruen)"/><path d="M90 140C86 104 88 72 95 52M110 140C114 104 112 72 105 52" fill="none"/><path d="M78 92l-9 -5M81 116l-9 3M122 92l9 -5M119 116l9 3M100 78v9M100 106v9" fill="none"/><g fill="var(--pink)"><circle cx="90" cy="40" r="9"/><circle cx="110" cy="40" r="9"/><circle cx="100" cy="28" r="9"/></g><circle cx="100" cy="39" r="6" fill="var(--karte)"/>`,
 rosette:()=>[-86,86,-58,58,-28,28,0].map((r,i)=>`<g transform="translate(100 140) rotate(${r})"><path d="M0 0C-20 -16 -17 -${50+i*3} 0 -${62+i*3}C17 -${50+i*3} 20 -16 0 0Z" fill="var(--gruen)"/></g>`).join(''),
 bluete:()=>`<path d="M100 140C98 110 102 90 100 66" fill="none"/>${blatt(100,136,-158,50,18)}${blatt(100,136,-22,50,18)}${blatt(100,112,-150,38,14)}${blatt(100,104,-32,38,14)}<g fill="var(--pink)">${[0,72,144,216,288].map((r)=>`<ellipse cx="0" cy="-19" rx="12" ry="16" transform="translate(100 50) rotate(${r})"/>`).join('')}</g><circle cx="100" cy="50" r="10" fill="var(--gelb)"/>`,
};
const FORM = { tropisch: 'monstera', trocken: 'schwert', kaktus: 'kaktus', sukkulente: 'rosette', bromelie: 'rosette', orchidee: 'bluete', bluehend: 'bluete', balkon: 'bluete', zwiebel: 'bluete', staude: 'bluete' };
const TOPF = ['var(--terra)', 'var(--pink)', 'var(--gelb)'];
/** Feste, aber abwechslungsreiche Farben je Pflanze. */
export const farbe = (id) => [...String(id)].reduce((s, z) => s + z.charCodeAt(0), 0);
export const pflanzenbild = (gruppe, id = '', durst = false) => `<svg viewBox="0 0 200 200" class="pflanze ${durst ? 'schlapp' : ''}" aria-hidden="true"><g ${LINIE}><g class="gruen">${wuchs[FORM[gruppe] || 'bogen']()}</g>${topf(TOPF[farbe(id) % 3])}</g></svg>`;
export const rahmenbild = `<svg viewBox="0 0 200 200" aria-hidden="true"><g ${LINIE}><path d="M12 44V22a10 10 0 0 1 10-10H44M156 12h22a10 10 0 0 1 10 10V44M188 156v22a10 10 0 0 1-10 10H156M44 188H22a10 10 0 0 1-10-10V156" fill="none"/><g transform="translate(30 26) scale(.7)">${wuchs.monstera()}${topf('var(--terra)')}</g></g></svg>`;
export const wachszweig = `<svg viewBox="0 0 200 220" class="wachsend" aria-hidden="true"><g stroke="var(--ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path class="stiel" pathLength="1" d="M100 205C98 150 102 90 108 60" fill="none"/>${[[100,180,-155,62,22],[100,176,-25,62,22],[100,142,-146,60,21],[101,138,-34,60,21],[103,104,-136,54,19],[104,100,-42,54,19],[108,62,-80,54,19]].map(([x,y,w,l,b])=>`<g transform="translate(${x} ${y})"><g class="spross">${blatt(0,0,w,l,b)}</g></g>`).join('')}</g></svg>`;

const S={tropfen:'M12 3C8 8.500 5.500 11.500 5.500 15a6.500 6.500 0 0 0 13 0C18.500 11.500 16 8.500 12 3Z',sonne:'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M19 5l-1.400 1.400M6.400 17.600L5 19',essen:'M6 21L8 9h8l2 12ZM8 9L7 5h10l-1 4M12 13v4M10 15h4',thermo:'M10 13.500V5a2 2 0 0 1 4 0v8.500a4 4 0 1 1-4 0ZM12 9v8',haken:'M5 13l4.500 4.500L19 7',haus:'M4 11L12 4l8 7M6 10v10h12V10M10 20v-6h4v6',zweig:'M12 21V8M12 15C8 15 5 13 5 9c4 0 7 2 7 6ZM12 12c0-5 3-7 7-7c0 4-3 7-7 7Z',plus:'M12 5v14M5 12h14',zurueck:'M15 5l-7 7l7 7',glocke:'M6 17V11a6 6 0 0 1 12 0v6l2 2H4ZM10 21.500h4M12 5V3',koffer:'M6 8h12v12H6ZM9 8V3h6v5M10 12v4M14 12v4M8 20v2M16 20v2',kamera:'M4 8h4l1.500-3h5L16 8h4v11H4ZM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7Z',rad:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',topf:'M5 5h14v4H5ZM6.500 9l1.500 11h8L17.500 9M9 13h.01M13 12h.01M11 16h.01M14.500 16h.01',stern:'M12 3L14 10L21 12L14 14L12 21L10 14L3 12L10 10Z'};
export const ic = (name, voll = false) => `<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="${S[name]}" fill="${voll ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ---------- Daddy ----------
const schwarzweiss = () => (document.documentElement.dataset.thema === 'brat' ? '-sw' : '');
/** Nur im Theme „Brat“ sichtbar. Rutscht bei Nervosität herunter und landet bei Panik auf der Stirn. */
const brille = `<g class="brille"><path d="M-104 -20Q0 -34 104 -20L98 10Q88 30 50 28Q18 26 8 2H-8Q-18 26 -50 28Q-88 30 -98 10Z" fill="#0a0a0a" stroke="#0a0a0a" stroke-width="8"/><path d="M-80 -8L-58 -11M34 -11L62 -10" fill="none" stroke="#fff" stroke-width="7"/></g>`;
/** Nur im Urlaub sichtbar. */
const hut = `<g class="hut" stroke-width="12"><path d="M-128 -122C-136 -262 -70 -300 0 -296C70 -300 136 -262 128 -122Z" fill="#f8dc8c"/><path d="M-130 -168Q0 -128 130 -168L129 -116Q0 -76 -129 -116Z" fill="var(--pink)"/><path d="M-236 -92C-190 -146 -140 -120 0 -116C140 -120 190 -146 236 -92C170 -54 90 -66 0 -64C-90 -66 -170 -54 -236 -92Z" fill="#f8dc8c"/><path d="M-70 -262Q0 -238 70 -262M-184 -98Q-150 -92 -120 -90M184 -98Q150 -92 120 -90" fill="none" stroke-width="7"/></g>`;
/** Santa-Mütze mit Stechpalme und Umhang mit Plüschkante, nur im Theme „Christmas Diva“. Im Urlaub trägt Daddy den Strohhut. */
const muetze = `<g class="muetze" stroke-width="13"><path d="M-172 -138C-168 -262 -84 -352 30 -346C146 -340 206 -256 226 -146C196 -196 168 -214 138 -212L160 -132Z" fill="var(--rot)"/><path d="M-96 -262Q-40 -312 34 -308" fill="none" stroke="#fff" stroke-width="9" opacity=".55"/><path d="M-176 -176C-150 -196 -128 -190 -112 -182C-90 -202 -62 -200 -46 -188C-24 -206 6 -204 20 -190C44 -206 72 -202 86 -188C108 -200 136 -196 148 -180C184 -182 196 -142 172 -122C150 -102 126 -108 112 -116C92 -100 62 -102 46 -114C24 -98 -6 -100 -22 -112C-46 -98 -74 -100 -88 -112C-112 -100 -138 -102 -150 -114C-190 -112 -200 -156 -176 -176Z" fill="#fffdf8"/><circle cx="228" cy="-128" r="36" fill="#fffdf8"/><g stroke-width="9"><path d="M-84 -158C-100 -178 -98 -190 -118 -194C-122 -212 -140 -214 -146 -232C-124 -236 -112 -228 -100 -230C-88 -216 -74 -214 -72 -196C-62 -186 -66 -168 -84 -158ZM-84 -158C-62 -164 -52 -178 -34 -170C-22 -182 -6 -178 8 -190C14 -170 4 -158 4 -146C-10 -138 -18 -124 -36 -130C-52 -124 -72 -134 -84 -158Z" fill="var(--gruen)"/><circle cx="-98" cy="-150" r="15" fill="var(--rot)"/><circle cx="-72" cy="-138" r="15" fill="var(--rot)"/></g></g>`;
const kante = (d, dick) => `<path d="${d}" fill="none" stroke-width="${dick}"/><path d="${d}" fill="none" stroke="#fffdf8" stroke-width="${dick - 40}"/>`;
const umhang = `<g class="umhang" stroke="${I}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"><path d="M292 452C216 474 112 478 62 566C38 612 24 660 18 716C140 772 268 744 367 604C470 744 596 772 716 716C710 660 698 612 674 566C624 478 548 474 472 452Z" fill="var(--rot)"/><path d="M118 560Q86 610 80 680M612 560Q646 610 654 680" fill="none" stroke-width="13" opacity=".35"/>${kante('M20 722C140 776 270 744 367 612C468 744 596 776 714 722', 84)}${kante('M282 470Q376 552 482 470', 82)}<circle cx="376" cy="566" r="35" fill="var(--gelb)"/><path d="M345 562H407M376 570V594" stroke-width="12"/></g>`;
/** Lichterkette quer über den Kopfbereich. */
export const lichterkette = () => (weihnacht() ? `<svg class="lichter" viewBox="0 0 520 46" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-10 4${[0, 1, 2, 3].map((i) => `Q${60 + i * 135} 38 ${125 + i * 135} 6`).join('')}" fill="none" stroke="${I}" stroke-width="3"/>${[[12, 11], [42, 20], [76, 21], [106, 14], [146, 14], [178, 21], [210, 21], [242, 14], [281, 14], [313, 21], [345, 21], [377, 14], [416, 14], [448, 21], [480, 21], [510, 14]].map(([x, y], i) => `<g class="birne" transform="translate(${x} ${y})" stroke="${I}" stroke-width="2.500"><path d="M-3 -2h6v5h-6Z" fill="${I}"/><path d="M0 3C6 7 6 13 0 19C-6 13 -6 7 0 3Z" fill="${['#ffd35c', '#fffdf8', '#5cc98b', '#ff9db0'][i % 4]}"/></g>`).join('')}</svg>` : '');
/** Cocktail auf dem Strandtischchen, steht links neben Daddy. */
export const cocktail = `<svg class="cocktail" viewBox="0 0 170 190" aria-hidden="true"><g ${LINIE}><path d="M34 178L52 146M136 178L118 146" fill="none"/><ellipse cx="85" cy="146" rx="66" ry="11" fill="#f8dc8c"/><path d="M85 100V136M66 139H104" fill="none"/><path d="M46 46H124L85 102Z" fill="#fffaf0"/><path d="M55 59H115L85 102Z" fill="var(--pink)" stroke="none"/><path d="M46 46H124L85 102Z" fill="none"/><circle cx="121" cy="48" r="17" fill="var(--gelb)"/><path d="M121 34V62M107 48H135" fill="none" stroke-width="2.500"/><path d="M76 82L62 14" fill="none"/><path d="M30 26C36 4 76 -4 94 10Z" fill="var(--terra)"/><path d="M62 14L52 6M62 14L74 4" fill="none" stroke-width="2.500"/></g></svg>`;
const blattpaar=(k,y,l,b)=>{const e=`<g transform="translate(629 ${y})"><g class="${k}">${blatt(0,0,0,l,b,'var(--laub)')}</g></g>`;return e+`<g transform="translate(1258 0) scale(-1 1)">${e}</g>`};
const hand='<path d="M546 640C558 641 570 645 580 651C591 658 587 671 575 670C590 673 589 688 575 688C587 692 584 706 571 704L556 714L540 690Z" fill="var(--haut)" stroke="none"/><path d="M533 598C538 616 542 634 552 640M514 660C532 682 541 702 556 716M546 640C558 641 570 645 580 651C591 658 587 671 575 670L561 666M575 670C590 673 589 688 575 688L560 684M575 688C587 692 584 706 571 705L560 703" fill="none"/>';
const auge=(x,r,p)=>`<circle cx="${x}" cy="0" r="${r}" fill="#fffaf0" stroke-width="9"/><circle class="pupille" cx="${x}" cy="0" r="${p}" fill="${I}" stroke="none"/>`;
const schweiss=(x,y,n)=>`<path class="schweiss s${n}" d="M${x} ${y}c-10 15 -14 21 -14 29a14 14 0 0 0 28 0c0 -8 -4 -14 -14 -29Z" fill="#7cc7f2" stroke-width="7"/>`;
const gesicht={
 froh:`<g fill="var(--pink)" stroke="none" opacity=".75"><circle cx="-80" cy="34" r="13"/><circle cx="80" cy="34" r="13"/></g><path d="M-74 6Q-56 -18 -38 6M38 6Q56 -18 74 6M-80 -40Q-58 -54 -36 -44M36 -44Q58 -54 80 -40" fill="none"/><path d="M-44 82Q0 94 44 82Q38 128 0 128Q-38 128 -44 82Z" fill="#fffaf0" stroke="none"/><path d="M-25 113Q0 98 25 113Q14 128 0 128Q-14 128 -25 113Z" fill="var(--pink)" stroke="none"/>`,
 bestimmt:`<g fill="${I}" stroke="none"><ellipse cx="-54" cy="2" rx="14" ry="17"/><ellipse cx="54" cy="2" rx="14" ry="17"/></g><g fill="#fffaf0" stroke="none"><circle cx="-49" cy="-5" r="5"/><circle cx="59" cy="-5" r="5"/></g><path d="M-84 -34Q-60 -44 -34 -33M34 -40Q60 -60 84 -42" fill="none"/><path d="M-32 95Q6 116 36 88" fill="none" stroke="#fffaf0" stroke-width="10"/>`,
 nervoes:`${auge(-54,20,8)}${auge(54,20,8)}<path d="M-86 -30Q-62 -48 -36 -52M86 -30Q62 -48 36 -52" fill="none"/><path d="M-36 100q9 -12 18 0t18 0t18 0t18 0" fill="none" stroke="#fffaf0" stroke-width="9"/>${schweiss(112,-62,1)}`,
 panisch:`${auge(-54,27,6)}${auge(54,27,6)}<path d="M-88 -42Q-66 -66 -36 -66M88 -42Q66 -66 36 -66" fill="none"/><ellipse class="schrei" cx="0" cy="106" rx="27" ry="31" fill="#8c2438" stroke="#fffaf0" stroke-width="8"/>${schweiss(116,-70,1)}${schweiss(-122,-30,2)}`};
export const daddy=()=>`<svg class="daddy" viewBox="-40 -30 814 1430" aria-hidden="true"><g class="rumpf"><image href="bilder/daddy-koerper${schwarzweiss()}.png" y="412" width="734" height="1008"/><g transform="translate(-820.38 -205.75) scale(1.8970)" stroke="${I}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M629 648V854" fill="none"/>${blattpaar('b3',792,114,40)}${blattpaar('b2',718,96,34)}${hand}<g transform="translate(1258 0) scale(-1 1)">${hand}</g>${blattpaar('b1',650,96,34)}<g class="verloren" transform="translate(500 690)" stroke-width="8"><g><path d="M0 0C-14 -30 -52 -36 -72 -20C-58 6 -28 18 0 0ZM-18 -7L-46 -14" fill="var(--laub)"/></g></g></g>${weihnacht()?umhang:''}<g class="kopf"><image href="bilder/daddy-kopf${schwarzweiss()}.png" width="734" height="426"/><g transform="translate(350 229) rotate(-14.5)" stroke="${I}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">${Object.entries(gesicht).map(([k,g])=>`<g class="gesicht g-${k}">${g}</g>`).join('')}${brille}${weihnacht()?muetze:''}${hut}</g></g></g></svg>`;

// ---------- Bewegung ----------
const ruhe = matchMedia('(prefers-reduced-motion: reduce)');
export const RUHE = () => ruhe.matches;
/** Tropfen beim Gießen, Funken beim Düngen. */
export function regen(feld, art) {
  if (!feld || RUHE()) return;
  const r = document.createElement('div'); r.className = `regen ${art}`;
  r.innerHTML = `<i>${ic(art === 'giessen' ? 'tropfen' : 'stern', true)}</i>`.repeat(6);
  feld.append(r); feld.querySelector('.pflanze')?.classList.add('freut'); feld.classList.add('erfrischt');
}
export function party() {
  if (RUHE()) return;
  const p = document.createElement('div'); p.className = 'party'; p.setAttribute('aria-hidden', 'true');
  const fest = weihnacht() && ((i) => (i % 3 === 0 ? `<g transform="translate(16 0)" stroke="${I}" stroke-width="1.500" fill="${['var(--rot)', 'var(--gelb)', '#ff9db0', '#a9dcf2'][(i / 3) % 4]}"><g class="flattern"><path d="M0 0C-4 -14 -18 -14 -17 -5C-16 1 -8 2 0 0C-8 2 -13 6 -10 11C-6 14 -1 8 0 0ZM0 0C4 -14 18 -14 17 -5C16 1 8 2 0 0C8 2 13 6 10 11C6 14 1 8 0 0Z"/></g><path d="M0 -5V8" stroke-width="2.500"/></g>` : i % 3 === 1 ? `<path d="M16 -12V12M5.600 -6L26.400 6M26.400 -6L5.600 6M12.500 -10L16 -7L19.500 -10M12.500 10L16 7L19.500 10" fill="none" stroke="var(--flocke)" stroke-width="2.500" stroke-linecap="round"/>` : `<path d="M16-12L19-3L28 0L19 3L16 12L13 3L4 0L13-3Z" fill="var(--gelb)"/>`));
  const farben = ['var(--gruen)', 'var(--pink)', 'var(--terra)', 'var(--gelb)'];
  for (let i = 0; i < 34; i++) {
    const d = document.createElement('div'), f = farben[i % 4];
    d.innerHTML = `<svg viewBox="-4 -14 40 28">${fest ? fest(i) : i % 3 ? `<g stroke="${I}" stroke-width="2">${blatt(0, 0, 0, 32, 11, f)}</g>` : `<path d="M16-12L19-3L28 0L19 3L16 12L13 3L4 0L13-3Z" fill="${f}"/>`}</svg>`;
    Object.assign(d.style, { left: `${(i * 29.7) % 100}%`, width: `${fest ? [40, 24, 16][i % 3] : i % 3 ? 24 : 14}px`, animationDelay: `${(i % 9) * 0.13}s`, animationDuration: `${2.3 + (i % 5) * 0.3}s` });
    p.append(d);
  }
  document.body.append(p); setTimeout(() => p.remove(), 5000);
}

/** Echtes Stroboskop: zehn Blitze je Sekunde, zwei Sekunden. Läuft nur, wenn es ausdrücklich eingeschaltet wurde. Jeder Tipp beendet es. */
let licht, lichtuhr;
export function stroboAus() { clearTimeout(lichtuhr); licht?.remove(); licht = null; document.documentElement.classList.remove('strobo'); }
export function strobo() {
  stroboAus();
  if (RUHE()) return;
  licht = document.createElement('button'); licht.className = 'licht'; licht.setAttribute('aria-label', 'Stroboskop beenden');
  licht.onclick = stroboAus; document.body.append(licht); document.documentElement.classList.add('strobo');
  scrollTo(0, 0); lichtuhr = setTimeout(stroboAus, 2000);
}
