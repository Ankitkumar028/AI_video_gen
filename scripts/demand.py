"""Compare topic ideas by demand, supply and small-channel proof.
usage: .venv/Scripts/python scripts/demand.py research/<date>.json     (or --selftest)
The numbers are our own rules of thumb for ranking ideas, not YouTube data or a view forecast.
"""
import json, math, sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
from statistics import median

VOL = {'high': 90, 'medium': 60, 'low': 25}
clamp = lambda x: max(0, min(100, x))

def score(t):
    vids, queries, missing = t.get('videos', []), t.get('queries', []), []
    recent = [v for v in vids if v['age_days'] <= 90]
    # demand: what viewers search for (Studio) and how fast recent videos on the topic gather views
    parts = []
    vols = [VOL[q['studio_volume']] for q in queries if q.get('studio_volume')]
    if vols: parts.append(sum(vols) / len(vols))
    else: missing.append('Studio search volume')
    ours = [v for v in recent if v.get('language') == t['language']]  # views in another language are not demand for this one
    if ours:
        speed = sorted((v['views'] / max(v['age_days'], 1) for v in ours), reverse=True)[:3]
        parts.append(clamp(math.log10(median(speed) + 1) / 4.5 * 100))
    else: missing.append('videos from the last 90 days in this language')
    demand = sum(parts) / len(parts) if parts else None
    if demand is not None: demand = clamp(demand + {'rising': 10, 'falling': -15}.get(t.get('trend'), 0))
    if t.get('trend') not in ('rising', 'flat', 'falling'): missing.append('trend direction')
    # supply: recent videos with nearly our angle in our language, plus how many of those are already big
    same = [v for v in recent if v.get('same_angle') and v.get('language') == t['language']]
    supply = clamp(len(same) * 8 + sum(v['views'] >= 100_000 for v in same) * 12) if vids else None
    if any(q.get('content_gap') for q in queries) and supply is not None: supply = clamp(supply - 20)
    # proof: do channels of our size get views with this topic in this language? (a week old or more, so the count has settled)
    small = [v['views'] for v in vids if v.get('subs') is not None and v['subs'] <= 10_000 and v.get('language') == t['language'] and v['age_days'] >= 7]
    proof = clamp(math.log10(median(small) + 1) / 4 * 100) if len(small) >= 3 else None
    if proof is None: missing.append('3+ small-channel videos (10K subs or fewer, 7+ days old)')
    if demand is None or supply is None: return dict(demand=demand, supply=supply, proof=proof, total=None, verdict='NOT ENOUGH DATA', missing=missing)
    total = .4 * demand + .3 * (100 - supply) + .3 * (proof if proof is not None else 30)
    if demand < 35: verdict = 'SKIP: little sign of demand'
    elif proof is not None and proof < 55: verdict = 'CHANGE THE ANGLE: small channels are not getting views'
    elif supply >= 60: verdict = 'CHANGE THE ANGLE: crowded'
    elif proof is None or len(missing) > 1: verdict = 'TEST WITH A SHORT: evidence incomplete'
    else: verdict = 'MAKE IT' if total >= 60 else 'TEST WITH A SHORT'
    return dict(demand=demand, supply=supply, proof=proof, total=total, verdict=verdict, missing=missing)

def selftest():
    v = lambda views, age, subs, same=True, lang='en': dict(views=views, age_days=age, subs=subs, same_angle=same, language=lang)
    q = [dict(q='x', studio_volume='high')]
    crowded = dict(language='en', trend='rising', queries=q, videos=[v(9, 14, 300), v(24, 12, 500), v(34, 13, 200), v(2_000_000, 60, 5_000_000, lang='hi')])
    opened = dict(language='hi', trend='rising', queries=q, videos=[v(40_000, 20, 4000, lang='hi'), v(9000, 15, 900, False, 'hi'), v(15_000, 30, 2500, False, 'hi')])
    dead = dict(language='en', trend='falling', queries=[dict(q='x', studio_volume='low')], videos=[v(50, 60, 800), v(90, 80, 700), v(20, 40, 100)])
    assert score(crowded)['verdict'].startswith('CHANGE'), score(crowded)
    assert score(opened)['verdict'] == 'MAKE IT', score(opened)
    assert score(dead)['verdict'].startswith('SKIP'), score(dead)
    assert score(dict(crowded, queries=[]))['demand'] < 50, 'Hindi views must not count as English demand'
    assert score(dict(language='en', queries=[], videos=[]))['verdict'] == 'NOT ENOUGH DATA'
    assert score(dict(opened, videos=[dict(x, subs=None) for x in opened['videos']]))['verdict'].startswith('TEST')
    print('selftest ok')

if __name__ == '__main__':
    if sys.argv[1:] == ['--selftest']: selftest(); sys.exit()
    topics = json.loads(Path(sys.argv[1]).read_text('utf-8'))['topics']
    f = lambda x: '  ?' if x is None else f'{x:3.0f}'
    print('total demand supply proof  topic [language]')
    for t, r in sorted(((t, score(t)) for t in topics), key=lambda p: -(p[1]['total'] or 0)):
        print(f"{f(r['total'])}   {f(r['demand'])}    {f(r['supply'])}    {f(r['proof'])}   {t['topic']} [{t['language']}]\n      {r['verdict']}" + (f"\n      missing: {', '.join(r['missing'])}" if r['missing'] else ''))
    print('\nHigh demand and proof are good; high supply is bad. Our own rules of thumb, not a view forecast.')
