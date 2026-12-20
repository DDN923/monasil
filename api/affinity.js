// 모두가 나를 싫어한다 — 호감도창 SVG
// /api/affinity?c=로건.혐오.12.-3,에단.경계.40.2&t=n|h&p=1/2
//   c : 인물을 , 로 잇는다. 한 명은 이름.단계.수치.변화량 (변화량은 생략 가능)
//       단계는 이름(혐오~영원의짝) 또는 번호(1~10). 최대 6명.
//   t : n 평소 / h !하드 (붉은 테마)
//   p : 여러 장일 때 쪽 표시 (예: 1/2)
const TH = {
  n: { bg:'#070B14', box:'#0E1526', line:'#2B3A5C', acc:'#D9B36C', bdL:'#3C5A8F', bdT:'#AFC6EE',
       sub:'#A9B4C8', name:'#F2EEE4', lab:'#8D9AB3', val:'#E6E9F0', seg:'#1A2440', up:'#9FD8B8', down:'#F0A3AA' },
  h: { bg:'#070B14', box:'#140E16', line:'#4A2530', acc:'#E0606B', bdL:'#6B2A35', bdT:'#F0B3B8',
       sub:'#BBA9B0', name:'#F4ECEC', lab:'#A3929A', val:'#EEE6E8', seg:'#2A1820', up:'#9FD8B8', down:'#FF8A93' },
};
// 10단계: 이름·색 (어두운 배경에서 4.5:1 이상)
const STAGES = [
  ['혐오', '#D9737C'], ['경계', '#DDA565'], ['무관심', '#97A3BA'], ['보통', '#B3C4DE'], ['인정', '#8EC5DB'],
  ['신뢰', '#8CCFB6'], ['호감', '#EBC77F'], ['애정', '#F2AFC0'], ['사랑', '#F590AA'], ['영원의 짝', '#FFD978'],
];
const W = 420, M = 10, P = 22, IW = W - 2*M - 2*P, MAX = 6;
const SANS = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
const SERIF = "'Noto Serif KR','Nanum Myeongjo',serif";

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
const cw = ch => {
  const c = ch.codePointAt(0);
  if (ch === ' ') return 0.3;
  if (c >= 0x2E80) return 1.0;
  if (/[A-Z0-9]/.test(ch)) return 0.62;
  return 0.52;
};
const tw = (s, size) => [...s].reduce((a, ch) => a + cw(ch) * size, 0);

// 단계: 이름(이모지·띄어쓰기 무시, '복종'은 영원의 짝으로) 또는 1~10
const stageOf = tok => {
  const t = String(tok || '').replace(/[^\p{L}\p{N}]/gu, '');
  if (/^\d+$/.test(t)) return Math.min(10, Math.max(1, +t)) - 1;
  if (t === '복종' || t === '영원' || t === '짝') return 9;
  const i = STAGES.findIndex(([n]) => n.replace(/\s/g,'') === t);
  return i < 0 ? 2 : i;
};

function parse(c) {
  return raw(c).split(/[,，]/).map(s => s.trim()).filter(Boolean).slice(0, MAX).map(s => {
    const [n, st, v, d] = s.split('.');
    const val = Math.max(-100, Math.min(100, parseInt(v, 10) || 0));
    const dn = parseInt(d, 10);
    return { name: tidy(n || '???', 8), st: stageOf(st), val, delta: Number.isFinite(dn) ? dn : null };
  });
}

