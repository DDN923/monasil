// 모두가 나를 싫어한다 — 판정 SVG
// /api/judge?q=선택_또는_행동&r=굴림&p=확률&s=발동_특성&fx=0(움직임 끔)
//   결과는 서버가 정한다: 1~5 대성공, 96~100 대실패, 나머지는 굴림이 확률 이하면 성공
const KINDS = {
  crit:   { col:'#ffdf8e', hi:'#fffaea', bg:'#6f4a1c', text:'대성공', label:'CRITICAL SUCCESS' },
  ok:     { col:'#9fe0c6', hi:'#f0fff8', bg:'#1f4f45', text:'성공', label:'SUCCESS' },
  no:     { col:'#b7a8c4', hi:'#f3ecf8', bg:'#3b3045', text:'실패', label:'FAILURE' },
  fumble: { col:'#ff6f7a', hi:'#ffe6e6', bg:'#7a1c2c', text:'대실패', label:'CRITICAL FAILURE' },
  none:   { col:'#cdb79a', hi:'#fff6e8', bg:'#3c3028', text:'판정', label:'JUDGEMENT' },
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
const cw = ch => ch === ' ' ? 0.3 : ch.codePointAt(0) >= 0x2E80 ? 1 : /[A-Z0-9]/.test(ch) ? 0.62 : 0.52;
const tw = (s, size) => [...s].reduce((a, ch) => a + cw(ch) * size, 0);
const fit = (s, size, width) => {
  if (tw(s, size) <= width) return s;
  while (s && tw(s + '…', size) > width) s = [...s].slice(0, -1).join('');
  return s.trimEnd() + '…';
};
const num = (v, lo, hi) => {
  const m = clean(v).match(/\d+/);
  return m ? Math.min(hi, Math.max(lo, Number(m[0]))) : null;
};

function judge(r, p) {
  if (r == null) return 'none';
  if (r <= 5) return 'crit';
  if (r >= 96) return 'fumble';
  if (p == null) return 'none';
  return r <= p ? 'ok' : 'no';
}

function render(q0) {
  const r = num(q0.r, 1, 100), p = num(q0.p, 0, 100), fx = String(q0.fx) !== '0';
  const key = judge(r, p), K = KINDS[key], c = K.col;
  const big = key === 'crit' || key === 'fumble';
  const trait = fit(clean(q0.s).replace(/^없음$/, ''), 20, 170);
  const pick = fit(clean(q0.q) || '운명의 주사위', 27, 396);
  const T = 0.9; // 주사위가 멈추는 때(초)
  // 움직임을 지원하지 않는 화면에서는 멈춘 결과가 그대로 보인다
  const show = (from = 0, dur = 0.35) => fx ? `<animate attributeName="opacity" values="${from};${from};1" keyTimes="0;${(T / (T + dur)).toFixed(3)};1" dur="${(T + dur).toFixed(2)}s"/>` : '';
  const seed = (r || 50) * 7 + (p || 50);
  const rolls = fx ? [0, 1, 2, 3, 4, 5].map(i => {
    const a = (i / 6).toFixed(3), b = ((i + 1) / 6).toFixed(3);
    const kt = i === 0 ? `0;${b};1` : i === 5 ? `0;${a};1` : `0;${a};${b};1`;
    const vs = i === 0 ? '1;0;0' : i === 5 ? '0;1;1' : '0;1;0;0';
    return `<text y="11" opacity="0">${(seed * (i + 3) * 13) % 100 + 1}<animate attributeName="opacity" calcMode="discrete" values="${vs}" keyTimes="${kt}" dur="${T}s"/></text>`;
  }).join('') : '';
  const X0 = 164, X1 = 548, px = v => X0 + (X1 - X0) * v / 100;
  const spark = (x, y, s, d) => fx ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14Q1 -1 8 0Q1 1 0 14Q-1 1 -8 0Q-1 -1 0 -14" fill="${K.hi}" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="${T + d}s" repeatCount="indefinite"/></path></g>` : '';
  const bar = p == null ? '' : `
<path d="M${X0} 77H${X1}" stroke="#3a3040" stroke-width="7" stroke-linecap="round"/>
${p > 0 ? `<path d="M${X0} 77H${px(p).toFixed(1)}" stroke="#c9a56b" stroke-width="7" stroke-linecap="round" opacity=".78"/>` : ''}
<path d="M${px(p).toFixed(1)} 67v20" stroke="#f3dcae" stroke-width="2"/>
${r == null ? '' : `<g transform="translate(${px(r).toFixed(1)} 77)">${fx ? `<animateTransform attributeName="transform" type="translate" values="${X0} 77;${X1} 77;${px(Math.max(0, r - 12)).toFixed(1)} 77;${px(r).toFixed(1)} 77" keyTimes="0;.45;.8;1" dur="${T}s"/>` : ''}<path d="M0 -13L9 0L0 13L-9 0Z" fill="${K.hi}" stroke="#120d16" stroke-width="2.5"/></g>`}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="136" viewBox="0 0 760 136">
<title>${K.text}${r == null ? '' : ` · 굴림 ${r}`}${p == null ? '' : ` / 확률 ${p}%`}</title>
<defs>
<radialGradient id="bg" cx="100%" cy="50%" r="80%"><stop stop-color="${K.bg}"/><stop offset=".55" stop-color="#1a141d"/><stop offset="1" stop-color="#0e0c12"/></radialGradient>
<linearGradient id="edge"><stop stop-color="#886c50"/><stop offset=".6" stop-color="#6c5542"/><stop offset="1" stop-color="${c}"/></linearGradient>
<linearGradient id="d" x2=".7" y2="1"><stop stop-color="#5a3a63"/><stop offset=".5" stop-color="#2d1c36"/><stop offset="1" stop-color="#160d1c"/></linearGradient>
<linearGradient id="g" x2=".6" y2="1"><stop stop-color="#fff0c9"/><stop offset=".5" stop-color="#d3a45b"/><stop offset="1" stop-color="#7b5226"/></linearGradient>
<filter id="gl" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<rect x="3" y="3" width="754" height="130" rx="14" fill="#130f17" stroke="#6c5542" stroke-width="1.4"/>
<g>${show()}<rect x="3" y="3" width="754" height="130" rx="14" fill="url(#bg)" stroke="url(#edge)" stroke-width="1.4"/></g>
<path d="M11 33Q33 33 33 11H727Q727 33 749 33V103Q727 103 727 125H33Q33 103 11 103Z" fill="none" stroke="#b08a5a" opacity=".32"/>
${big ? `<g>${show()}<rect x="4" y="4" width="752" height="128" rx="13" fill="none" stroke="${c}" stroke-width="2.4"${fx ? '' : ' opacity=".8"'}>${fx ? `<animate attributeName="opacity" values=".9;.25;.9" dur="1.8s" repeatCount="indefinite"/>` : ''}</rect></g>` : ''}
<g transform="translate(84 68)">
<g stroke="url(#g)" stroke-width="1.8" stroke-linejoin="round" fill="url(#d)">${fx ? `<animateTransform attributeName="transform" type="rotate" values="-300;24;-6;0" keyTimes="0;.7;.88;1" dur="${T}s"/>` : ''}
<path d="M0 -50L43.3 -25V25L0 50L-43.3 25V-25Z"/>
<path d="M0 -50L30 18H-30ZM0 -50L43.3 -25L30 18L43.3 25M0 -50L-43.3 -25L-30 18L-43.3 25M30 18L0 50L-30 18" fill="none" opacity=".62" stroke-width="1.3"/></g>
<g font-family="Georgia,${SERIF}" font-size="${r === 100 ? 27 : 32}" font-weight="700" text-anchor="middle" fill="#fff4dc" stroke="#1a1020" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${rolls}<text y="11">${r == null ? '?' : r}${fx ? `<animate attributeName="opacity" calcMode="discrete" values="0;1" keyTimes="0;.999" dur="${T}s"/>` : ''}</text></g></g>
<text x="${X0}" y="46" font-family="${SERIF}" font-size="27" font-weight="700" fill="#fff4e6">${esc(pick)}</text>${bar}
<g font-family="${SANS}" font-size="20"><text x="${X0}" y="114" fill="#cbbdb8">${p == null ? '' : `확률 ${p}%`}</text>${trait ? `<text x="${X1}" y="114" text-anchor="end" fill="#f2cf86">✧ ${esc(trait)}</text>` : ''}</g>
<path d="M574 30V106" stroke="#b08a5a" opacity=".45"/>
<g text-anchor="middle">${show()}
${big ? `<text x="660" y="75" font-family="${SERIF}" font-size="42" font-weight="700" fill="${c}" filter="url(#gl)" opacity=".75">${K.text}</text>` : ''}
<text x="660" y="75" font-family="${SERIF}" font-size="${big ? 42 : 40}" font-weight="700" fill="${big ? K.hi : c}">${K.text}</text>
<text x="660" y="101" font-family="Georgia,serif" font-size="${big ? 11.5 : 13}" letter-spacing="${big ? 1.2 : 2.6}" fill="${c}" opacity=".85">${K.label}</text></g>
${key === 'crit' ? spark(594, 40, .9, 0) + spark(728, 46, .7, .5) + spark(716, 108, .8, .9) + spark(600, 104, .55, 1.2) : ''}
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
module.exports.judge = judge;
