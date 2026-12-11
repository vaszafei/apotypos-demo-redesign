"""Replace the database days of the fixtures with the 12 Oct – 24 Nov 2026 run of the new pipeline (apotypos-research/topics-stories-octnov).

Usage: python3 -I make-octnov-fixtures.py <prototypes-dir> <octnov-out-dir> <vector-cache-dir>

<octnov-out-dir> is topics-stories-octnov/out: articles.jsonl (id, outlet, title, running story) and article_topics.jsonl (Qwen topic and issue
per article, per month). <vector-cache-dir> is daily-pipeline-test/out/cache: <day>_v_mean.npz with the bge-m3 vector and published_at of every article.

The base (Aug–Sep, live site) stays. What make-db-fixtures.py appended (volumeFrom on: days, topics from dbIssueFrom, stories from dbStoryFrom)
is cut and replaced:
- days 2026-10-01 .. 2026-11-24, covered range 2026-10-12 .. 2026-11-24 (what the vectors cover); the app's trim-window starts at 12 Oct.
- volume: every article of a mapped outlet on its Athens day.
- topics: the two monthly Qwen lists (26 each) merged by hand into one list of shared topics (MERGE below); every article counts in one.
- stories: the running stories of the pipeline (daily average linkage 0.75 + join to the last 2 days at 0.86) with 3+ articles of the
  mapped outlets. Name = the title nearest the centre; topic = the topic of most of its articles. A recurring beat (BEAT below) is marked generic, so the app treats it as a bucket, not a story.
- shards: story-times, story-titles, story-core, story-copies, story-related, as make-week-fixtures.py. story-articles (the drawer) is not
  written: it needs the link, author and opening from the database. The old keys from dbStoryFrom are removed from every shard folder.
"""

import html
import re
import json
import sys
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from importlib import import_module  # noqa: E402

db = import_module("make-db-fixtures")

FIRST, COVER, LAST = "2026-10-01", "2026-10-12", "2026-11-24"
UPDATED = "2026-12-10"
MIN_ARTICLES = 3
# A recurring beat: a story on 15+ days and on 60%+ of the days of its span whose name is a service beat (weather, markets, oil, payments,
# pensions, allowances). Long real stories (US midterms, Nvidia, the Greece–Cyprus cable) run as long, so length alone is not enough.
BEAT = re.compile(r"καιρ|βροχ|καταιγ|κακοκαιρ|επίδομα|χρηματιστήρι|wall street|brent|πετρέλαι|εφκα|δυπα|πληρωμ|συντάξεις|επιστροφή ενοικίου|ανακαίνιση κατοικίας", re.I)
SHARDS = 50
STORY_MIN, ARTICLE_MIN, KEEP, COPY_MIN = 0.70, 0.70, 10, 0.95
SHARD_KINDS = ("story-times", "story-titles", "story-core", "story-copies", "story-related", "story-claims", "story-articles")
WRITE_KINDS = ("story-times", "story-titles", "story-core", "story-copies", "story-related")

