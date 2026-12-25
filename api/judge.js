// 모두가 나를 싫어한다 — 판정 SVG
// /api/judge?q=행동&p=확률&v=결과&fx=0(움직임 끔)
//   v : 대성공 · 성공 · 실패 · 대실패 · 뜻밖(실패했지만 호감도가 오름)
const KINDS = {
  crit:   { col:'#ffdf8e', hi:'#fffaea', bg:'#6f4a1c', text:'대성공', label:'CRITICAL SUCCESS' },
  ok:     { col:'#9fe0c6', hi:'#f0fff8', bg:'#1f4f45', text:'성공', label:'SUCCESS' },
  no:     { col:'#b7a8c4', hi:'#f3ecf8', bg:'#3b3045', text:'실패', label:'FAILURE' },
  luck:   { col:'#ffabc6', hi:'#fff0f5', bg:'#6d2c4a', text:'실패', label:'뜻밖의 호감' },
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

function kind(v) {
  const s = clean(v).replace(/\s/g, '');
  if (/뜻밖/.test(s)) return 'luck';
  if (/대성공/.test(s)) return 'crit';
  if (/대실패/.test(s)) return 'fumble';
  if (/성공/.test(s)) return 'ok';
  if (/실패/.test(s)) return 'no';
  return 'none';
}

// 카드 그림. 가운데가 (0,0), 폭·높이 약 70
const pts = (R, r, n, rot = 0) => 'M' + Array.from({ length: n * 2 }, (_, i) => {
  const a = Math.PI * i / n - Math.PI / 2 + rot, k = i % 2 ? r : R;
  return `${(k * Math.cos(a)).toFixed(1)} ${(k * Math.sin(a)).toFixed(1)}`;
}).join('L') + 'Z';
const twinkle = (x, y, r, fill) => `<path transform="translate(${x} ${y})" d="${pts(r, r * .27, 4)}" fill="${fill}"/>`;
const CROWN = `<path d="M-27 15L-32 -13L-15 1L0 -24L15 1L32 -13L27 15Z" fill="url(#g)" stroke="#5a3712" stroke-width="1" stroke-linejoin="round"/><rect x="-28" y="17" width="56" height="8" rx="2" fill="url(#g)" stroke="#5a3712" stroke-width="1"/><g fill="#fff3cf" stroke="#8a5c2a" stroke-width=".8"><circle cx="-32" cy="-15" r="3.6"/><circle cy="-27" r="4.4"/><circle cx="32" cy="-15" r="3.6"/></g>`;
const CRACK = '3 -34L-5 -14L6 -3L-4 9L4 18L-1 30';
const ART = {
  crit: K => `<path d="${pts(43, 27, 16)}" fill="#d99b3c" opacity=".42"/><g transform="translate(0 2)">${CROWN}<path d="M0 -7L5 3L0 11L-5 3Z" fill="#fffdf2" stroke="#a8742c" stroke-width=".8"/><g fill="#9a2f52"><circle cx="-16" cy="21" r="2.2"/><circle cy="21" r="2.2"/><circle cx="16" cy="21" r="2.2"/></g></g>`,
  ok: K => `<path d="${pts(35, 7, 4)}" fill="url(#g)" stroke="#fff3cf" stroke-width=".8"/><path d="${pts(22, 7, 4, Math.PI / 4)}" fill="#bff1dc"/><circle r="5" fill="#fffef2"/>` + twinkle(-24, -26, 6, K.hi) + twinkle(25, -23, 5, K.hi) + twinkle(24, 26, 6, K.hi) + twinkle(-25, 24, 4.5, K.hi),
  no: K => `<circle r="30" fill="none" stroke="#8c7a9e" stroke-width=".9" stroke-dasharray="1.5 4"/><path d="M9 -25A26 26 0 1 0 9 25A20 20 0 1 1 9 -25Z" fill="url(#g)" opacity=".85"/><path d="M-32 14Q-21 6 -11 13T11 13T32 12M-27 22Q-16 15 -6 21T14 21T29 20" fill="none" stroke="#cbbcd8" stroke-width="1.7" stroke-linecap="round"/>` + twinkle(17, -8, 5, '#d9cbe6'),
  luck: () => `<path d="${pts(36, 28, 16)}" fill="none" stroke="#e7a45c" stroke-width="1" opacity=".8"/><path d="M0 25C-41 -4 -20 -31 0 -12C20 -31 41 -4 0 25Z" fill="url(#h)" stroke="#ffe0ea" stroke-width="1.2"/><path d="M-13 -13Q-19 -9 -16 -1" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>` + twinkle(26, -25, 7, '#ffe9c4') + twinkle(-27, 22, 5, '#ffe9c4'),
  fumble: K => `<path d="M${CRACK}" fill="none" stroke="${K.col}" stroke-width="12" opacity=".55" filter="url(#gl)"/><g clip-path="url(#cl)" transform="translate(-6 3) rotate(-11)">${CROWN}</g><g clip-path="url(#cr)" transform="translate(6 1) rotate(13)">${CROWN}</g><g fill="#d9a457"><path d="M-9 34l5 1-3 4zM5 32l4 3-5 2zM17 37l4-1-1 4z"/></g>`,
  none: () => `<path d="${pts(33, 9, 6)}" fill="url(#g)"/><circle r="6" fill="#241733"/>`,
};
const CW = 96, CH = 138; // 카드 크기
const cardBase = fill => `<rect x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" rx="9" fill="${fill}" stroke="url(#g)" stroke-width="2.4"/><rect x="${-CW / 2 + 6}" y="${-CH / 2 + 6}" width="${CW - 12}" height="${CH - 12}" rx="5" fill="none" stroke="#d9aa60" stroke-width=".9" opacity=".7"/>`;
const corner = c => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => `<path transform="scale(${x} ${y})" d="M-42 -45Q-24 -45 -24 -63" fill="none" stroke="${c}" stroke-width=".9" opacity=".7"/><circle cx="${-35 * x}" cy="${-56 * y}" r="2" fill="${c}"/>`).join('');
const BACK = cardBase('#23142f') + corner('#d9aa60') + `<path d="${pts(34, 9, 6)}" fill="url(#g)"/><path d="${pts(20, 7, 6, Math.PI / 6)}" fill="#a98bc0"/><circle r="6" fill="#23142f" stroke="#fff0c9" stroke-width="1.2"/>`;