module.exports = (req, res) => {
  const q0 = req.query || {};
  const hard = String(q0.t || 'n').toLowerCase().startsWith('h');
  const c = hard ? TH.h : TH.n;
  const people = parse(q0.c);
  const page = tidy(raw(q0.p), 7);

  const X = M + P; let y = M + P; const parts = [];
  // 헤더: 하트 아이콘 + SYSTEM · AFFINITY
  parts.push(`<g transform="translate(${X},${y})"><path d="M7 13.2C2.6 9.9 0 7.4 0 4.4 0 2 1.8.4 3.8.4c1.4 0 2.5.7 3.2 1.8C7.7 1.1 8.8.4 10.2.4 12.2.4 14 2 14 4.4c0 3-2.6 5.5-7 8.8z" fill="none" stroke="${c.acc}" stroke-width="1.5"/></g>`);
  parts.push(`<text x="${X + 22}" y="${y + 12}" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="3.6" fill="${c.acc}">SYSTEM · AFFINITY</text>`);
  let bx = W - M - P;
  if (hard) {
    const hw = 50; bx -= hw;
    parts.push(`<rect x="${bx}" y="${y - 4}" width="${hw}" height="22" fill="${c.acc}"/>`);
    parts.push(`<text x="${bx + hw/2}" y="${y + 11.5}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="1.2" fill="${c.box}">HARD</text>`);
    bx -= 6;
  }
  if (page) {
    const kw = tw(page, 12) + 20; bx -= kw;
    parts.push(`<rect x="${bx}" y="${y - 3.5}" width="${kw}" height="21" fill="none" stroke="${c.bdL}"/>`);
    parts.push(`<text x="${bx + kw/2}" y="${y + 11.5}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="500" fill="${c.bdT}">${esc(page)}</text>`);
  }
  y += 18 + 16;
  parts.push(`<text x="${X}" y="${y + 13}" font-family="${SANS}" font-size="14" fill="${c.sub}">인물별 호감도 현황입니다.</text>`);
  y += 18 + 14;
  parts.push(`<rect x="${X}" y="${y}" width="${IW}" height="1" fill="url(#ln)"/>`);
  y += 18;

  if (!people.length) {
    parts.push(`<text x="${X}" y="${y + 15}" font-family="${SANS}" font-size="15" fill="${c.lab}">아직 기록된 인물이 없습니다.</text>`);
    y += 30;
  }
  // 인물 한 줄: 이름 · 단계 뱃지 · 수치(변화) / 10칸 게이지
  const GAP = 3, SW = (IW - GAP * 9) / 10, SH = 8;
  people.forEach((p, i) => {
    const [stName, stCol] = STAGES[p.st];
    const top = y;
    parts.push(`<text x="${X}" y="${top + 18}" font-family="${SERIF}" font-size="18" font-weight="700" fill="${c.name}">${esc(p.name)}</text>`);
    // 단계 뱃지
    const nx = X + Math.max(84, tw(p.name, 18) + 12);
    const bw = tw(stName, 12) + 18;
    parts.push(`<rect x="${nx + .5}" y="${top + 4.5}" width="${bw}" height="19" fill="none" stroke="${stCol}" stroke-opacity=".55"/>`);
    parts.push(`<text x="${nx + .5 + bw/2}" y="${top + 18}" text-anchor="middle" font-family="${SANS}" font-size="12" font-weight="700" fill="${stCol}">${esc(stName)}</text>`);
    // 수치·변화량 (오른쪽 정렬)
    let rx = X + IW;
    if (p.delta !== null && p.delta !== 0) {
      const dt = `(${p.delta > 0 ? '+' : ''}${p.delta})`;
      parts.push(`<text x="${rx}" y="${top + 18}" text-anchor="end" font-family="${SANS}" font-size="13" font-weight="700" fill="${p.delta > 0 ? c.up : c.down}">${dt}</text>`);
      rx -= tw(dt, 13) + 6;
    }
    parts.push(`<text x="${rx}" y="${top + 18}" text-anchor="end" font-family="${SANS}" font-size="15" font-weight="500" fill="${p.val < 0 ? c.down : c.val}">${p.val}<tspan fill="${c.lab}" font-size="12">/100</tspan></text>`);
    // 10칸 게이지: 지나온 단계는 채움, 현재 단계는 수치만큼, 남은 단계는 빈칸
    const gy = top + 32;
    for (let k = 0; k < 10; k++) {
      const sx = X + k * (SW + GAP);
      const col = STAGES[k][1];
      if (k < p.st) parts.push(`<rect x="${sx}" y="${gy}" width="${SW}" height="${SH}" fill="${col}" fill-opacity=".55"/>`);
      else {
        parts.push(`<rect x="${sx}" y="${gy}" width="${SW}" height="${SH}" fill="${c.seg}"/>`);
        if (k === p.st) {
          if (p.val > 0) parts.push(`<rect x="${sx}" y="${gy}" width="${(SW * p.val / 100).toFixed(1)}" height="${SH}" fill="${col}"/>`);
          parts.push(`<rect x="${sx - 1.5}" y="${gy - 1.5}" width="${SW + 3}" height="${SH + 3}" fill="none" stroke="${p.val < 0 ? c.down : col}" stroke-width="1"/>`);
        }
      }
    }
    y = gy + SH + 16;
    if (i < people.length - 1) { parts.push(`<rect x="${X}" y="${y - 1}" width="${IW}" height="1" fill="${c.line}" fill-opacity=".6"/>`); y += 14; }
  });
  y += P - 4;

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
