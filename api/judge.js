// 모두가 나를 싫어한다 — 판정 SVG
// /api/judge?q=행동&p=확률&v=결과&fx=0(움직임 끔)
//   v : 대성공 · 성공 · 실패 · 대실패 · 뜻밖(실패했지만 호감도가 오름)
const KINDS = {
  crit:   { col:'#ffd98a', ink:['#fffdf0','#ffefbd','#f2b95a'], sky:['#2a1636','#7a3a4a','#f0a04a'], haze:'#6b3444', text:'대성공' },
  ok:     { col:'#93ecd0', ink:['#fbfffc','#dcfbee','#7fdcbf'], sky:['#12173a','#1f4a68','#4fb8b0'], haze:'#1f4256', text:'성공' },
  no:     { col:'#c3b4d8', ink:['#fbf8ff','#e3d9f0','#a897c2'], sky:['#17152c','#3a3357','#7b6d9c'], haze:'#322c4a', text:'실패' },
  luck:   { col:'#ffb0cb', ink:['#fbf8ff','#e9def2','#bfaad0'], sky:['#2a1537','#7d3563','#f285aa'], haze:'#632c50', text:'실패' },
  fumble: { col:'#ff7f86', ink:['#fff6f0','#ffd3cd','#f4646f'], sky:['#1c0a1a','#5e1429','#c92c42'], haze:'#4a1225', text:'대실패' },
  none:   { col:'#d9c3a0', ink:['#fffaf0','#efe0c4','#c7aa7c'], sky:['#1a1626','#40344a','#806a70'], haze:'#382e40', text:'판정' },
};
const SANS = 'Noto Sans CJK KR,Noto Sans KR,Apple SD Gothic Neo,Malgun Gothic,sans-serif';
const SERIF = 'Noto Serif CJK KR,Noto Serif KR,Nanum Myeongjo,Batang,serif';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const clean = v => {
  if (v == null) return '';
  let s = Array.isArray(v) ? v[0] : String(v);
  try { s = decodeURIComponent(s); } catch (e) {}
  return s.replace(/[_+]/g,' ').replace(/\s+/g,' ').trim();
};
const cw = ch => ch === ' ' ? 0.3 : ch === '…' ? 1 : ch.codePointAt(0) >= 0x2E80 ? 1 : /[A-Z0-9]/.test(ch) ? 0.62 : 0.52;
const tw = (s, size) => [...s].reduce((a, ch) => a + cw(ch) * size, 0);
const fit = (s, size, width) => {
  if (tw(s, size) <= width) return s;
  while (s && tw(s + '…', size) > width) s = [...s].slice(0, -1).join('');
  return s.trimEnd() + '…';
};

function kind(v) {
  const s = clean(v).replace(/\s/g, '');
  if (/뜻밖/.test(s)) return 'luck';
  if (/대성공/.test(s)) return 'crit';
  if (/대실패/.test(s)) return 'fumble';
  if (/성공/.test(s)) return 'ok';
  if (/실패/.test(s)) return 'no';
  return 'none';
}

const n1 = n => +n.toFixed(1);
const pts = (R, r, n, rot = 0) => 'M' + Array.from({ length: n * 2 }, (_, i) => {
  const a = Math.PI * i / n - Math.PI / 2 + rot, k = i % 2 ? r : R;
  return `${n1(k * Math.cos(a))} ${n1(k * Math.sin(a))}`;
}).join('L') + 'Z';
const star = (x, y, r, fill, o = 1) => `<path transform="translate(${x} ${y})" d="${pts(r, r * .2, 4)}" fill="${fill}" opacity="${o}"/>`;

