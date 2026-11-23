// 모두가 나를 싫어한다 — 퀘스트창 SVG
// /api/quest?t=n|h&a=1&k=메인&q=퀘스트명&d=설명&due=기한&r=보상&f=실패
const TH = {
  n: { bg:'#070B14', box:'#0E1526', line:'#2B3A5C', acc:'#D9B36C', bdL:'#3C5A8F', bdT:'#AFC6EE',
       sub:'#A9B4C8', title:'#F2EEE4', desc:'#C9D1E0', lab:'#8D9AB3', val:'#E6E9F0', fail:'#E9A3A8', btnT:'#0E1526' },
  h: { bg:'#070B14', box:'#140E16', line:'#4A2530', acc:'#E0606B', bdL:'#6B2A35', bdT:'#F0B3B8',
       sub:'#BBA9B0', title:'#F4ECEC', desc:'#D6C9CC', lab:'#A3929A', val:'#EEE6E8', fail:'#F0A3AA', btnT:'#140E16' },
};
const W = 420, M = 10, P = 22, IW = W - 2*M - 2*P;
const SANS = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
const SERIF = "'Noto Serif KR','Nanum Myeongjo',serif";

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
    parts.push(`<rect x="${X}" y="${y}" width="${IW}" height="${BH}" fill="${c.acc}"/>`);
    parts.push(`<text x="${X + IW/2}" y="${y + 29}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="700" letter-spacing="4" fill="${c.btnT}">수락</text>`);
  } else if (acceptOnly) {
    parts.push(`<rect x="${X}" y="${y}" width="${IW}" height="${BH}" fill="${c.acc}"/>`);
    parts.push(`<text x="${X + IW/2}" y="${y + 29}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="700" letter-spacing="4" fill="${c.btnT}">수락</text>`);
  } else {
    const bw = (IW - 12) / 2;
    parts.push(`<rect x="${X}" y="${y}" width="${bw}" height="${BH}" fill="${c.acc}"/>`);
    parts.push(`<text x="${X + bw/2}" y="${y + 29}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="700" letter-spacing="4" fill="${c.btnT}">수락</text>`);
    parts.push(`<rect x="${X + bw + 12.5}" y="${y + 0.5}" width="${bw - 1}" height="${BH - 1}" fill="none" stroke="${c.bdL}"/>`);
    parts.push(`<text x="${X + bw*1.5 + 12}" y="${y + 29}" text-anchor="middle" font-family="${SANS}" font-size="16" font-weight="500" letter-spacing="4" fill="${c.bdT}">거절</text>`);
  }
  y += BH + P;
  const H = Math.ceil(y + M);
  const bh = H - 2*M, bw2 = W - 2*M;
  const corner = (x, yy, dx, dy) => `<path d="M${x + dx*16} ${yy}H${x}V${yy + dy*16}" fill="none" stroke="${c.acc}" stroke-width="2"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="ln" x1="0" x2="1"><stop offset="0" stop-color="${c.bdL}"/><stop offset="1" stop-color="${c.bdL}" stop-opacity="0"/></linearGradient></defs>
<rect width="${W}" height="${H}" rx="6" fill="${c.bg}"/>
<rect x="${M + .5}" y="${M + .5}" width="${bw2 - 1}" height="${bh - 1}" fill="${c.box}" stroke="${c.line}"/>
${corner(M, M, 1, 1)}${corner(W - M, M, -1, 1)}${corner(M, H - M, 1, -1)}${corner(W - M, H - M, -1, -1)}
${parts.join('\n')}
</svg>`;
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
  res.status(200).send(svg);
};
