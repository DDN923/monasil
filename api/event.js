// 모두가 나를 싫어한다 — 이벤트 배너 SVG (유진 디자인 기반)
// /api/event?k=종류&n=이름&a=이전단계&b=다음단계&m=한줄
//   k 를 빼면 서버가 고른다: n=루트 → route, n=특성 → trait, 나머지는 a·b 단계를 견줘 up·down·love·bond
//   k : bond(영원의 짝) · love(사랑) · up(단계 상승) · down(단계 하락) · route(히든 루트) · trait(특성 획득)
//   n : 인물 이름 (route·trait은 생략)
//   a / b : 이전 단계 / 다음 단계. route·trait은 b에 루트명·특성명
//   m : 한 줄 대사·묘사 (띄어쓰기는 _)
const KINDS = {
  bond:  { col:'#ffedbc', bg:'#806338', label:'ETERNAL BOND', glyph:`<g stroke-width="2.65" stroke="url(#j)"><circle cx="-11" cy="5" r="18"/><circle cx="11" cy="5" r="18"/></g><path fill="url(#j)" d="M-12 -24L-6 -31H6L12 -24L0 -11Z"/><path d="M-12 -24H12M-5 -24L0 -11L5 -24"/>` },
  love:  { col:'#ffa2c4', bg:'#8b2e57', label:'LOVE BLOOMS', glyph:`<path fill="url(#j)" d="M0 28C-58 -12 -18 -41 0 -15C18 -41 58 -12 0 28Z"/><path d="M-29 -2Q-12 -7 0 24Q11 -6 29 -2M-15 -12Q0 -25 14 -10Q0 3 -10 -8Q0 -16 5 -9M-24 13Q-24 26 -6 29Q-14 15 -24 13M24 13Q24 26 6 29Q14 15 24 13"/>` },
  up:    { col:'#ffd893', bg:'#744524', label:'RELATIONSHIP UP', glyph:`<path fill="url(#j)" d="M0 -33L20 -3L0 25L-20 -3Z"/><path d="M-20 -3H20M0 -33L-9 -3L0 25L9 -3Z M-25 15L0 34L25 15"/>` },
  down:  { col:'#ff777d', bg:'#872234', label:'RELATIONSHIP DOWN', glyph:`<path fill="url(#j)" d="M-3 -13C-17 -40 -48 -13 -8 18L-14 3L-4 -4L-10 -11ZM4 -9C21 -36 48 -10 1 26L-6 5L5 -3L-2 -8Z"/><path d="M-17 20L0 34L17 20"/>` },
  route: { col:'#91ccff', bg:'#194c84', label:'HIDDEN ROUTE', title:'히든 루트 개방', glyph:`<g transform="rotate(38)"><circle cy="-15" r="15"/><circle cy="-15" r="9" fill="url(#j)"/><path d="M-2 0V33H3V28H14V22H8V18H14V13H3V0ZM-8 4H8"/></g>` },
  trait: { col:'#d4a7ff', bg:'#552a89', label:'TRAIT UNLOCKED', title:'특성 획득', glyph:`<path d="M-33 0Q0 -34 33 0Q0 34 -33 0ZM-19 -17L0 -32L19 -17M-19 17L0 32L19 17"/><circle r="13" fill="url(#j)"/><path fill="#261336" d="M0 -11L5 0L0 11L-5 0Z"/>` },
};
const SANS = 'Noto Sans CJK KR,Malgun Gothic,sans-serif';
const SERIF = 'Noto Serif CJK KR,Batang,serif';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const clean = (v, max) => {
  if (v == null) return '';
  let s = Array.isArray(v) ? v[0] : String(v);
  try { s = decodeURIComponent(s); } catch (e) {}
  s = s.replace(/_/g,' ').replace(/\s+/g,' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
};
const cw = ch => ch === ' ' ? 0.3 : ch.codePointAt(0) >= 0x2E80 ? 1 : /[A-Z0-9]/.test(ch) ? 0.62 : 0.52;
const tw = (s, size) => [...s].reduce((a, ch) => a + cw(ch) * size, 0);

const ORDER = ['혐오', '경계', '무관심', '보통', '인정', '신뢰', '호감', '애정', '사랑', '영원의짝'];
const rank = v => ORDER.indexOf(clean(v, 20).replace('복종', '영원의짝').replace(/[^가-힣]/g, ''));
function guess(q) {
  const n = clean(q.n, 20);
  if (n === '루트') return 'route';
  if (n === '특성') return 'trait';
  const a = rank(q.a), b = rank(q.b);
  if (a >= 0 && b >= 0 && b < a) return 'down';
  return b === 9 ? 'bond' : b === 8 ? 'love' : 'up';
}

function render(q0) {
  const key = String(q0.k || guess(q0)).toLowerCase();
  const K = KINDS[key] || KINDS.up, c = K.col;
  const fixed = !!K.title; // route·trait: 제목 | 이름
  const a = clean(q0.a, 6).replace('복종', '영원의 짝');
  const b = clean(q0.b, fixed ? 12 : 6).replace('복종', '영원의 짝') || (key === 'bond' ? '영원의 짝' : key === 'love' ? '사랑' : '');
  const name = fixed ? K.title : clean(q0.n, 6) || '???';
  let msg = clean(q0.m, 60);
  while (msg && tw(msg, 25) > 560) msg = msg.slice(0, -2) + '…';
  const big = [];
  let x = 169;
  big.push(`<text x="${x}" y="93" fill="#fff4e6">${esc(name)}</text>`);
  x += tw(name, 32) + 11;
  big.push(`<path stroke="${c}" opacity=".5" d="M${x.toFixed(0)} 67v29"/>`);
  x += 21;
  if (!fixed && a) {
    big.push(`<text x="${x.toFixed(0)}" y="93" fill="#e0d7d9">${esc(a)}</text>`);
    x += tw(a, 32) + 10;
    big.push(`<g><animateTransform attributeName="transform" type="translate" values="-9 0;3 0;0 0" dur=".85s"/><path stroke="${c}" stroke-width="2" fill="none" d="M${x.toFixed(0)} 81h47l-12 -9m12 9l-12 9"/></g>`);
    x += 67;
  }
  big.push(`<text x="${x.toFixed(0)}" y="93" fill="${c}">${esc(b)}</text>`);
  const spark = (tx, ty, s) => `<g transform="translate(${tx} ${ty}) scale(${s})"><use xlink:href="#spark"><animate attributeName="opacity" values="1;.22;1" dur="1.4s" begin="0.4s" repeatCount="indefinite"/></use></g>`;
  return `<svg xmlns:xlink="http://www.w3.org/1999/xlink" xmlns="http://www.w3.org/2000/svg" width="760" height="164" viewBox="0 0 760 164" color="${c}">
<title>${K.label} · ${esc(name)} ${esc(a)} ${esc(b)}</title>
<defs>
<radialGradient id="bg" cx="12%" cy="50%" r="95%"><stop stop-color="${K.bg}"/><stop offset=".49" stop-color="#1b141e"/><stop offset="1" stop-color="#0e0c12"/></radialGradient>
<linearGradient id="j" x2=".6" y2="1"><stop stop-color="#fff9e9"/><stop offset=".42" stop-color="${c}"/><stop offset="1" stop-color="${K.bg}"/></linearGradient>
<linearGradient id="edge"><stop stop-color="${c}"/><stop offset=".45" stop-color="#886c50"/><stop offset="1" stop-color="${c}"/></linearGradient>
<filter id="gl" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="gs" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="sw" x1="0" x2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="swc"><rect x="3" y="3" width="754" height="158" rx="15"/></clipPath>
<path id="spark" d="M0 -14Q1 -1 8 0Q1 1 0 14Q-1 1 -8 0Q-1 -1 0 -14" fill="currentColor"/>
</defs>
<g><animate attributeName="opacity" values=".25;1" dur=".46s" fill="freeze"/>
<rect x="3" y="3" width="754" height="158" rx="15" fill="url(#bg)" stroke="url(#edge)" stroke-width="1.25" stroke-opacity=".82"/>
<g clip-path="url(#swc)"><g><animateTransform attributeName="transform" type="translate" values="-140 0;900 0;900 0" keyTimes="0;.55;1" dur="3.2s" repeatCount="indefinite"/><path d="M0 0h70l-40 164h-70z" fill="url(#sw)" opacity=".7"/><path d="M62 0h14l-40 164h-14z" fill="${c}" opacity=".35"/></g></g>
<g fill="none" stroke="${c}" opacity="0"><animate attributeName="opacity" values="0;1;.25;1;0;0" keyTimes="0;.15;.3;.45;.65;1" dur="2.4s" repeatCount="indefinite"/><rect x="4" y="4" width="752" height="156" rx="14" stroke-width="4" filter="url(#gl)"/><rect x="4" y="4" width="752" height="156" rx="14" stroke-width="1.4"/></g><g transform="translate(8 8)"><use xlink:href="#spark" color="${c}" filter="url(#gs)" opacity="0" transform="scale(.3)"><animate attributeName="opacity" values="0;1;0" dur="1.1s" begin="0s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;1;.3" dur="1.1s" begin="0s" repeatCount="indefinite"/></use></g><g transform="translate(752 156)"><use xlink:href="#spark" color="${c}" filter="url(#gs)" opacity="0" transform="scale(.3)"><animate attributeName="opacity" values="0;1;0" dur="1.1s" begin="0.3s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;1;.3" dur="1.1s" begin="0.3s" repeatCount="indefinite"/></use></g><g transform="translate(752 8)"><use xlink:href="#spark" color="${c}" filter="url(#gs)" opacity="0" transform="scale(.3)"><animate attributeName="opacity" values="0;1;0" dur="1.1s" begin="0.55s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;0.8;.3" dur="1.1s" begin="0.55s" repeatCount="indefinite"/></use></g><g transform="translate(8 156)"><use xlink:href="#spark" color="${c}" filter="url(#gs)" opacity="0" transform="scale(.3)"><animate attributeName="opacity" values="0;1;0" dur="1.1s" begin="0.8s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;0.8;.3" dur="1.1s" begin="0.8s" repeatCount="indefinite"/></use></g><g transform="translate(260 6)"><use xlink:href="#spark" color="${c}" filter="url(#gs)" opacity="0" transform="scale(.3)"><animate attributeName="opacity" values="0;1;0" dur="1.1s" begin="0.4s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;0.6;.3" dur="1.1s" begin="0.4s" repeatCount="indefinite"/></use></g><g transform="translate(520 158)"><use xlink:href="#spark" color="${c}" filter="url(#gs)" opacity="0" transform="scale(.3)"><animate attributeName="opacity" values="0;1;0" dur="1.1s" begin="0.95s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;0.6;.3" dur="1.1s" begin="0.95s" repeatCount="indefinite"/></use></g>
<g fill="none" stroke="currentColor" opacity=".38"><path d="M11 39Q39 39 39 11H721Q721 39 749 39V125Q721 125 721 153H39Q39 125 11 125Z"/><path d="M727 43Q706 82 727 121M727 56Q718 82 727 108"/></g>
<g transform="translate(85 82)" fill="none" stroke="currentColor"><circle r="49" stroke-dasharray="57 20" opacity=".43" transform="rotate(12)"/><circle r="44"/><path d="M0 -63Q12 -13 64 0Q12 13 0 63Q-12 13 -64 0Q-12 -13 0 -63Z" opacity=".43"/><circle r="39" fill="#110b17" fill-opacity=".68" stroke-opacity=".5"/><g stroke-width="1.45" stroke-linejoin="round">${K.glyph}</g></g>${spark(85, 28, .74)}${spark(85, 136, .74)}${spark(724, 82, .77)}
<text x="170" y="44" font-family="Georgia,serif" font-size="18" letter-spacing="2.4" fill="${c}">${K.label}</text>
<g font-family="${SERIF}" font-weight="700" font-size="32">${big.join('')}</g>
${msg ? `<text x="170" y="132" fill="#e4d9d6" font-size="25" font-family="${SANS}">${esc(msg)}</text>` : ''}</g></svg>`;
}

// 주소의 '+'는 공백으로 읽히거나 중간에 공백으로 바뀌어 온다. 띄어쓰기는 _로 쓰므로
// '_ 10%'처럼 _ 뒤(또는 맨 앞)에 온 공백+숫자는 원래 '+'였던 것으로 되돌린다.
const readQuery = req => {
  const i = String(req.url || '').indexOf('?');
  const q = i < 0 ? (req.query || {}) : Object.fromEntries(new URLSearchParams(req.url.slice(i + 1).replace(/\+/g, '%2B')));
  return Object.fromEntries(Object.entries(q).map(([k, v]) => [k, String(v).replace(/(^|_) (?=\d)/g, '$1+')]));
};

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
  res.status(200).send(render(readQuery(req)));
};
module.exports.render = render;
