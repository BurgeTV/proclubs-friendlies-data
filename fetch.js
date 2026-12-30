const fs = require('fs');
const CLUBS = (process.env.CLUB_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
const PLAT = process.env.PLATFORM || 'common-gen5';
const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Referer': 'https://www.ea.com/'
};

(async () => {
  const file = 'matches.json';
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const seen = new Set(old.map(m => m.matchId));
  let fresh = [], failed = false;
  for (const id of CLUBS) {
    const url = `https://proclubs.ea.com/api/fc/clubs/matches?matchType=friendlyMatch&platform=${PLAT}&clubIds=${id}`;
    try {
      const r = await fetch(url, { headers });
      console.log('club', id, 'status', r.status);
      if (!r.ok) { console.log((await r.text()).slice(0, 200)); failed = true; continue; }
      const data = await r.json();
      for (const m of (Array.isArray(data) ? data : [])) {
        if (!seen.has(m.matchId)) { seen.add(m.matchId); fresh.push(m); }
      }
    } catch (e) { console.log('club', id, 'error', e.message); failed = true; }
  }
  console.log('new matches:', fresh.length);
  fs.writeFileSync(file, JSON.stringify(fresh.concat(old)));
  if (failed && !fresh.length) process.exit(1);
})();
