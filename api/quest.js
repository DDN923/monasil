// 모두가 나를 싫어한다 — 퀘스트창 SVG
// /api/quest?t=n|h&a=1&k=메인&q=퀘스트명&d=설명&due=기한&r=보상&f=실패&fx=0(반짝임·테두리 효과 끔)
const TH = {
  n: { bg:'#0d0c12', top:'#422034', box:'#1b1420', line:'#5c4436', acc:'#E1BF85', orn:'#D3A76A', bdL:'#987046', bdT:'#FFEDCD',
       sub:'#CFB695', title:'#FFF2E2', desc:'#E4D9D6', lab:'#A8998C', val:'#F7EDE4', fail:'#FC9AA2', btnT:'#1b1420', glow:'#FFD580', spark:'#FFF3D6' },
  h: { bg:'#0d0c12', top:'#4f1a26', box:'#21121a', line:'#6b2a35', acc:'#FF777D', orn:'#D98A84', bdL:'#8a3442', bdT:'#FFC9CC',
       sub:'#D2B3B8', title:'#FFF2EE', desc:'#E8D6D8', lab:'#B0979C', val:'#F7EDE4', fail:'#FFA3AA', btnT:'#21121a', glow:'#FF4A5A', spark:'#FFC2C6' },
};
const W = 420, M = 10, P = 28, IW = W - 2*M - 2*P;
const SANS = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
const SERIF = "'Noto Serif KR','Nanum Myeongjo',serif";

