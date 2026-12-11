#!/usr/bin/env python3
"""Scarica i titoli dai feed RSS e scrive data/news.json per la topbar di bt1.it.
Solo libreria standard. Se un feed non risponde, tiene i titoli precedenti di quella testata."""
import json, os, sys, time, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

FEEDS = [
    ("NYT", ["https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml"]),
    ("CNN", ["http://rss.cnn.com/rss/edition.rss", "http://rss.cnn.com/rss/cnn_topstories.rss",
             "http://rss.cnn.com/rss/edition_world.rss"]),
    ("BBC", ["https://feeds.bbci.co.uk/news/world/rss.xml"]),
    ("Corriere", ["https://xml2.corriereobjects.it/rss/homepage.xml", "https://www.corriere.it/rss/homepage.xml",
                  "https://xml2.corriereobjects.it/rss/primo_piano.xml"]),
]
PER_SOURCE = 6
MAX_AGE_DAYS = 3
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "news.json")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (bt1.it news ticker)"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read()


def parse(raw, source):
    root = ET.fromstring(raw)
    out = []
    now = time.time()
    for it in root.iter("item"):
        title = (it.findtext("title") or "").strip()
        link = (it.findtext("link") or "").strip()
        if not title or not link.startswith("http"):
            continue
        pub = it.findtext("pubDate")
        try:
            ts = parsedate_to_datetime(pub).timestamp()
        except Exception:
            continue
        if now - ts > MAX_AGE_DAYS * 86400:
            continue
        out.append({"s": source, "t": " ".join(title.split()), "u": link, "d": int(ts)})
        if len(out) >= PER_SOURCE:
            break
    return out


def main():
    try:
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f).get("items", [])
    except Exception:
        old = []

    per = []
    for name, urls in FEEDS:
        items = []
        for url in urls:
            try:
                raw = fetch(url)
                items = parse(raw, name)
                print(f"{name}: {len(items)} titoli recenti da {url}")
                if not items:
                    i0 = raw.find(b"<item")
                    print("   primo item:", raw[i0:i0 + 700], file=sys.stderr)
            except Exception as e:
                print(f"{name}: errore {e} su {url}", file=sys.stderr)
            if items:
                break
        if not items:
            items = [x for x in old if x.get("s") == name
                     and time.time() - x.get("d", 0) < MAX_AGE_DAYS * 86400]
        per.append(items)

    merged = []
    for i in range(PER_SOURCE):
        for lst in per:
            if i < len(lst):
                merged.append(lst[i])

    if not merged:
        print("Nessun titolo: file non modificato", file=sys.stderr)
        return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"updated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "items": merged},
                  f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
