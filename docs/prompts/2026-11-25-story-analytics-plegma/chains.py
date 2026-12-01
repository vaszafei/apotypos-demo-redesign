import csv, io, json, subprocess, html, sys
R='/home/zafnitlab/Documents/apotypos-demo-redesign/docs/redesign/prototypes/'
def q(sql):
    r=subprocess.run(['docker','exec','-i','apotypos-scratch-pg','psql','-U','postgres','-d','ta_blepo','--csv','-v','ON_ERROR_STOP=1','-c',sql],capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr)
    return list(csv.DictReader(io.StringIO(r.stdout)))
dom=json.load(open(R+'scripts/outlet-domains.json'))['outlets']
t=open(R+'data/media.js').read(); media=json.loads(t[t.index('=',40)+1:-2])
cov=media['dbCovered']; print('covered',cov, 'volumeFrom',media['volumeFrom'])
outlet_of={v['domain']:k for k,v in dom.items() if v.get('domain')}
group_of={o['name']:o['group'] for o in media['outlets']}
first,last=cov if isinstance(cov,list) else (cov['from'],cov['to'])
listed=",".join(f"'{d}'" for d in sorted(outlet_of))
nodes=[int(r['id']) for r in q(f"select id from daily_stories where day between '{first}' and '{last}'")]
links=q(f"""select l.from_story_id as a,l.to_story_id as b from story_links l join daily_stories x on x.id=l.from_story_id join daily_stories y on y.id=l.to_story_id where l.kind='continues' and l.state='active' and x.day between '{first}' and '{last}' and y.day between '{first}' and '{last}'""")
rows=q(f"""select ds.id as story,a.id as article,d.domain,(coalesce(a.published_at,a.first_seen_at) at time zone 'Europe/Athens')::date as day,a.title,a.published_at,a.first_seen_at,ae.article_time,ae.join_cosine,ae.neighbor_article_id as nb,a.author,length(a.body) as blen,a.section
 from daily_stories ds join daily_story_events dse on dse.daily_story_id=ds.id join article_events ae on ae.event_id=dse.event_id join articles a on a.id=ae.article_id join sources d on d.id=a.source_id
 where ds.day between '{first}' and '{last}' and d.domain in ({listed}) and a.moved_to_id is null""")
parent={n:n for n in nodes}
def find(x):
    while parent[x]!=x: parent[x]=parent[parent[x]]; x=parent[x]
    return x
for l in links:
    a,b=find(int(l['a'])),find(int(l['b']))
    if a!=b: parent[max(a,b)]=min(a,b)
dates=media['dates']; index={d:i for i,d in enumerate(dates) if first<=d<=last}
chains={}
for r in rows:
    if r['day'] in index: chains.setdefault(find(int(r['story'])),{})[int(r['article'])]=r
clean=lambda s:" ".join(html.unescape(s).split())
built=[]
for arts in chains.values():
    if len(arts)<3: continue
    titled=sorted((r['article_time'],int(r['article']),clean(r['title'])) for r in arts.values() if clean(r['title']))
    if not titled: continue
    built.append((titled[0][0],min(arts),titled[0][2],arts))
built.sort(key=lambda x:(x[0],x[1]))
stories_t=open(R+'data/stories.js').read(); st=json.loads(stories_t[stories_t.index('=',40)+1:-2])
first_id=st['dbStoryFrom']; byid={s['id']:s for s in st['stories']}
out=[]
for k,(t0,_a,name,arts) in enumerate(built):
    sid=first_id+k
    assert byid[sid]['el']==name,(sid,name,byid[sid]['el'])
    outs={}
    for r in arts.values(): outs.setdefault(outlet_of[r['domain']],0); outs[outlet_of[r['domain']]]+=1
    out.append(dict(id=sid,name=name,t0=t0,n=len(arts),outlets=len(outs),days=len({r['day'] for r in arts.values()}),top=sorted(outs.items(),key=lambda x:-x[1])[:3],
                    groups=len({group_of[o] for o in outs if group_of.get(o)}),arts=list(arts.values())))
json.dump(out,open('chains.json','w'),ensure_ascii=False)
print(len(out),'chains verified against stories.js ids')
