// 모두가 나를 싫어한다 — 호감도 현황 SVG (유진 디자인 affinity-v3 기반)
// /api/affinity?c=로건.혐오.12.-3,에단.경계.40.2&t=h
//   c : 인물을 , 로 잇는다. 한 명은 이름.단계.수치.변화량 (변화량 생략 가능). 최대 12명.
//       단계는 이름(혐오~영원의짝) 또는 번호(1~10). 서버가 단계·수치 높은 순으로 정렬한다.
//   t : h 면 !하드 (HARD 표식, 붉은 바탕)
const STAGES = [
  ['혐오', '#B4606F'], ['경계', '#ED9A67'], ['무관심', '#AAA6BA'], ['보통', '#D5D6E1'], ['인정', '#79D2BF'],
  ['신뢰', '#88BAFA'], ['호감', '#F3B8CA'], ['애정', '#FF82B5'], ['사랑', '#FF5574'], ['영원의 짝', '#FFDB88'],
];
const COLD = 2; // 혐오·경계(0,1)는 적대 단계: 바를 점선으로, 아이콘 속을 비운다
const W = 760, ROW = 75, TOP = 254, MAX = 12;
const SANS = 'Noto Sans CJK KR,Apple SD Gothic Neo,Malgun Gothic,sans-serif';
const SERIF = 'Noto Serif CJK KR,Batang,serif';

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const raw = v => {
  if (v == null) return '';
  let s = Array.isArray(v) ? v[0] : String(v);
  try { s = decodeURIComponent(s); } catch (e) {}
  return s;
};
const tidy = (s, max) => {
  s = s.replace(/_/g,' ').replace(/\s+/g,' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
};
const num = v => parseInt(String(v || '').replace(/[−–]/g, '-'), 10);
const stageOf = tok => {
  const t = String(tok || '').replace(/[^\p{L}\p{N}]/gu, '');
  if (/^\d+$/.test(t)) return Math.min(10, Math.max(1, +t)) - 1;
  if (t === '복종' || t === '영원' || t === '짝') return 9;
  const i = STAGES.findIndex(([n]) => n.replace(/\s/g,'') === t);
  return i < 0 ? 2 : i;
};
function parse(c) {
  return raw(c).split(/[,，]/).map(s => s.trim()).filter(Boolean).slice(0, MAX).map((s, i) => {
    const [n, st, v, d] = s.split('.');
    const dn = num(d);
    return { i, name: tidy(n || '???', 6), st: stageOf(st),
      val: Math.max(-100, Math.min(100, num(v) || 0)), delta: Number.isFinite(dn) ? dn : 0 };
  }).sort((a, b) => b.st - a.st || b.val - a.val || a.i - b.i);
}

const icon = (st, col) => st === 9
  ? `<g stroke="${col}" stroke-width="2.4" fill="none"><circle cx="221" cy="39" r="10"/><circle cx="233" cy="39" r="10"/><path d="M224 25L227 21L230 25L227 29Z" fill="${col}"/></g>`
  : `<g transform="translate(227 38) scale(.76)" fill="${col}"><path d="M0 -15L10 0L0 15L-10 0Z" fill="none" stroke="${col}"/>${st < COLD ? '' : '<path d="M0 -9L6 0L0 9L-6 0Z"/>'}</g>`;

function row(p, k) {
  const [stName, col] = STAGES[p.st];
  const bond = p.st === 9, cold = p.st < COLD;
  const out = [];
  out.push(`<rect x="42" width="676" height="${ROW}" fill="${bond ? '#ffca60' : '#ffffff'}" opacity="${bond ? .07 : (k % 2 ? .013 : 0)}"/>`);
  out.push(`<path d="M53 ${ROW}H707" stroke="#987755" opacity=".32"/>`);
  out.push(`<text x="58" y="47" fill="#fff2e2" font-size="28" font-family="${SERIF}" font-weight="700">${esc(p.name)}</text>`);
  out.push(icon(p.st, col));
  out.push(`<text x="251" y="46" fill="${col}" font-size="26" font-family="${SERIF}" font-weight="700">${stName}</text>`);
  out.push(`<rect x="393" y="34" width="142" height="7" rx="3.5" fill="#413743"/>`);
  if (bond) {
    // 영원의 짝: 금빛으로 가득 찬 바 + 한 번 지나가는 빛
    out.push(`<rect x="393" y="34" width="142" height="7" rx="3.5" fill="url(#gold)"/>`);
    out.push(`<rect x="393" y="34" width="30" height="7" rx="3.5" fill="#fff6dc" opacity="0"><animate attributeName="x" values="393;505" dur="1.6s" begin=".6s"/><animate attributeName="opacity" values="0;.8;0" dur="1.6s" begin=".6s"/></rect>`);
  } else if (p.val > 0) {
    const w = 142 * p.val / 100;
    if (cold) out.push(`<path d="M396.5 37.5H${Math.max(396.5, 393 + w - 3.5).toFixed(1)}" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 10" opacity=".9"/>`);
    else out.push(`<rect x="393" y="34" width="${w.toFixed(1)}" height="7" rx="3.5" fill="${col}"><animate attributeName="width" from="0" to="${w.toFixed(1)}" dur="0.95s" fill="freeze"/></rect>`);
  }
  if (bond) out.push(`<text x="596" y="49" fill="#ffdb88" text-anchor="end" font-size="32" font-family="${SERIF}" font-weight="700">∞</text>`);
  else out.push(`<text x="596" y="47" fill="${p.val < 0 ? '#fc7c87' : '#f7ede4'}" text-anchor="end" font-size="26" font-family="${SANS}">${p.val < 0 ? '−' + (-p.val) : p.val}</text>`);
  const d = p.delta;
  out.push(`<text x="666" y="46" fill="${d > 0 ? '#88ddbb' : d < 0 ? '#fc7c87' : '#827887'}" text-anchor="middle" font-size="26" font-family="${SANS}">${d > 0 ? '+' + d : d < 0 ? '−' + (-d) : '—'}</text>`);
  return `<g transform="translate(0 ${TOP + k * ROW})">${out.join('')}</g>`;
}

const ORN = `<g transform="translate(380 65)" fill="none" stroke="#e1bf85"><path d="M36 0H188M36 0Q66 -12 100 0Q66 12 36 0Z" opacity=".76"/><use xlink:href="#star" transform="translate(138 0) scale(.65)" fill="#e1bf85"/></g><g transform="translate(380 65) scale(-1 1)" fill="none" stroke="#e1bf85"><path d="M36 0H188M36 0Q66 -12 100 0Q66 12 36 0Z" opacity=".76"/><use xlink:href="#star" transform="translate(138 0) scale(.65)" fill="#e1bf85"/></g><circle cx="380" cy="65" r="28" fill="none" stroke="#dabc8c" stroke-dasharray="70 18" transform="rotate(9 380 65)"/><path d="M382 43A22 22 0 1 0 401 73C378 87 361 56 382 43Z" fill="url(#gold)"/><use xlink:href="#star" transform="translate(388 57) scale(.65)" fill="#ffedc7"/>`;
const DEFS = (hard) => `<radialGradient id="bg" cy="0%" r="95%"><stop stop-color="${hard ? '#4f1a26' : '#422034'}"/><stop offset=".37" stop-color="#1b1420"/><stop offset="1" stop-color="#0d0c12"/></radialGradient><linearGradient id="gold"><stop stop-color="#916438"/><stop offset=".5" stop-color="#ffe5ad"/><stop offset="1" stop-color="#94663c"/></linearGradient><path id="star" d="M0 -15Q1 -2 9 0Q1 2 0 15Q-1 2 -9 0Q-1 -2 0 -15"/><g id="corner" fill="none" stroke="#d3a76a" stroke-width="1.15" opacity=".85"><path d="M0 134V0H134M9 110V58Q9 9 58 9H110M0 78Q5 36 32 32Q36 5 78 0M13 57C19 22 64 29 47 46C37 54 31 37 43 39M57 13C22 19 29 64 46 47"/><path fill="#d3a76a" d="M8 8Q25 11 26 26Q11 25 8 8M10 38Q11 26 22 30ZM38 10Q26 11 30 22Z"/></g>`;
const FRAME = H => `<rect width="${W}" height="${H}" rx="22" fill="url(#bg)"/><rect x="14" y="14" width="732" height="${H - 28}" fill="none" stroke="url(#gold)" stroke-width="1.3" stroke-opacity=".8"/><rect x="23" y="23" width="714" height="${H - 46}" rx="47" fill="none" stroke="#987046" opacity=".45"/><use xlink:href="#corner" transform="translate(14 14)"/><use xlink:href="#corner" transform="translate(14 ${H - 14}) scale(1 -1)"/><use xlink:href="#corner" transform="translate(746 14) scale(-1 1)"/><use xlink:href="#corner" transform="translate(746 ${H - 14}) scale(-1 -1)"/>`;

function render(q0) {
  const hard = String(q0.t || '').toLowerCase().startsWith('h');
  const people = parse(q0.c);
  const end = TOP + Math.max(people.length, 1) * ROW, H = end + 76;
  const cols = [['인물',110],['관계 단계',286],['단계 진행도',500],['변동',666]]
    .map(([t, x]) => `<text x="${x}" y="237" fill="#e1bf85" text-anchor="middle" font-size="22" font-family="${SANS}">${t}</text>`).join('');
  const rows = people.length ? people.map(row).join('')
    : `<text x="380" y="${TOP + 46}" text-anchor="middle" fill="#a89a8f" font-size="24" font-family="${SANS}">아직 만난 인물이 없습니다.</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>호감도 현황 · 모두가 나를 싫어한다</title><defs>${DEFS(hard)}</defs>${FRAME(H)}${ORN}<text x="380" y="146" fill="#ffedcd" text-anchor="middle" letter-spacing="3" font-size="42" font-family="${SERIF}" font-weight="700">호감도 현황</text><text x="380" y="177" fill="#e1bf85" text-anchor="middle" font-size="16" letter-spacing="5" font-family="${SANS}">AFFINITY${hard ? ' · <tspan fill="#ff8a90">HARD</tspan>' : ''}</text><path d="M52 202H708M52 254H708M52 ${end}H708" stroke="url(#gold)"/>${cols}${rows}<text x="380" y="${end + 37}" fill="#cfb695" text-anchor="middle" font-size="21" font-family="${SANS}">단계별 100점 기준　·　직전 턴 대비 변동</text></svg>`;
}

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
  res.status(200).send(render(req.query || {}));
};
module.exports.render = render;
module.exports.parts = { DEFS, FRAME, ORN, STAGES };
