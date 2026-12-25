"""Save pinned GitHub repos and the latest Medium posts into data/."""
import html
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

FEED = "https://medium.com/feed/@ssharanyab"

request = urllib.request.Request(FEED, headers={"User-Agent": "Mozilla/5.0 (feed reader)"})
with urllib.request.urlopen(request, timeout=30) as response:
    root = ET.fromstring(response.read())

posts = []
for item in root.iter("item"):
    content = item.findtext("{http://purl.org/rss/1.0/modules/content/}encoded") or item.findtext("description") or ""
    paragraphs = re.findall(r"<p[^>]*>(.*?)</p>", content, re.S)
    text = " ".join(html.unescape(re.sub(r"<[^>]+>", "", " ".join(paragraphs))).split())
    posts.append({
        "title": item.findtext("title"),
        "url": item.findtext("link").split("?")[0],
        "date": parsedate_to_datetime(item.findtext("pubDate")).isoformat(),
        "summary": text[:160].rsplit(" ", 1)[0] + "…" if len(text) > 160 else text,
    })



def save(path, items):
    if not items:  # keep the old file rather than blanking the site
        raise SystemExit(f"Nothing found for {path}; not overwriting")
    with open(path, "w", encoding="utf-8") as file:
        json.dump(items, file, ensure_ascii=False, indent=2)
    print(f"Saved {len(items)} items to {path}")


def clean(match):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", match[1])).split()) if match else ""


def pinned():
    request = urllib.request.Request("https://github.com/ssharanyab", headers={"User-Agent": "feed reader"})
    with urllib.request.urlopen(request, timeout=30) as response:
        page = response.read().decode("utf-8")
    repos = []
    for block in re.findall(r'<div class="pinned-item-list-item-content">(.*?)</li>', page, re.S):
        link = re.search(r'href="(/[^"]+)"', block)[1]
        repos.append({
            "name": link.rsplit("/", 1)[-1],
            "url": "https://github.com" + link,
            "description": clean(re.search(r'<p class="pinned-item-desc[^>]*>(.*?)</p>', block, re.S)),
            "language": clean(re.search(r'itemprop="programmingLanguage">(.*?)</span>', block, re.S)),
        })
    return repos


save("data/medium.json", posts[:3])
save("data/github.json", pinned())
