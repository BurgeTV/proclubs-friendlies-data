import json, os
from curl_cffi import requests

clubs = [c.strip() for c in os.environ.get('CLUB_IDS', '').split(',') if c.strip()]
plat = os.environ.get('PLATFORM', 'common-gen5')
file = 'matches.json'
old = json.load(open(file)) if os.path.exists(file) else []
seen = {m.get('matchId') for m in old}
fresh, failed = [], False

for cid in clubs:
    url = f'https://proclubs.ea.com/api/fc/clubs/matches?matchType=friendlyMatch&platform={plat}&clubIds={cid}'
    try:
        r = requests.get(url, impersonate='chrome', headers={'Referer': 'https://www.ea.com/'}, timeout=30)
        print('club', cid, 'status', r.status_code)
        if r.status_code != 200:
            print(r.text[:200]); failed = True; continue
        data = r.json()
        for m in (data if isinstance(data, list) else []):
            if m.get('matchId') not in seen:
                seen.add(m.get('matchId')); fresh.append(m)
    except Exception as e:
        print('club', cid, 'error', e); failed = True

print('new matches:', len(fresh))
json.dump(fresh + old, open(file, 'w'))
if failed and not fresh:
    raise SystemExit(1)
