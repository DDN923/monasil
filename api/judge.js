// 모두가 나를 싫어한다 — 판정 SVG
// /api/judge?q=행동&p=확률&v=결과&fx=0(움직임 끔)
//   v : 대성공 · 성공 · 실패 · 대실패 · 뜻밖(실패했지만 호감도가 오름)
const KINDS = {
  crit:   { col:'#ffdf8e', hi:'#fffaea', bg:'#6f4a1c', gem:['#fff6d2','#ffd978','#c98a2e','#6d4212'], text:'대성공', label:'CRITICAL SUCCESS' },
  ok:     { col:'#9fe0c6', hi:'#f0fff8', bg:'#1f4f45', gem:['#dcfff1','#7fd6b6','#2f8a72','#123f37'], text:'성공', label:'SUCCESS' },
  no:     { col:'#b7a8c4', hi:'#f3ecf8', bg:'#3b3045', gem:['#b9adc4','#75687f','#473c52','#231c2a'], text:'실패', label:'FAILURE' },
  luck:   { col:'#ffabc6', hi:'#fff0f5', bg:'#6d2c4a', gem:['#ffe3ec','#f58fb0','#a93c67','#4b1630'], text:'실패', label:'뜻밖의 호감' },
  fumble: { col:'#ff6f7a', hi:'#ffe6e6', bg:'#7a1c2c', gem:['#ffb9b9','#e04a59','#8a1c2e','#3d0a16'], text:'대실패', label:'CRITICAL FAILURE' },
  none:   { col:'#cdb79a', hi:'#fff6e8', bg:'#3c3028', gem:['#e8d9bd','#a58f6c','#64523a','#2c2318'], text:'판정', label:'JUDGEMENT' },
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

function kind(v) {
  const s = clean(v).replace(/\s/g, '');
  if (/뜻밖/.test(s)) return 'luck';
  if (/대성공/.test(s)) return 'crit';
  if (/대실패/.test(s)) return 'fumble';
  if (/성공/.test(s)) return 'ok';
  if (/실패/.test(s)) return 'no';
  return 'none';
}

// 육각 보석: 바깥 테두리와 안쪽 면 사이 6면 + 가운데 면
const pt = (r, i) => { const a = Math.PI / 3 * i - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)].map(n => n.toFixed(1)).join(' '); };
function gem(K, key) {
  const shade = [0, 1, 2, 3, 2, 1];
  const faces = shade.map((s, i) => `<path d="M${pt(46, i)}L${pt(46, i + 1)}L${pt(25, i + 1)}L${pt(25, i)}Z" fill="${K.gem[s]}"/>`).join('');
  const body = `<g stroke="#1a1118" stroke-opacity=".45" stroke-width="1">${faces}<path d="M${[0,1,2,3,4,5].map(i => pt(25, i)).join('L')}Z" fill="url(#t)"/></g>`
    + `<path d="M${pt(25, 0)}L${pt(25, 5)}L-6 6Z" fill="#fff" opacity=".28"/>`
    + `<path d="M${[0,1,2,3,4,5].map(i => pt(46, i)).join('L')}Z" fill="none" stroke="url(#g)" stroke-width="2.4" stroke-linejoin="round"/>`;
  if (key === 'fumble') { // 금이 가서 둘로 갈라진 보석
    const crack = '4 -44L-5 -28L9 -10L-9 8L7 26L-3 44';
    return `<path d="M${crack}" fill="none" stroke="${K.col}" stroke-width="7" filter="url(#gl)"/><path d="M${crack}" fill="none" stroke="#1d0a10" stroke-width="7"/>
<g clip-path="url(#cl)" transform="translate(-4 1) rotate(-4)">${body}</g><g clip-path="url(#cr)" transform="translate(4 -1) rotate(4)">${body}</g>`;
  }
  if (key === 'luck') return body + `<path d="M0 17C-27 -2 -13 -20 0 -8C13 -20 27 -2 0 17Z" fill="#fff3f7" stroke="#a93c67" stroke-width="1.4"/>`;
  if (key === 'crit') return `<g fill="url(#g)">${[0,1,2,3,4,5].map(i => `<path d="M0 -61L5 -44H-5Z" transform="rotate(${i * 60 + 30})"/>`).join('')}</g>` + body
    + `<path d="M0 -20Q3 -3 20 0Q3 3 0 20Q-3 3 -20 0Q-3 -3 0 -20Z" fill="#fffdf2"/>`;
  return body;
}