# shared topic: (English, soft, catch-all, Qwen topics of Oct and Nov that go into it)
MERGE = {
    "Πολιτική και κυβέρνηση": ("Politics and government", False, False, ["Πολιτική Αντιπαράθεση Ελλάδα", "Πολιτική και Κυβέρνηση"]),
    "Οικονομία, αγορές και ενέργεια": ("Economy, markets and energy", False, False,
                                       ["Οικονομία και Χρηματοπιστωτικό Σύστημα", "Οικονομία, Αγορές και Ενέργεια", "Ενεργειακή Ακρίβεια και Τιμές"]),
    "Προϋπολογισμός και φορολογία 2027": ("Budget and taxes 2027", False, False, ["Προϋπολογισμός και Φορολογία 2027"]),
    "Έγκλημα, αστυνομία και δικαιοσύνη": ("Crime, police and justice", False, False, ["Εγκληματικότητα και Αστυνομικά", "Έγκλημα, Αστυνομία και Δικαιοσύνη"]),
    "Δίκη Τεμπών": ("Tempi trial", False, False, ["Δίκη Τεμπών"]),
    "Επέτειος Πολυτεχνείου": ("Polytechnic anniversary", False, False, ["Επέτειος Πολυτεχνείου"]),
    "Τουρκολιβυκό μνημόνιο": ("Turkey–Libya memorandum", False, False, ["Τουρκολιβυκό Μνημόνιο"]),
    "Κύπρος": ("Cyprus", False, False, ["Κύπρος και Ελληνοκυπριακά"]),
    "Μεταναστευτικό": ("Migration", False, False, ["Μεταναστευτικό και Προσφυγικό", "Μεταναστευτικό και Σύνορα"]),
    "Υγεία και κοινωνικά θέματα": ("Health and social issues", False, False, ["Υγεία και Επιδημίες", "Υγεία και Κοινωνικά Θέματα"]),
    "Παιδεία και νέοι": ("Education and young people", False, False, ["Παιδεία και Εκπαιδευτικά", "Εκπαίδευση και Νέοι"]),
    "Εργασία και απεργίες": ("Work and strikes", False, False, ["Εργασία, Απεργίες και Συνδικάτα"]),
    "Στέγαση και ακίνητα": ("Housing and property", False, False, ["Στέγαση και Ακίνητα"]),
    "Τοπικά θέματα": ("Local news", False, False, ["Ελλάδα: Τοπικά Θέματα και Υποθέσεις", "Περιφέρεια και Τοπικά Θέματα"]),
    "Τροχαία και ατυχήματα": ("Road accidents and disasters", False, False, ["Τροχαία Ατυχήματα και Συγκοινωνιακά", "Τροχαία Ατυχήματα και Καταστροφές"]),
    "Πόλεμος Ουκρανίας": ("War in Ukraine", False, False, ["Πόλεμος Ουκρανίας", "Πόλεμος Ουκρανίας-Ρωσίας"]),
    "Ισραήλ, Γάζα και Μέση Ανατολή": ("Israel, Gaza and the Middle East", False, False, ["Ισραήλ, Μέση Ανατολή και Ιράν", "Πόλεμος Γάζας και Μέση Ανατολή"]),
    "ΗΠΑ: εκλογές και Τραμπ": ("US: elections and Trump", False, False, ["ΗΠΑ: Εκλογές και Πολιτική Τραμπ", "Εκλογές ΗΠΑ και Τραμπ"]),
    "Γαλλία: ταραχές": ("France: riots and protests", False, False, ["Γαλλία: Ταραχές και Διαδηλώσεις"]),
    "Ευρώπη": ("Europe", False, False, ["Ευρώπη: Πολιτική και Κοινωνία"]),
    "Διεθνείς σχέσεις και συγκρούσεις": ("International relations and conflicts", False, False,
                                          ["Διεθνής Γεωπολιτική και Άλλες Συγκρούσεις", "Διεθνείς Σχέσεις και Διπλωματία"]),
    "Τεχνολογία και κυβερνοασφάλεια": ("Technology and cybersecurity", True, False, ["Τεχνολογία και AI", "Κυβερνοασφάλεια και Τεχνολογία"]),
    "Καιρός και περιβάλλον": ("Weather and environment", True, False,
                              ["Καιρός και Κακοκαιρίες", "Καιρός και Περιβάλλον", "Περιβάλλον και Κλιματική Αλλαγή"]),
    "Αθλητικά": ("Sport", True, False, ["Αθλητικά - Ποδοσφαιρικές Αναμετρήσεις", "Αθλητικά - Μπάσκετ και Άλλα Αθλήματα",
                                         "Αθλητικά: Ποδοσφαίρο και Μπάσκετ", "Αθλητικά: Άλλες Αθλήσεις"]),
    "Πολιτισμός και τέχνες": ("Culture and the arts", True, False, ["Πολιτισμός", "Πολιτισμός, Τέχνες και Ψυχαγωγία"]),
    "Lifestyle και ψυχαγωγία": ("Lifestyle and entertainment", True, False, ["Lifestyle, Ψυχαγωγία και Celebrities", "Lifestyle και Διασκέδαση"]),
    "Άλλα διεθνή": ("Other world news", True, False, ["Άλλα διεθνή"]),
    "Άλλα": ("Other", True, True, ["Άλλο"]),
}


