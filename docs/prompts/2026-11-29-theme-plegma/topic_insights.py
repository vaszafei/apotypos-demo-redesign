import json,os,statistics as st,collections as C
L=json.load(open('stories.json')); DD=json.load(open('storyDetail.json'))
outs=DD['outlets']; names=[o['name'] for o in outs]; grp=[o['group'] or 'Χωρίς όμιλο' for o in outs]
def shard(dn):
    m={}
    for f in os.listdir(dn): m.update({int(k):v for k,v in json.load(open(f'{dn}/{f}')).items()})
    return m
T=shard('story-times'); K=shard('story-copies'); R=shard('story-related')
iss=[i['el'] for i in L['issues']]; issue_of={s['id']:s['issue'] for s in L['stories']}
import datetime as _d
T0=int(_d.datetime(2026,10,13,21,tzinfo=_d.timezone.utc).timestamp())//60
arts_by=C.defaultdict(list)
for s in L['stories']:
    r=T.get(s['id'])
    if not r: continue
    for k in range(1,len(r),2): arts_by[s['issue']].append((s['id'],r[k],r[0]+r[k+1]))
allo=C.Counter(o for v in arts_by.values() for _,o,_ in v); N=sum(allo.values())
allg=C.Counter(); [allg.update({grp[o]:n}) for o,n in allo.items()]
rows=[]
for i in range(len(iss)):
    A=arts_by[i]; n=len(A)
    if not n: continue
    sts=[s for s in L['stories'] if s['issue']==i]
    day=C.Counter((t-T0)//1440 for _,_,t in A); days=[day.get(d,0) for d in range(14)]
    peak=max(range(14),key=lambda d:days[d])
    first_half=sum(days[:7]); second=sum(days[7:])
    trend=(second-first_half)/max(1,n)
    bys=C.Counter(sid for sid,_,_ in A); top=bys.most_common(1)[0]
    topshare=top[1]/n
    oc=C.Counter(o for _,o,_ in A)
    over=max(((oc[o]/n)/(allo[o]/N),o) for o in oc if oc[o]>=15)
    gc=C.Counter(); [gc.update({grp[o]:c}) for o,c in oc.items()]
    gidx=sorted(((gc.get(g,0)/n)/(allg[g]/N),g) for g in allg if allg[g]/N>0.03)
    firsts=C.Counter(T[s['id']][1] for s in sts if s['id'] in T)
    lead=firsts.most_common(1)[0]
    cp=sum(len(K.get(s['id'],[]))//2 for s in sts)
    life=[ (max(t for x,_,t in A if x==s['id'])-min(t for x,_,t in A if x==s['id']))/1440 for s in sts if s['id'] in bys]
    out=C.Counter(); inn=0
    for s in sts:
        for rid,_,_ in R.get(s['id'],[]):
            if issue_of.get(rid)==i: inn+=1
            elif rid in issue_of: out[issue_of[rid]]+=1
    nb=out.most_common(1)
    rows.append(dict(i=i,name=iss[i],stories=len(sts),arts=n,peak=f"{14+peak} Οκτ",peakx=round(days[peak]/(n/14),1),trend=round(100*trend),
      top=round(100*topshare),life=round(st.median(life),1),copy=round(100*cp/n),
      over=f"{names[over[1]]} ×{over[0]:.1f}",low=f"{gidx[0][1]} ×{gidx[0][0]:.2f}",high=f"{gidx[-1][1]} ×{gidx[-1][0]:.1f}",
      lead=f"{names[lead[0]]} {lead[1]}/{len(sts)}",nb=(f"{iss[nb[0][0]]} {nb[0][1]}" if nb else '-'), spark=''.join(' ▁▂▃▄▅▆▇█'[min(8,round(8*v/max(days)))] for v in days)))
import csv,sys
w=csv.DictWriter(sys.stdout,fieldnames=list(rows[0].keys()),delimiter='\t'); w.writeheader(); [w.writerow(r) for r in rows]