// 수락 버튼: 버튼 안 빛줄기 + 테두리 반짝임(별빛) (fx=0이면 정지 버튼)
const acceptBtn = (c, x, y, w, h, fx) => {
  const out = [];
  if (fx) {
    // 테두리 반짝임: 네모칸 전체가 두 번씩 반짝이는 후광 + 모서리·변에 번갈아 뜨는 별빛 (일반 금색, 강제 붉은색)
    const ox = x - 4, oy = y - 4, ow = w + 8, oh = h + 8, D = '2.4s', KT = '0;.15;.3;.45;.6;1';
    out.push(`<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="none" stroke="${c.glow}" stroke-width="4" filter="url(#gl)" opacity="0"><animate attributeName="opacity" values="0;1;.25;1;0;0" keyTimes="${KT}" dur="${D}" repeatCount="indefinite"/></rect>`);
    out.push(`<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="none" stroke="${c.glow}" stroke-width="1.4" opacity=".45"><animate attributeName="opacity" values=".45;1;.6;1;.45;.45" keyTimes="${KT}" dur="${D}" repeatCount="indefinite"/></rect>`);
    const star = (sx, sy, r, begin) => `<g transform="translate(${sx} ${sy})"><path d="M0 ${-r}Q${r * .14} ${-r * .14} ${r} 0Q${r * .14} ${r * .14} 0 ${r}Q${-r * .14} ${r * .14} ${-r} 0Q${-r * .14} ${-r * .14} 0 ${-r}Z" fill="${c.spark}" filter="url(#gs)" opacity="0" transform="scale(.3)"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="${begin}" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" values=".3;1;.3" dur="1.2s" begin="${begin}" repeatCount="indefinite"/></path></g>`;
    out.push(star(ox, oy, 9, '0s'), star(ox + ow, oy + oh, 9, '.3s'), star(ox + ow, oy, 7, '.6s'), star(ox, oy + oh, 7, '.9s'), star(ox + ow * .32, oy, 5, '.45s'), star(ox + ow * .7, oy + oh, 5, '1.05s'));
  }
  out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.acc}"/>`);
  if (fx) {
    const bw = 46, from = x - bw - h, to = x + w + h;
    out.push(`<g clip-path="url(#bc)"><g transform="translate(${from} 0)"><animateTransform attributeName="transform" type="translate" values="${from} 0;${to} 0;${to} 0" keyTimes="0;.5;1" dur="2.4s" repeatCount="indefinite"/><path d="M${h * .35} ${y}h${bw}l${-h * .35 * 2} ${h}h${-bw}z" fill="url(#sh)"/></g></g>`);
  }
  out.push(`<text x="${x + w/2}" y="${y + 29}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="700" letter-spacing="4" fill="${c.btnT}">수락</text>`);
  return { svg: out.join(''), clip: `<clipPath id="bc"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>` };
};

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const clean = (v, max) => {
  if (v == null) return '';
  let s = Array.isArray(v) ? v[0] : String(v);
  try { s = decodeURIComponent(s); } catch (e) {}
  s = s.replace(/_/g,' ').replace(/\s+/g,' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
};
const cw = ch => {
  const c = ch.codePointAt(0);
  if (ch === ' ') return 0.3;
  if (c >= 0x2E80) return 1.0;
  if (/[A-Z0-9]/.test(ch)) return 0.62;
  return 0.52;
};
function wrap(text, size, width) {
  const out = []; let line = '', w = 0;
  for (const word of text.split(/(\s+)/)) {
    const ww = [...word].reduce((a, ch) => a + cw(ch) * size, 0);
    if (w + ww <= width || line === '') {
      if (ww > width) { // 긴 단어는 글자 단위로 자른다
        for (const ch of word) {
          const x = cw(ch) * size;
          if (w + x > width && line) { out.push(line.trimEnd()); line = ''; w = 0; if (ch === ' ') continue; }
          line += ch; w += x;
        }
      } else { line += word; w += ww; }
    } else {
      out.push(line.trimEnd());
      if (/^\s+$/.test(word)) { line = ''; w = 0; } else { line = word; w = ww; }
    }
  }
  if (line.trim()) out.push(line.trimEnd());
  return out;
}

module.exports = (req, res) => {
  const q0 = req.query || {};
  const hard = String(q0.t || 'n').toLowerCase().startsWith('h');
  const acceptOnly = !hard && String(q0.a || '') === '1'; // 첫 퀘스트 등: 일반 색, 수락 버튼만
  const c = hard ? TH.h : TH.n;
  const fx = String(q0.fx || '') !== '0'; // 반짝임 기본 켜짐, fx=0이면 끔
  let btnClip = '';
  const kind = clean(q0.k, 8) || (hard ? '강제 퀘스트' : '메인 퀘스트');
  const title = clean(q0.q, 40) || '새로운 퀘스트';
  const desc = clean(q0.d, 70);
  const rows = [['기한', clean(q0.due, 30), c.val], ['보상', clean(q0.r, 40), c.val], ['실패 시', clean(q0.f, 40), c.fail]]
    .filter(r => r[1]);

  const X = M + P; let y = M + P; const parts = [];
  // 헤더
  const icon = hard
    ? `<path d="M7 0l7 12.5H0z" fill="none" stroke="${c.acc}" stroke-width="1.6"/><path d="M7 4.6v3.8M7 10.2v.4" stroke="${c.acc}" stroke-width="1.6"/>`
    : `<path d="M7 0l2.1 4.9 4.9 2.1-4.9 2.1L7 14l-2.1-4.9L0 7l4.9-2.1z" fill="none" stroke="${c.acc}" stroke-width="1.5"/>`;
  parts.push(`<g transform="translate(${X},${y + 1})">${icon}</g>`);
  parts.push(`<text x="${X + 22}" y="${y + 12}" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="3.6" fill="${c.acc}">SYSTEM · QUEST</text>`);
  // 뱃지 (오른쪽부터)
  let bx = W - M - P;
  if (hard) {
    const hw = 50; bx -= hw;
    parts.push(`<rect x="${bx}" y="${y - 4}" width="${hw}" height="22" fill="${c.acc}"/>`);
    parts.push(`<text x="${bx + hw/2}" y="${y + 11.5}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.2" fill="${c.btnT}">HARD</text>`);
    bx -= 6;
  }
  const kw = [...kind].reduce((a, ch) => a + cw(ch) * 12, 0) + 20; bx -= kw;
  parts.push(`<rect x="${bx}" y="${y - 3.5}" width="${kw}" height="21" fill="none" stroke="${c.bdL}"/>`);
  parts.push(`<text x="${bx + kw/2}" y="${y + 11.5}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="500" fill="${c.bdT}">${esc(kind)}</text>`);
  y += 18 + 16;
  parts.push(`<text x="${X}" y="${y + 13}" font-family="${SANS}" font-size="14" fill="${c.sub}">새로운 퀘스트가 발생했습니다.</text>`);
  y += 18 + 12;
  // 제목
  for (const ln of wrap(`「${title}」`, 22, IW)) {
    parts.push(`<text x="${X - 4}" y="${y + 22}" font-family="${SERIF}" font-size="22" font-weight="700" fill="${c.title}">${esc(ln)}</text>`);
    y += 31;
  }
  y += 8;
  parts.push(`<rect x="${X}" y="${y}" width="${IW}" height="1" fill="url(#ln)"/>`);
  y += 15;
  // 설명
  if (desc) {
    for (const ln of wrap(desc, 15, IW)) {
      parts.push(`<text x="${X}" y="${y + 15}" font-family="${SANS}" font-size="15" fill="${c.desc}">${esc(ln)}</text>`);
      y += 24;
    }
    y += 10;
  }
  // 기한·보상·실패
  const LW = 66;
  for (const [lab, val, col] of rows) {
    parts.push(`<text x="${X}" y="${y + 15}" font-family="${SANS}" font-size="15" fill="${c.lab}">${lab}</text>`);
    const lines = wrap(val, 15, IW - LW);
    lines.forEach((ln, i) => parts.push(`<text x="${X + LW}" y="${y + 15 + i*23}" font-family="${SANS}" font-size="15" fill="${col}">${esc(ln)}</text>`));
    y += lines.length * 23 + 8;
  }
  y += 8;
  // 버튼
  const BH = 46;
  if (hard) {
    parts.push(`<text x="${X}" y="${y + 13}" font-family="${SANS}" font-size="13" font-weight="500" fill="${c.acc}">※ 이 퀘스트는 거절할 수 없습니다.</text>`);
    y += 24;
    const b = acceptBtn(c, X, y, IW, BH, fx); parts.push(b.svg); btnClip = b.clip;
  } else if (acceptOnly) {
    const b = acceptBtn(c, X, y, IW, BH, fx); parts.push(b.svg); btnClip = b.clip;
  } else {
    const bw = (IW - 12) / 2;
    const b = acceptBtn(c, X, y, bw, BH, fx); parts.push(b.svg); btnClip = b.clip;
    parts.push(`<rect x="${X + bw + 12.5}" y="${y + 0.5}" width="${bw - 1}" height="${BH - 1}" fill="none" stroke="${c.bdL}"/>`);
    parts.push(`<text x="${X + bw*1.5 + 12}" y="${y + 29}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="500" letter-spacing="4" fill="${c.bdT}">거절</text>`);
  }
  y += BH + P;
  const H = Math.ceil(y + M);
  const bh = H - 2*M, bw2 = W - 2*M;
  // 호감도 현황과 같은 금장 테두리: 금빛 겉선 + 둥근 안선 + 모서리 덩굴 장식(0.5배)
  const orn = (tx, ty, sx, sy) => `<use xlink:href="#cn" transform="translate(${tx} ${ty}) scale(${sx * .5} ${sy * .5})"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><radialGradient id="bgr" cy="0%" r="95%"><stop stop-color="${c.top}"/><stop offset=".37" stop-color="${c.box}"/><stop offset="1" stop-color="${c.bg}"/></radialGradient>
<linearGradient id="gd"><stop stop-color="#916438"/><stop offset=".5" stop-color="#ffe5ad"/><stop offset="1" stop-color="#94663c"/></linearGradient>
<g id="cn" fill="none" stroke="${c.orn}" stroke-width="2" opacity=".85"><path d="M0 134V0H134M9 110V58Q9 9 58 9H110M0 78Q5 36 32 32Q36 5 78 0M13 57C19 22 64 29 47 46C37 54 31 37 43 39M57 13C22 19 29 64 46 47"/><path fill="${c.orn}" d="M8 8Q25 11 26 26Q11 25 8 8M10 38Q11 26 22 30ZM38 10Q26 11 30 22Z"/></g>
<linearGradient id="ln" x1="0" x2="1"><stop offset="0" stop-color="${c.bdL}"/><stop offset="1" stop-color="${c.bdL}" stop-opacity="0"/></linearGradient>
<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="gl" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="gs" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>${btnClip}</defs>
<rect width="${W}" height="${H}" rx="14" fill="url(#bgr)"/>
<rect x="${M - 2}" y="${M - 2}" width="${W - 2*M + 4}" height="${H - 2*M + 4}" fill="none" stroke="${hard ? c.acc : 'url(#gd)'}" stroke-width="1.1" stroke-opacity=".8"/>
<rect x="${M + 3}" y="${M + 3}" width="${W - 2*M - 6}" height="${H - 2*M - 6}" rx="26" fill="none" stroke="${c.bdL}" opacity=".45"/>
${orn(M - 2, M - 2, 1, 1)}${orn(W - M + 2, M - 2, -1, 1)}${orn(M - 2, H - M + 2, 1, -1)}${orn(W - M + 2, H - M + 2, -1, -1)}
${parts.join('\n')}
</svg>`;
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
  res.status(200).send(svg);
};