function render(q0) {
  const m = clean(q0.p).match(/\d+/), p = m ? Math.min(100, Number(m[0])) : null;
  const fx = String(q0.fx) !== '0', key = kind(q0.v), K = KINDS[key], c = K.col;
  const big = key === 'crit' || key === 'fumble';
  const act = fit(clean(q0.q) || '당신의 선택', 28, 396);
  const T = 0.6; // 막대가 차오르는 시간(초). 움직임을 지원하지 않으면 끝난 모습이 그대로 보인다
  const show = fx ? `<animate attributeName="opacity" values="0;0;1" keyTimes="0;.6;1" dur="${(T / .6).toFixed(2)}s"/>` : '';
  const X0 = 164, X1 = 548, px = p == null ? X0 : X0 + (X1 - X0) * p / 100;
  const spark = (x, y, s, d) => fx ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14Q1 -1 8 0Q1 1 0 14Q-1 1 -8 0Q-1 -1 0 -14" fill="${K.hi}" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="${T + d}s" repeatCount="indefinite"/></path></g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="136" viewBox="0 0 760 136">
<title>${K.text}${key === 'luck' ? ' · 뜻밖의 호감' : ''}${p == null ? '' : ` / 확률 ${p}%`}</title>
<defs>
<radialGradient id="bg" cx="100%" cy="50%" r="80%"><stop stop-color="${K.bg}"/><stop offset=".55" stop-color="#1a141d"/><stop offset="1" stop-color="#0e0c12"/></radialGradient>
<linearGradient id="edge"><stop stop-color="#886c50"/><stop offset=".6" stop-color="#6c5542"/><stop offset="1" stop-color="${c}"/></linearGradient>
<linearGradient id="t" x2=".7" y2="1"><stop stop-color="${K.gem[0]}"/><stop offset=".55" stop-color="${K.gem[1]}"/><stop offset="1" stop-color="${K.gem[2]}"/></linearGradient>
<linearGradient id="g" x2=".6" y2="1"><stop stop-color="#fff0c9"/><stop offset=".5" stop-color="#d3a45b"/><stop offset="1" stop-color="#7b5226"/></linearGradient>
<filter id="gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
<clipPath id="cl"><path d="M-70 -60H6L-5 -28L9 -10L-9 8L7 26L-6 60H-70Z"/></clipPath><clipPath id="cr"><path d="M70 -60H6L-5 -28L9 -10L-9 8L7 26L-6 60H70Z"/></clipPath>
</defs>
<rect x="3" y="3" width="754" height="130" rx="14" fill="#130f17" stroke="#6c5542" stroke-width="1.4"/>
<g>${show}<rect x="3" y="3" width="754" height="130" rx="14" fill="url(#bg)" stroke="url(#edge)" stroke-width="1.4"/></g>
<path d="M11 33Q33 33 33 11H727Q727 33 749 33V103Q727 103 727 125H33Q33 103 11 103Z" fill="none" stroke="#b08a5a" opacity=".32"/>
${big ? `<g>${show}<rect x="4" y="4" width="752" height="128" rx="13" fill="none" stroke="${c}" stroke-width="2.4" opacity=".8">${fx ? '<animate attributeName="opacity" values=".9;.25;.9" dur="1.8s" repeatCount="indefinite"/>' : ''}</rect></g>` : ''}
<g transform="translate(86 68)">${key === 'no' || key === 'none' ? '' : `<circle r="34" fill="${c}" opacity=".38" filter="url(#gl)">${fx ? '<animate attributeName="opacity" values=".22;.55;.22" dur="2.4s" repeatCount="indefinite"/>' : ''}</circle>`}<g>${show}${gem(K, key)}</g></g>
<text x="${X0}" y="47" font-family="${SERIF}" font-size="28" font-weight="700" fill="#fff4e6">${esc(act)}</text>
${p == null ? '' : `<path d="M${X0} 78H${X1}" stroke="#3a3040" stroke-width="7" stroke-linecap="round"/>
${p > 0 ? `<path d="M${X0} 78H${px.toFixed(1)}" stroke="#d2ad70" stroke-width="7" stroke-linecap="round">${fx ? `<animate attributeName="d" values="M${X0} 78H${X0};M${X0} 78H${px.toFixed(1)}" dur="${T}s" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .3 1"/>` : ''}</path>` : ''}
<text x="${X0}" y="114" font-family="${SANS}" font-size="21" fill="#d6c8c0">성공 확률 ${p}%</text>`}
<path d="M574 30V106" stroke="#b08a5a" opacity=".45"/>
<g text-anchor="middle">${show}
${big ? `<text x="660" y="75" font-family="${SERIF}" font-size="42" font-weight="700" fill="${c}" filter="url(#gl)" opacity=".75">${K.text}</text>` : ''}
<text x="660" y="${key === 'luck' ? 69 : 75}" font-family="${SERIF}" font-size="${big ? 42 : key === 'luck' ? 36 : 40}" font-weight="700" fill="${big ? K.hi : key === 'luck' ? '#d9cbdd' : c}">${K.text}</text>
${key === 'luck' ? `<text x="660" y="101" font-family="${SANS}" font-size="21" font-weight="700" fill="${c}">♥ ${K.label}</text>` : `<text x="660" y="101" font-family="Georgia,serif" font-size="${big ? 11.5 : 13}" letter-spacing="${big ? 1.2 : 2.6}" fill="${c}" opacity=".85">${K.label}</text>`}</g>
${key === 'crit' ? spark(594, 40, .9, 0) + spark(728, 42, .7, .5) + spark(722, 112, .7, .9) + spark(598, 110, .55, 1.2) : ''}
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