// 성탑: x 중심, y 몸통 윗선, w 폭, h 지붕 높이. 빛이 오는 오른쪽 가장자리만 밝다
function tower(x, y, w, h, body, rim, win, flag) {
  const l = n1(x - w / 2), r = n1(x + w / 2), e = w * .17;
  return `<path d="M${l} 172V${y}H${r}V172Z" fill="${body}"/><path d="M${n1(l - e)} ${y}Q${n1(x - w * .2)} ${n1(y - h * .32)} ${x} ${n1(y - h)}Q${n1(x + w * .2)} ${n1(y - h * .32)} ${n1(r + e)} ${y}Z" fill="${body}"/>`
    + `<path d="M${x} ${n1(y - h)}Q${n1(x + w * .2)} ${n1(y - h * .32)} ${n1(r + e)} ${y}H${n1(l - e)}M${r} ${y}V172" fill="none" stroke="${rim}" stroke-width=".9" opacity=".6"/>`
    + (flag ? `<path d="M${x} ${n1(y - h)}v-9" stroke="${rim}" stroke-width="1"/><path d="M${x} ${n1(y - h - 9)}q6 -2 11 1q-4 1 -11 5z" fill="${rim}" opacity=".85"/>` : '')
    + win.map(([dx, dy]) => `<path d="M${n1(x + dx - 1.7)} ${y + dy + 8}v-6q1.7 -3.4 3.4 0v6z" fill="#ffd894"/>`).join('');
}
function scene(K) {
  const far = K.haze, near = '#120c1b', c = K.col;
  const hills = `<path d="M0 118Q70 92 150 112T300 118T470 122T600 108T760 100V172H0Z" fill="${far}" opacity=".55"/>`;
  const farT = [[552, 122, 9, 17], [574, 114, 11, 22], [598, 124, 9, 15], [686, 112, 12, 25], [708, 100, 14, 32], [732, 114, 11, 22], [228, 120, 10, 19], [250, 126, 8, 14]]
    .map(([x, y, w, h]) => tower(x, y, w, h, far, c, x === 708 ? [[0, 8]] : [], false)).join('');
  const town = `<path d="M536 172V134L548 128L566 133L590 126L612 134L640 130L668 124L700 120L745 124V172Z" fill="${far}"/>`;
  const wall = (x0, x1, y) => { let d = `M${x0} 172V${y}`; for (let x = x0; x < x1; x += 10) d += `h5v-4h5v4`; return `<path d="${d}V172Z" fill="${near}"/>`; };
  const castle = tower(52, 96, 16, 28, near, c, [[0, 8]], false) + tower(168, 94, 17, 30, near, c, [[0, 8]], false)
    + tower(79, 78, 20, 36, near, c, [[-4, 9], [4, 9]], false) + tower(142, 74, 20, 38, near, c, [[-4, 9], [4, 9]], false)
    + tower(110, 62, 27, 46, near, c, [[-7, 10], [0, 10], [7, 10], [0, 30]], true)
    + wall(34, 194, 116) + tower(204, 112, 12, 21, near, c, [[0, 7]], false)
    + `<g fill="#e0a869" opacity=".8">${[62, 74, 134, 146, 158].map(x => `<path d="M${x} 134v-6q1.6 -3 3.2 0v6z"/>`).join('')}</g>`;
  return { back: hills + farT + town, castle };
}