def athens_day(stamp):
    return datetime.fromisoformat(stamp.replace(" ", "T").replace("+00", "+00:00")).astimezone(ZoneInfo("Europe/Athens")).date().isoformat()


def minute(stamp):
    return int(datetime.fromisoformat(stamp.replace(" ", "T").replace("+00", "+00:00")).timestamp() // 60)


def clean_title(t):
    return " ".join(html.unescape(t or "").split())


def bare(domain):
    return (domain or "").removeprefix("www.")


def write_topic_issues(root, media, built, first_id, arts, issue_of, topics):
    """data/topic-issues/<topic index>.json for the card «Τα ζητήματα μέσα στο θέμα» (PlegmaIssuesCard.vue): the Qwen issues of the topic, each with
    its articles by ownership group and its 3 largest stories, and each group's share of the topic against its share of all articles (skew).
    The index is the topic's place in MERGE, which is its index in the app after trim-window drops the base topics. Groups, never outlets."""
    gfix = db.read_fixture(root / "data" / "groups.js", "groups")
    slug_group = {o["slug"]: g["name"] for g in gfix["groups"] for o in g["outlets"]}
    group_of = [slug_group.get(o["slug"], "") for o in media["outlets"]]
    order = [g["name"] for g in gfix["groups"]] + [""]
    sid_of, name_of, generic = {}, {}, {}
    for k, b in enumerate(built):
        for a in b["arts"]:
            sid_of[a["id"]] = first_id + k
        name_of[first_id + k] = b["name"]
        generic[first_id + k] = b["generic"]
    all_g = Counter(group_of[a["o"]] for a in arts.values())
    n_all = sum(all_g.values())
    folder = root / "data" / "topic-issues"
    folder.mkdir(exist_ok=True)
    for t, topic in enumerate(topics):
        mine = [a for a in arts.values() if a.get("t") == t]
        if not mine:
            continue
        tg = Counter(group_of[a["o"]] for a in mine)
        skew = [{"group": g, "n": tg[g], "share": round(tg[g] / len(mine), 4), "base": round(all_g[g] / n_all, 4),
                 "index": round((tg[g] / len(mine)) / (all_g[g] / n_all), 2)} for g in order if g and all_g[g] / n_all > 0.005]
        by = defaultdict(list)
        for a in mine:
            issue, period, qtopic = issue_of[a["id"]]
            other = issue.endswith("άλλα") or issue == "Άλλο"
            by[("" if other else issue)].append((a, period))
        rows = []
        for label, items in by.items():
            st = Counter(sid_of[a["id"]] for a, _ in items if a["id"] in sid_of and not generic[sid_of[a["id"]]])
            months = sorted({p for _, p in items})
            rows.append({"label": label, "n": len(items), "month": months[0] if len(months) == 1 else "both",
                         "groups": dict(Counter(group_of[a["o"]] for a, _ in items)),
                         "stories": [[i, name_of[i], n] for i, n in st.most_common(3)]})
        rows.sort(key=lambda r: (r["label"] == "", -r["n"]))
        qwen = sorted({issue_of[a["id"]][2] for a in mine})
        (folder / f"{t}.json").write_text(json.dumps({"topic": topic["el"], "n": len(mine), "groups": order, "skew": skew, "qwen": qwen, "issues": rows},
                                                     ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main():
    root, out, cache = (Path(x) for x in sys.argv[1:4])
    domains = json.loads((root / "scripts" / "outlet-domains.json").read_text(encoding="utf-8"))["outlets"]
    paths = {key: root / "data" / f"{key}.js" for key in ("media", "stories", "storyDetail", "home")}
    media, stories, detail, home = (db.read_fixture(paths[k], k) for k in paths)
    old_first_id = stories.get("dbStoryFrom")

    # cut what make-db-fixtures.py appended (same calls as its main)
    for f in (media, stories, home):
        db.cut_issues(f)
    base_stories = db.cut_stories(stories)
    db.cut_stories(detail)
    cut = db.cut_base(media, base_stories)
    db.cut_home(home, cut)
    for f in (stories, detail):
        f["dates"] = list(media["dates"])
        for key in db.MARKERS:
            f.pop(key, None)
    if media["dates"][-1] >= FIRST:
        sys.exit(f"the base ends on {media['dates'][-1]}, after {FIRST}")

    names = [o["name"] for o in media["outlets"]]
    outlet_of = {bare(domains[n]["domain"]): k for k, n in enumerate(names) if domains.get(n, {}).get("domain")}
    new_days = db.days_between(date.fromisoformat(db.date.fromisoformat(media["dates"][-1]).isoformat()) + timedelta(days=1), date.fromisoformat(LAST))
    if new_days[0] != FIRST:
        sys.exit(f"the base does not end the day before {FIRST}")
    base_len = len(media["dates"])
    dates = media["dates"] + new_days
    at = {d: k for k, d in enumerate(dates)}
    covered = set(db.days_between(date.fromisoformat(COVER), date.fromisoformat(LAST)))

    # articles: Athens day and minute from the vector cache, topic from article_topics
    topic_of_qwen = {q: k for k, (el, v) in enumerate(MERGE.items()) for q in v[3]}
    topics_of, issue_of = {}, {}
    for line in (out / "article_topics.jsonl").open(encoding="utf-8"):
        r = json.loads(line)
        topics_of[r["id"]] = topic_of_qwen.get(r["topic"])
        issue_of[r["id"]] = (r["issue"], r["period"], r["topic"])
    unmerged = Counter(t for t in topics_of.values() if t is None)
    if unmerged:
        sys.exit(f"{sum(unmerged.values())} articles have a Qwen topic that MERGE does not list")
    arts = {}
    for line in (out / "articles.jsonl").open(encoding="utf-8"):
        r = json.loads(line)
        o = outlet_of.get(bare(r["outlet"]))
        if o is not None:
            arts[r["id"]] = {"id": r["id"], "o": o, "story": r["story"], "title": clean_title(r["title"])}
    vec = {}
    for d in db.days_between(date.fromisoformat(COVER), date.fromisoformat(LAST)):
        z = np.load(cache / f"{d}_v_mean.npz", allow_pickle=False)
        for m in json.loads(str(z["meta"])):
            a = arts.get(m["id"])
            if a is not None:
                a["day"] = athens_day(m["published_at"])
                a["min"] = minute(m["published_at"])
    arts = {i: a for i, a in arts.items() if a.get("day") in covered}

    # volume and topics
    counts = Counter((a["o"], a["day"]) for a in arts.values())
    mapped = set(outlet_of.values())
    for k in range(len(names)):
        media["outletDaily"][k] += [[counts[(k, d)], None, None, None] if k in mapped and d in covered else [None, None, None, None] for d in new_days]
    for row in media["issueDaily"]:
        row += [None] * len(new_days)
    for s in media["stories"]:
        s["daily"] += [None] * len(new_days)
    media["dates"] = dates
    media["window"] = [dates[0], LAST]
    media["updatedAt"] = UPDATED
    media["volumeFrom"] = FIRST
    media["dbCovered"] = [COVER, LAST]
    db.extend_home(home, media, cut)

    issue_base = len(media["issues"])
    topics = [{"el": el, "en": v[0], "soft": v[1], "catchAll": v[2]} for el, v in MERGE.items()]
    daily = [[0 if dates[i] in covered else None for i in range(len(dates))] for _ in topics]
    per_outlet = [[0 if k in mapped else None for k in range(len(names))] for _ in topics]
    for a in arts.values():
        t = topics_of.get(a["id"])
        if t is None:
            continue
        a["t"] = t
        daily[t][at[a["day"]]] += 1
        per_outlet[t][a["o"]] += 1
    for f in (media, home, stories):
        f["issues"] = f["issues"] + [dict(x) for x in topics]
        f["dbIssueFrom"] = issue_base
    for f in (media, home):
        f["issueDaily"] += [list(r) for r in daily]
    media["issueOutlet"] = [None] * issue_base + per_outlet
    total = Counter(a.get("t") for a in arts.values())

    # stories
    by_story = defaultdict(list)
    for a in arts.values():
        if a["story"] and not a["story"].startswith("solo-"):
            by_story[a["story"]].append(a)
    groups = {k: v for k, v in by_story.items() if len(v) >= MIN_ARTICLES}
    want = {a["id"] for v in groups.values() for a in v}
    for d in db.days_between(date.fromisoformat(COVER), date.fromisoformat(LAST)):
        z = np.load(cache / f"{d}_v_mean.npz", allow_pickle=False)
        X = z["X"]
        for row, m in zip(X, json.loads(str(z["meta"]))):
            if m["id"] in want:
                vec[m["id"]] = (row / np.linalg.norm(row)).astype(np.float16)
    built = []
    for key, members in groups.items():
        members = sorted(members, key=lambda a: (a["min"], a["id"]))
        X = np.stack([vec[a["id"]] for a in members]).astype(np.float32)
        centre = X.mean(0)
        centre /= np.linalg.norm(centre)
        core = X @ centre
        best = int(np.argmax([c if a["title"] else -2 for c, a in zip(core, members)]))
        if not members[best]["title"]:
            continue
        votes = Counter(a["t"] for a in members if "t" in a)
        topic = min(votes, key=lambda t: (-votes[t], -total[t], t)) if votes else len(MERGE) - 1
        span = at[members[-1]["day"]] - at[members[0]["day"]] + 1
        ndays = len({a["day"] for a in members})
        built.append({"arts": members, "X": X, "centre": centre, "core": core, "name": members[best]["title"], "topic": issue_base + topic,
                      "generic": ndays >= 15 and ndays >= 0.6 * span and bool(BEAT.search(members[best]["title"]))})
    built.sort(key=lambda b: (b["arts"][0]["min"], b["arts"][0]["id"]))

    first_id = max(s["id"] for s in stories["stories"]) + 1
    centres = np.stack([b["centre"] for b in built]).astype(np.float32)
    shards = {kind: [dict() for _ in range(SHARDS)] for kind in WRITE_KINDS}
    new_stories, new_detail = [], []
    for k0 in range(0, len(built), 1000):
        block = centres[k0:k0 + 1000] @ centres.T
        for kk, row in enumerate(block):
            k = k0 + kk
            b = built[k]
            sid = first_id + k
            members = b["arts"]
            cells = Counter((a["o"], at[a["day"]]) for a in members)
            per_day = Counter(at[a["day"]] for a in members)
            days = [x for d, n in sorted(per_day.items()) for x in (d, n)]
            new_stories.append({"id": sid, "el": b["name"], "issue": b["topic"], "outlets": len({o for o, _ in cells}), "generic": b["generic"], "days": days})
            new_detail.append({"id": sid, "t": [x for (o, d), n in sorted(cells.items()) for x in (o, d, n)], "f": None, "s": None, "c": None, "k": None, "p": []})
            sh = sid % SHARDS
            t0 = members[0]["min"]
            shards["story-times"][sh][str(sid)] = [t0] + [x for a in members for x in (a["o"], a["min"] - t0)]
            shards["story-titles"][sh][str(sid)] = [a["title"] for a in members]
            shards["story-core"][sh][str(sid)] = [int(round(float(c) * 1000)) for c in b["core"]]
            if len(members) <= 3000:
                S = b["X"] @ b["X"].T
                copies = []
                for i in range(1, len(members)):
                    hit = np.nonzero(S[i, :i] >= COPY_MIN)[0]
                    hit = [j for j in hit if members[j]["o"] != members[i]["o"]]
                    if hit:
                        copies += [i, int(hit[0])]
                if copies:
                    shards["story-copies"][sh][str(sid)] = copies
            related = []
            for j in np.argsort(-row)[:KEEP * 4]:
                if j == k or row[j] < STORY_MIN:
                    continue
                lit = [int(i) for i in np.nonzero(b["X"] @ centres[j] >= ARTICLE_MIN)[0]]
                if lit:
                    related.append([first_id + int(j), int(round(float(row[j]) * 1000)), lit])
                if len(related) == KEEP:
                    break
            if related:
                shards["story-related"][sh][str(sid)] = related

    stories["stories"] += new_stories
    detail["stories"] += new_detail
    media["storyDays"] += [s["days"] for s in new_stories]
    for f in (stories, detail):
        f["dates"] = dates
        for key in ("window", "updatedAt", "volumeFrom", "dbCovered"):
            f[key] = media[key]
        f["dbStoryFrom"] = first_id

    write_topic_issues(root, media, built, first_id, arts, issue_of, topics)

    drop_from = min(x for x in (old_first_id, first_id) if x is not None)
    for kind in SHARD_KINDS:
        folder = root / "data" / kind
        if not folder.exists():
            continue
        for n in range(SHARDS):
            path = folder / f"{n}.json"
            old = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
            old = {key: v for key, v in old.items() if int(key) < drop_from}
            if kind in shards:
                old.update(shards[kind][n])
            if path.exists() or old:
                path.write_text(json.dumps(old, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for key in paths:
        db.write_fixture(paths[key], key, {"media": media, "stories": stories, "storyDetail": detail, "home": home}[key])

    search_path = root / "data" / "search.js"
    search = db.read_fixture(search_path, "search")
    rows = [r for r in search["storyRows"] if r[0] < drop_from] + [[s["id"], s["el"], s["issue"], s["outlets"]] for s in new_stories if not s["generic"]]
    search["storyRows"] = sorted(rows, key=lambda r: -r[3])
    db.write_fixture(search_path, "search", search)

    sources_path = root / "data" / "sources.json"
    sources = json.loads(sources_path.read_text(encoding="utf-8"))
    sources["database"] = {
        "dump": "DigitalOcean narratives DB (ta_blepo), bge-m3 vectors", "asOf": "2026-11-25", "covered": [COVER, LAST], "dayTimeZone": "Europe/Athens",
        "outlets": f"{len(mapped)} of {len(names)}", "articles": len(arts), "stories": len(new_stories),
        "topics": f"{len(topics)} shared topics merged from two monthly Qwen 3.7 Flash lists (26 each), every article labelled",
        "method": "apotypos-research/topics-stories-octnov: daily average linkage 0.75 + join to the last 2 days at 0.86; two-level Qwen topics",
    }
    sources_path.write_text(json.dumps(sources, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")

    sizes = sorted((len(b["arts"]) for b in built), reverse=True)
    print(f"dates: {base_len} base + {len(new_days)} new, covered {COVER} .. {LAST}")
    print(f"articles: {len(arts)} of {len(mapped)} mapped outlets; per topic {[(topics[t]['el'], n) for t, n in total.most_common() if t is not None]}; no topic {total[None]}")
    print(f"stories: {len(new_stories)} from id {first_id} ({sum(s['generic'] for s in new_stories)} recurring = generic); sizes top {sizes[:5]}, median {sizes[len(sizes)//2]}")
    print(f"copies {sum(len(p) for p in shards['story-copies'])}, related {sum(len(p) for p in shards['story-related'])}")


if __name__ == "__main__":
    main()
