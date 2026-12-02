import json,os,sys,statistics as st,collections as C,datetime as dt
D=sys.argv[1]; os.chdir(D)
L=json.load(open('stories.json')); DD=json.load(open('storyDetail.json')); G=json.load(open('groups.json'))
outs=DD['outlets']; grp=[o['group'] for o in outs]; lean={g['name']:g['lean'] for g in G['groups']}
def shard(dn):
    m={}
    for f in os.listdir(dn): m.update({int(k):v for k,v in json.load(open(f'{dn}/{f}')).items()})
    return m
T=shard('story-times'); R=shard('story-related'); K=shard('story-copies')
issue_of={s['id']:s['issue'] for s in L['stories']}
iss=[i['el'] for i in L['issues']]
def athens_hour(m):
    u=dt.datetime(1970,1,1)+dt.timedelta(minutes=m); off=3 if u<dt.datetime(2026,10,25,1) else 2
    return (u.hour+off)%24
rows=[]
for i,name in enumerate(iss):
    ss=[s for s in L['stories'] if s['issue']==i and not s['generic'] and s['id'] in T]
    if not ss: continue
    arts=0; life=C.Counter(); width=C.Counter(); tod=C.Counter(); brk=C.Counter(); lean_c=C.Counter(); cp=0; nb=C.Counter(); onegroup=0; sizes=[]
    for s in ss:
        r=T[s['id']]; base=r[0]; pr=[(r[k],base+r[k+1]) for k in range(1,len(r),2)]
        n=len(pr); arts+=n; sizes.append(n)
        ts=[t for o,t in pr]; h=(max(ts)-min(ts))/60
        life['<1 μέρα' if h<24 else '1–3 μέρες' if h<72 else '3+ μέρες']+=1
        no=len({o for o,t in pr}); width['1–2 μέσα' if no<=2 else '3–9' if no<10 else '10+']+=1
        gs={grp[o] for o,t in pr}; onegroup+= len(gs)==1 and no>=3
        for o,t in pr:
            hh=athens_hour(t); tod['νύχτα 0–6' if hh<6 else 'πρωί 6–12' if hh<12 else 'απόγευμα 12–18' if hh<18 else 'βράδυ 18–24']+=1
            g=grp[o]; lean_c[(lean.get(g) or 'χωρίς απόκλιση/άγνωστο') if g else 'χωρίς όμιλο']+=1
        first=min(pr,key=lambda x:x[1])[0]; brk[grp[first] or 'χωρίς όμιλο']+=1
        cp+=len(K.get(s['id'],[]))//2
        for rid,_,_ in R.get(s['id'],[]):
            j=issue_of.get(rid)
            if j is not None and j!=i: nb[iss[j]]+=1
    pc=lambda c,k,tot: round(100*c[k]/tot)
    ns=len(ss)
    rows.append(dict(i=i,name=name,stories=ns,arts=arts,
      life=[pc(life,k,ns) for k in ['<1 μέρα','1–3 μέρες','3+ μέρες']],
      width=[pc(width,k,ns) for k in ['1–2 μέσα','3–9','10+']],
      tod=[pc(tod,k,arts) for k in ['νύχτα 0–6','πρωί 6–12','απόγευμα 12–18','βράδυ 18–24']],
      lean=[pc(lean_c,k,arts) for k in ['Κεντροδεξιά/ΝΔ','Αδέσμευτη','χωρίς απόκλιση/άγνωστο','χωρίς όμιλο']],
      brk=brk.most_common(2), brk_top=round(100*brk.most_common(1)[0][1]/ns),
      copy=round(100*cp/arts,1), top=round(100*max(sizes)/arts), onegroup=onegroup,
      nb=nb.most_common(3)))
json.dump(rows,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
def spread(key,idx=None):
    v=[(r[key][idx] if idx is not None else r[key]) for r in rows]
    return f"min {min(v)} · median {st.median(v)} · max {max(v)}"
print('topics',len(rows))
for k,labels in [('life',['<1d','1-3d','3+d']),('width',['1-2','3-9','10+']),('tod',['night','morn','aft','eve']),('lean',['ND','indep','unknown','nogroup'])]:
    for j,l in enumerate(labels): print(f"{k:6} {l:8} {spread(k,j)}")
for k in ['copy','top','brk_top','onegroup']: print(f"{k:15} {spread(k)}")
for r in rows[:41]:
    print(r['i'],r['name'][:28].ljust(28),'life',r['life'],'width',r['width'],'tod',r['tod'],'lean',r['lean'],'copy',r['copy'],'brk',[(g[:14],n) for g,n in r['brk']],'nb',[(n[:18],c) for n,c in r['nb'][:2]])