// 결과마다 다른 하늘. 가운데 글자를 비켜 오른쪽 위에 둔다
const moon = (fill, rim) => `<circle r="29" fill="${fill}"/><g fill="#8c4a70" opacity=".16"><circle cx="-9" cy="-7" r="7"/><circle cx="8" cy="7" r="9"/><circle cx="11" cy="-13" r="4"/></g><circle r="29" fill="none" stroke="${rim}" stroke-width="1"/>`;
const cloud = (x, y, s, fill, o) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-46 6Q-34 -3 -23 1Q-15 -11 -2 -6Q9 -13 19 -2Q32 -5 46 6Q22 9 0 8T-46 6Z" fill="${fill}" opacity="${o}"/>`;
const petal = (x, y, r, s) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 -9C7 -7 8 3 0 9C-8 3 -7 -7 0 -9ZM0 -9" fill="url(#pt)"/>`;
// 반복 움직임. 모두 SMIL이라 지원하지 않는 곳에서는 멈춘 그림으로 보인다
const REP = 'repeatCount="indefinite"';
const pulse = (vals, dur, begin = 0, times = '') => `<animate attributeName="opacity" values="${vals}"${times ? ` keyTimes="${times}"` : ''} dur="${dur}s" begin="${begin}s" ${REP}/>`;
const shift = (vals, dur, begin = 0, times = '') => `<animateTransform attributeName="transform" type="translate" values="${vals}"${times ? ` keyTimes="${times}"` : ''} dur="${dur}s" begin="${begin}s" ${REP}/>`;
const spin = (a, b, dur) => `<animateTransform attributeName="transform" type="rotate" values="${a};${b}" dur="${dur}s" ${REP}/>`;
const twinkle = (x, y, r, fill, dur, begin) => fx => fx ? `<g>${pulse('1;.15;1', dur, begin)}${star(x, y, r, fill)}</g>` : star(x, y, r, fill, .8);
const drift = (fx, dx, dur, body) => fx ? `<g>${shift(`0 0;${dx} 0;0 0`, dur)}${body}</g>` : body;
// 별똥별: (x,y)에서 왼쪽 아래로 떨어진다. cyc초마다 한 번
const meteor = (x, y, s, cyc, begin) => `<g opacity="0">${pulse('0;1;1;0;0', cyc, begin, '0;.03;.18;.26;1')}<g>${shift(`${x} ${y};${n1(x - 170 * s)} ${n1(y + 76 * s)};${n1(x - 170 * s)} ${n1(y + 76 * s)}`, cyc, begin, '0;.26;1')}<path transform="scale(${s})" d="M0 0L62 -30L3 3Z" fill="url(#tail)"/><path transform="scale(${s})" d="${pts(8, 2, 4)}" fill="#fff"/></g></g>`;
const SKY = {
  crit: (K, fx) => `<g transform="translate(654 62)"><g>${fx ? spin(0, 18, 7) : ''}<path d="${pts(150, 30, 20)}" fill="#ffe3a0" opacity=".16"/></g><g>${fx ? spin(18, 0, 9) : ''}<path d="${pts(74, 34, 20, Math.PI / 20)}" fill="#ffe3a0" opacity=".2"/></g><circle r="27" fill="#fff3c9"/><circle r="34" fill="none" stroke="#ffe3a0" stroke-width="1.2" opacity=".8">${fx ? `<animate attributeName="r" values="30;41" dur="2.8s" ${REP}/>${pulse('.9;0', 2.8)}` : ''}</circle></g>` + drift(fx, -16, 14, cloud(690, 92, .8, '#ffd9a0', .35)) + drift(fx, 14, 17, cloud(596, 88, .6, '#ffd9a0', .28)),
  ok: (K, fx) => `${fx ? '' : '<path d="M642 60L748 14L650 52Z" fill="url(#tail)"/>'}<g transform="translate(646 62)"><g>${fx ? `<animateTransform attributeName="transform" type="scale" values="1;.72;1" dur="2.6s" ${REP}/>` : ''}<path d="${pts(27, 4.5, 4)}" fill="#fff"/><path d="${pts(13, 4, 4, Math.PI / 4)}" fill="#d9fff1"/></g></g>`
    + [[580, 38, 6, K.col, 2.2, 0], [694, 74, 5, K.col, 1.7, -.6], [716, 50, 4, '#fff', 2.5, -1.3], [604, 88, 4, '#fff', 1.9, -.9], [222, 42, 6, K.col, 2.1, -.4], [186, 28, 4, '#fff', 1.6, -1.1], [40, 58, 4, '#fff', 2.4, -.2], [66, 34, 4, K.col, 2, -1.5], [686, 28, 4, '#fff', 2.3, -1.8]].map(a => twinkle(...a)(fx)).join('')
    + (fx ? meteor(752, 2, 1.25, 3.6, .8) + meteor(700, -14, .95, 3.6, 1.9) + meteor(268, -8, 1.05, 3.6, 1.3) + meteor(150, -14, .8, 3.6, 2.7) + meteor(790, 24, .9, 3.6, 3) : ''),
  no: (K, fx) => `<g transform="translate(654 58)"><path d="M10 -27A29 29 0 1 0 27 11A24 24 0 1 1 10 -27Z" fill="#e6dcf2"/></g>` + drift(fx, -34, 11, cloud(676, 70, 1.15, '#8d80ab', .8)) + drift(fx, 30, 14, cloud(606, 86, .8, '#6d608a', .75)) + drift(fx, 24, 13, cloud(196, 40, .9, '#6d608a', .5)),
  luck: (K, fx) => `<g transform="translate(654 60)"><circle r="40" fill="#ffd3df" opacity=".18">${fx ? `<animate attributeName="r" values="36;46;36" dur="4s" ${REP}/>` : ''}</circle>${moon('#ffe4ea', '#fff5f2')}</g>` + drift(fx, -20, 13, cloud(690, 88, .8, '#ffc3d6', .4)),
  fumble: (K, fx) => (fx ? `<rect width="760" height="172" fill="#ff6a66" opacity="0">${pulse('.38;0;0;.38;0;0;.38', 4.5, 1, '0;.12;.44;.46;.58;.92;1')}</rect>` : '') + `<g transform="translate(654 60)"><g>${fx ? spin(0, 15, 6) : ''}<path d="${pts(62, 30, 24)}" fill="#ff5a5f" opacity=".26">${fx ? pulse('.18;.4;.18', 2.6) : ''}</path></g><circle r="29" fill="#ffb3a0"/><circle cx="-2" cy="1" r="27.5" fill="#1a0713"/></g>` + drift(fx, -22, 9, cloud(690, 90, .95, '#2c0a18', .8)) + drift(fx, 18, 11, cloud(604, 88, .8, '#2c0a18', .7)),
  none: (K, fx) => twinkle(654, 58, 20, '#ffe9c0', 3, 0)(fx) + twinkle(690, 84, 5, '#ffe9c0', 2.2, -.5)(fx) + twinkle(600, 40, 5, '#ffe9c0', 1.9, -1)(fx),
};
// 성 앞쪽 효과. 제목(가운데)과 아래 글자를 피해 양옆 위쪽에만 그린다
const bolt = (x, flip, times, vals, fx) => `<g transform="translate(${x} 0)${flip ? ' scale(-1 1)' : ''}"${vals[0] === '0' ? ' opacity="0"' : ''}>${fx ? pulse(vals, 4.5, 1, times) : ''}<path d="M37 4L15 29L25 27L3 48L11 47L1 60" fill="none" stroke="#ff5a5f" stroke-width="8" opacity=".6" filter="url(#gl)"/><path d="M39 3L13 31L24 29L2 50L10 49L0 63L18 44L10 45L34 24L23 25L46 3Z" fill="#fff0e4"/><path d="M24 29L41 39L39 46L52 55" fill="none" stroke="#ffb9ae" stroke-width="1.3"/></g>`;
const rise = (x, r, fill, dur, begin, dx) => `<circle r="${r}" fill="${fill}" opacity="0">${pulse('0;.95;.6;0', dur, begin, '0;.2;.7;1')}${shift(`${x} 112;${x + dx} 66;${x - dx / 2} 12`, dur, begin)}</circle>`;
const motes = (fill, seed) => [[34, 1.6], [58, 1.1], [92, 1.4], [126, 1.8], [158, 1.2], [190, 1.5], [214, 1], [560, 1.2], [586, 1.7], [616, 1.1], [676, 1.5], [704, 1.2], [728, 1.8]]
  .map(([x, r], i) => rise(x, r, fill, 4 + (i * 7 + seed) % 5 * .7, -((i * 1.37 + seed) % 5).toFixed(1), i % 2 ? 9 : -9)).join('');
// 꽃잎: 오른쪽 위에서 왼쪽 아래로 흔들리며 진다
const fall = (x, s, dur, begin, turn) => `<g opacity="0">${pulse('0;1;1;0', dur, begin, '0;.12;.75;1')}<g>${shift(`${x} -8;${x - 26} 26;${x - 20} 58;${x - 52} 92;${x - 50} 118`, dur, begin)}<g><animateTransform attributeName="transform" type="rotate" values="${turn};${turn + 150};${turn + 80};${turn + 360}" dur="${dur}s" begin="${begin}s" ${REP}/>${petal(0, 0, 0, s)}</g></g></g>`;
const FRONT = {
  crit: fx => fx ? motes('#ffe9a8', 1) : '',
  no: fx => `<g stroke="#cdbfe2" stroke-width="1.1" stroke-linecap="round" opacity=".5">${[30, 62, 96, 128, 160, 196, 226, 548, 580, 606, 640, 668, 700, 732].map((x, i) => {
    const y = 14 + i * 37 % 84, d = .9 + i % 3 * .15;
    return fx ? `<path d="M0 0l-5 13" opacity="0">${pulse('0;.9;.9;0', d, -(i * .31 % 1).toFixed(2), '0;.15;.7;1')}${shift(`${x + 18} ${y - 34};${x - 12} ${y + 44 > 112 ? 112 : y + 44}`, d, -(i * .31 % 1).toFixed(2))}</path>` : `<path d="M${x} ${y}l-5 13"/>`;
  }).join('')}</g>`,
  luck: fx => fx
    ? [[60, .85, 5.5, 0], [96, .7, 6.4, -2.1], [138, 1, 5.8, -3.7], [178, .75, 6.8, -1.2], [214, .95, 5.2, -4.4], [246, .7, 6.2, -5.3], [600, .8, 5.6, -1.6], [636, 1, 6.3, -4.1], [668, .7, 5.3, -.5], [704, .95, 6.6, -2.9], [736, .8, 5.9, -5], [766, 1, 6.1, -3.2]].map(([x, s, d, b], i) => fall(x, s, d, b, i * 47 % 180)).join('')
    : [[34, 72, 25, .85], [214, 38, -35, .95], [182, 60, 60, .7], [566, 40, 40, .8], [604, 92, -50, .9], [700, 44, 70, 1], [726, 88, 20, .75]].map(a => petal(...a)).join(''),
  // 번쩍(두 번 깜빡) → 어둠 → 다른 자리에서 번쩍. 4.5초마다 되풀이
  fumble: fx => bolt(165, false, '0;.02;.05;.07;.16;.92;.93;1', '1;1;.25;1;0;0;1;1', fx) + (fx ? bolt(596, true, '0;.44;.45;.48;.5;.6;1', '0;0;1;.25;1;0;0', fx) + motes('#ff9a6a', 3) : ''),
};
// 금장: 모서리 덩굴과 제목 옆 장식
const CORNER = `<path d="M9 42V17Q9 9 17 9H46" fill="none" stroke="url(#g)" stroke-width="1.8"/><path d="M15 34Q15 15 34 15Q27 18 26 24Q20 25 15 34Z" fill="url(#g)"/><circle cx="50" cy="9" r="1.8" fill="#f6d796"/><circle cx="9" cy="46" r="1.8" fill="#f6d796"/>`;
const SCROLL = `<path d="M0 0H52Q66 0 66 -8Q66 -14 60 -14Q55 -14 55 -9.500Q55 -6 59 -6M30 0Q42 0 46 8Q38 9 30 0Z" fill="none" stroke="url(#g)" stroke-width="1.7" stroke-linecap="round"/><path d="M30 0Q42 0 46 8Q36 9 30 0ZM14 0Q24 -9 36 -8Q29 0 14 0Z" fill="url(#g)"/><path d="M-9 0L0 -3.500L9 0L0 3.500Z" fill="#f6d796"/>`;

function render(q0) {
  const m = clean(q0.p).match(/\d+/), p = m ? Math.min(100, Number(m[0])) : null;
  const fx = String(q0.fx) !== '0', key = kind(q0.v), K = KINDS[key], c = K.col, luck = key === 'luck', big = key === 'crit' || key === 'fumble';
  const act = fit(clean(q0.q) || '당신의 선택', 29, 424);
  // 움직임을 지원하지 않으면 끝난 모습이 그대로 보인다
  const anim = (vals, times, dur) => fx ? `<animate attributeName="opacity" values="${vals}" keyTimes="${times}" dur="${dur}s"/>` : '';
  const move = (from, dur) => fx ? `<animateTransform attributeName="transform" type="translate" values="${from};0 0" dur="${dur}s" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .3 1"/>` : '';
  const S = scene(K);
  const pText = p == null ? '' : `성공 확률 `, pw = p == null ? 0 : tw(pText + p + '%', 23) + 44, aw = tw(act, 29), x0 = 380 - (aw + pw) / 2;
  const half = tw(K.text, 58) / 2 + 26;
  const title = luck
    ? `<text x="380" y="57" font-family="${SERIF}" font-size="43" font-weight="700" letter-spacing="3" fill="url(#ink)">실패</text><g><g transform="translate(305 83)"><g>${fx ? `<animateTransform attributeName="transform" type="scale" values="1;1.25;1;1.18;1;1" keyTimes="0;.1;.22;.34;.5;1" dur="1.6s" ${REP}/>` : ''}<path d="M0 8C-14 -2 -8 -12 0 -5C8 -12 14 -2 0 8Z" fill="#ff8fb4"/></g></g><text x="392" y="91" font-family="${SANS}" font-size="26" font-weight="700" fill="#ffbfd5">뜻밖의 호감</text></g>`
    : (big ? `<text x="382" y="81" font-family="${SERIF}" font-size="58" font-weight="700" letter-spacing="4" fill="${c}" filter="url(#gl)" opacity=".55">${K.text}</text>` : '')
      + `<text x="382" y="81" font-family="${SERIF}" font-size="58" font-weight="700" letter-spacing="4" fill="url(#ink)">${K.text}</text>`;
  const sx = luck ? 76 : half;
  const sy = luck ? 43 : 62;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="172" viewBox="0 0 760 172">
<title>${K.text}${luck ? ' · 뜻밖의 호감' : ''}${p == null ? '' : ` / 확률 ${p}%`}</title>
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="${K.sky[0]}"/><stop offset=".42" stop-color="${K.sky[1]}"/><stop offset=".78" stop-color="${K.sky[2]}"/></linearGradient>
<linearGradient id="mid"><stop offset=".2" stop-color="#110c18" stop-opacity="0"/><stop offset=".36" stop-color="#110c18" stop-opacity=".86"/><stop offset=".64" stop-color="#110c18" stop-opacity=".86"/><stop offset=".79" stop-color="#110c18" stop-opacity="0"/></linearGradient>
<linearGradient id="low" x2="0" y2="1"><stop offset=".5" stop-color="#110c18" stop-opacity="0"/><stop offset=".72" stop-color="#110c18" stop-opacity=".93"/><stop offset="1" stop-color="#110c18"/></linearGradient>
<linearGradient id="ink" x2="0" y2="1"><stop offset=".1" stop-color="${K.ink[0]}"/><stop offset=".5" stop-color="${K.ink[1]}"/><stop offset="1" stop-color="${K.ink[2]}"/></linearGradient>
<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="-14" x2="46" y2="44"><stop stop-color="#fff0c4"/><stop offset=".5" stop-color="#dba95f"/><stop offset="1" stop-color="#a87436"/></linearGradient>
<linearGradient id="rim"><stop stop-color="#a87436"/><stop offset=".5" stop-color="#ffe6ae"/><stop offset="1" stop-color="#a87436"/></linearGradient>
<linearGradient id="line" gradientUnits="userSpaceOnUse" x1="196" x2="564"><stop stop-color="#dba95f" stop-opacity="0"/><stop offset=".3" stop-color="#dba95f"/><stop offset=".7" stop-color="#dba95f"/><stop offset="1" stop-color="#dba95f" stop-opacity="0"/></linearGradient>
<linearGradient id="tail" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#e6fff6"/><stop offset="1" stop-color="#93ecd0" stop-opacity="0"/></linearGradient>
<linearGradient id="pt" x2=".5" y2="1"><stop stop-color="#ffd3df"/><stop offset="1" stop-color="#e25a86"/></linearGradient>
<radialGradient id="glow"><stop stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
<filter id="gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
<clipPath id="f"><rect x="3" y="3" width="754" height="166" rx="12"/></clipPath>
</defs>
<g clip-path="url(#f)"><rect width="760" height="172" fill="#110c18"/>
<g>${anim('.25;1', '0;1', .6)}<rect width="760" height="172" fill="url(#sky)"/><circle cx="654" cy="60" r="104" fill="url(#glow)"/>
<g>${move(key === 'ok' ? '70 -30' : '0 26', .8)}${SKY[key](K, fx)}</g></g>
${S.back}${S.castle}<rect width="760" height="172" fill="url(#mid)"/><rect width="760" height="172" fill="url(#low)"/>${(FRONT[key] || (() => ''))(fx)}</g>
<rect x="3" y="3" width="754" height="166" rx="12" fill="none" stroke="url(#rim)" stroke-width="1.6"/>
${['', 'translate(760 0) scale(-1 1)', 'translate(0 172) scale(1 -1)', 'translate(760 172) scale(-1 -1)'].map(t => `<g${t ? ` transform="${t}"` : ''}>${CORNER}</g>`).join('')}
<g text-anchor="middle">${anim('0;0;1', '0;.4;1', 1)}
<g transform="translate(${n1(380 - sx)} ${sy}) scale(-1 1) translate(66 0) scale(-1 1)">${SCROLL}</g><g transform="translate(${n1(380 + sx)} ${sy}) translate(66 0) scale(-1 1)">${SCROLL}</g>
${title}</g>
<path d="M196 107H366M394 107H564" stroke="url(#line)" stroke-width="1.2" opacity=".8"/>${star(380, 107, 7, '#ffe6ae')}
<text x="${n1(x0)}" y="145" font-family="${SANS}" font-size="29" font-weight="500" fill="#fff4e8">${esc(act)}</text>
${p == null ? '' : `${star(n1(x0 + aw + 22), 135, 6, '#dba95f')}<text x="${n1(x0 + aw + 44)}" y="144" font-family="${SANS}" font-size="23" fill="#d9c8d0">${pText}<tspan font-weight="700" fill="#ffdc9a">${p}%</tspan></text>`}
</svg>`;
}

const readQuery = req => {
  const i = String(req.url || '').indexOf('?');
  return i < 0 ? (req.query || {}) : Object.fromEntries(new URLSearchParams(req.url.slice(i + 1)));
};

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
  res.status(200).send(render(readQuery(req)));
};
module.exports.render = render;
module.exports.kind = kind;