function render(q0) {
  const m = clean(q0.p).match(/\d+/), p = m ? Math.min(100, Number(m[0])) : null;
  const fx = String(q0.fx) !== '0', key = kind(q0.v), K = KINDS[key], c = K.col;
  const big = key === 'crit' || key === 'fumble', luck = key === 'luck';
  const act = fit(clean(q0.q) || '당신의 선택', 27, 374);
  // 뒷면(0~.4초) → 뒤집힘(~.9초) → 결과. 움직임을 지원하지 않으면 앞면과 결과가 그대로 보인다
  const T = 0.9;
  const show = fx ? `<animate attributeName="opacity" values="0;0;1" keyTimes="0;.7;1" dur="1.2s"/>` : '';
  const flip = v => fx ? `<animateTransform attributeName="transform" type="scale" ${v} dur="${T}s"/>` : '';
  const spark = (x, y, s, d) => fx ? `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14Q1 -1 8 0Q1 1 0 14Q-1 1 -8 0Q-1 -1 0 -14" fill="${K.hi}" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.6s" begin="${T + d}s" repeatCount="indefinite"/></path></g>` : '';
  const X = 184;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="172" viewBox="0 0 760 172">
<title>${K.text}${luck ? ' · 뜻밖의 호감' : ''}${p == null ? '' : ` / 확률 ${p}%`}</title>
<defs>
<radialGradient id="bg" cx="100%" cy="50%" r="80%"><stop stop-color="${K.bg}"/><stop offset=".55" stop-color="#1a141d"/><stop offset="1" stop-color="#0e0c12"/></radialGradient>
<linearGradient id="edge"><stop stop-color="#886c50"/><stop offset=".6" stop-color="#6c5542"/><stop offset="1" stop-color="${c}"/></linearGradient>
<linearGradient id="cb" x2=".4" y2="1"><stop stop-color="${K.bg}"/><stop offset=".75" stop-color="#17111f"/></linearGradient>
<linearGradient id="g" x2=".6" y2="1"><stop stop-color="#fff0c9"/><stop offset=".5" stop-color="#d9aa60"/><stop offset="1" stop-color="#8a5c2a"/></linearGradient>
<linearGradient id="h" x2=".5" y2="1"><stop stop-color="#ffd2e0"/><stop offset=".5" stop-color="#ee7ea4"/><stop offset="1" stop-color="#8f2e55"/></linearGradient>
<filter id="gl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
<clipPath id="cl"><path d="M-60 -50H3L${CRACK}V50H-60Z"/></clipPath><clipPath id="cr"><path d="M60 -50H3L${CRACK}V50H60Z"/></clipPath>
</defs>
<rect x="3" y="3" width="754" height="166" rx="14" fill="#130f17" stroke="#6c5542" stroke-width="1.4"/>
<g>${show}<rect x="3" y="3" width="754" height="166" rx="14" fill="url(#bg)" stroke="url(#edge)" stroke-width="1.4"/></g>
<path d="M11 33Q33 33 33 11H727Q727 33 749 33V139Q727 139 727 161H33Q33 139 11 139Z" fill="none" stroke="#b08a5a" opacity=".32"/>
${big ? `<g>${show}<rect x="4" y="4" width="752" height="164" rx="13" fill="none" stroke="${c}" stroke-width="2.4" opacity=".8">${fx ? '<animate attributeName="opacity" values=".9;.25;.9" dur="1.8s" repeatCount="indefinite"/>' : ''}</rect></g>` : ''}
<g transform="translate(100 86) rotate(${key === 'fumble' ? 6 : -4})">
<g>${show}<rect x="${-CW / 2}" y="${-CH / 2}" width="${CW}" height="${CH}" rx="9" fill="${c}" opacity="${key === 'no' || key === 'none' ? .2 : .45}" filter="url(#gl)">${fx && key !== 'no' && key !== 'none' ? '<animate attributeName="opacity" values=".28;.6;.28" dur="2.4s" repeatCount="indefinite"/>' : ''}</rect></g>
<g>${flip('values="0 1;0 1;1 1" keyTimes="0;.7;1"')}${cardBase('url(#cb)')}${corner(c)}${ART[key](K)}</g>
${fx ? `<g opacity="0"><animate attributeName="opacity" values="1;0" keyTimes="0;.7" calcMode="discrete" dur="${T}s"/><g>${flip('values="1 1;1 1;0 1;0 1" keyTimes="0;.42;.7;1"')}${BACK}</g></g>` : ''}</g>
<text x="${X}" y="${p == null ? 96 : 73}" font-family="${SERIF}" font-size="27" font-weight="700" fill="#fff4e6">${esc(act)}</text>
${p == null ? '' : `<path d="M${X} 95H558" stroke="#b98d4f" opacity=".55"/><text x="${X}" y="129" font-family="${SANS}" font-size="21" fill="#d6c8c0">성공 확률 ${p}%</text>`}
<g text-anchor="middle">${show}
${big ? `<text x="654" y="95" font-family="${SERIF}" font-size="46" font-weight="700" fill="${c}" filter="url(#gl)" opacity=".75">${K.text}</text>` : ''}
<text x="654" y="${luck ? 87 : 95}" font-family="${SERIF}" font-size="${luck ? 40 : 46}" font-weight="700" fill="${big ? K.hi : luck ? '#e2d5e6' : c}">${K.text}</text>
${luck ? `<text x="654" y="122" font-family="${SANS}" font-size="21" font-weight="700" fill="${c}">♥ ${K.label}</text>` : `<text x="654" y="122" font-family="Georgia,serif" font-size="${big ? 12 : 13.5}" letter-spacing="${big ? 1.2 : 2.6}" fill="${c}" opacity=".85">${K.label}</text>`}</g>
${key === 'crit' ? spark(580, 48, .9, 0) + spark(724, 50, .7, .5) + spark(722, 134, .7, .9) + spark(584, 136, .55, 1.2) : ''}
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
