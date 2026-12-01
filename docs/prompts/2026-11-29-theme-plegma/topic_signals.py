import json,os,sys,statistics as st,collections as C
D='.'
L=json.load(open('stories.json')); DD=json.load(open('storyDetail.json')); G=json.load(open('groups.json'))
outs=DD['outlets']; names=[o['name'] for o in outs]; grp=[o['group'] for o in outs]
det={s['id']:s for s in DD['stories']}
def shard(dn):
    m={}
    for f in os.listdir(dn): m.update({int(k):v for k,v in json.load(open(f'{dn}/{f}')).items()})
    return m
T=shard('story-times'); R=shard('story-related'); K=shard('story-copies')
issue_of={s['id']:s['issue'] for s in L['stories']}
iss=[i['el'] for i in L['issues']]
def topic(i):
    ss=[s for s in L['stories'] if s['issue']==i]; ids={s['id'] for s in ss}
    print(f"\n=== {i} {iss[i]}: {len(ss)} stories")
    arts=0; ol=C.Counter(); per_story_out=[]; span=[]; first=C.Counter(); startday=C.Counter(); active=[0]*14; lagmed=[]
    for s in ss:
        t=det[s['id']]['t']; trip=[t[k:k+3] for k in range(0,len(t),3)]
        days={d for o,d,n in trip}; o_set={o for o,d,n in trip}
        arts+=sum(n for o,d,n in trip); per_story_out.append(len(o_set))
        for o,d,n in trip: ol[o]+=n
        span.append(max(days)-min(days)+1); startday[min(days)]+=1
        for d in days: active[d]+=1
        r=T.get(s['id'])
        if r:
            pairs=[(r[k],r[k+1]) for k in range(1,len(r),2)]
            first[pairs[0][0]]+=1
            seen={}
            for o,m in pairs: seen.setdefault(o,m)
            if len(seen)>1: lagmed.append(st.median(sorted(seen.values())[1:])/60)
    print(f" articles {arts}, outlets {len(ol)}, groups {len({grp[o] for o in ol if grp[o]})}")
    print(f" outlets/story median {st.median(per_story_out)}, max {max(per_story_out)}, >=10 outlets: {sum(x>=10 for x in per_story_out)}")
    print(f" days/story median {st.median(span)}, 1-day {sum(x==1 for x in span)} ({100*sum(x==1 for x in span)//len(span)}%), >=5 days {sum(x>=5 for x in span)}, max {max(span)}")
    print(f" stories starting per day {[startday[d] for d in range(14)]}")
    print(f" stories active per day   {active}")
    print(f" first outlet (top 6): {[(names[o],n) for o,n in first.most_common(6)]}")
    print(f" median hours until the other outlets follow (per story, median of stories): {st.median(lagmed):.1f}" if lagmed else '')
    print(f" top outlets by articles: {[(names[o],n) for o,n in ol.most_common(6)]}")
    # copies
    cp=0; pairs=C.Counter()
    for s in ss:
        k=K.get(s['id']); r=T.get(s['id'])
        if not k or not r: continue
        po=[r[j] for j in range(1,len(r),2)]
        for a,b in zip(k[::2],k[1::2]): cp+=1; pairs[(names[po[b]],names[po[a]])]+=1
    print(f" copies {cp} ({100*cp/arts:.0f}% of articles); top source->copier {pairs.most_common(4)}")
    # related links
    inn=0; out=C.Counter(); adj=C.defaultdict(set)
    for s in ss:
        for rid,cos,_ in R.get(s['id'],[]):
            if rid in ids: inn+=1; adj[s['id']].add(rid); adj[rid].add(s['id'])
            elif rid in issue_of: out[iss[issue_of[rid]]]+=1
    seen=set(); comps=[]
    for s in ids:
        if s in seen: continue
        st_=[s]; c=[]
        while st_:
            x=st_.pop()
            if x in seen: continue
            seen.add(x); c.append(x); st_+=list(adj[x])
        comps.append(c)
    big=sorted(comps,key=len,reverse=True)
    print(f" related links inside topic {inn}, to other topics {sum(out.values())} top {out.most_common(3)}")
    print(f" threads (connected stories): {sum(len(c)>1 for c in comps)} with 2+, sizes top {[len(c) for c in big[:8]]}, singletons {sum(len(c)==1 for c in comps)}")
    tit={s['id']:s['el'] for s in ss}
    for c in big[:3]:
        if len(c)>1: print('   thread e.g.:', ' | '.join(tit[x][:55] for x in c[:3]))
for i in map(int,sys.argv[1:]): topic(i)
