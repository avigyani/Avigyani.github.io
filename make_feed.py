#!/usr/bin/env python3
"""RSS 2.0 feed of poems with images, for Pinterest auto-publish.
Run after adding a poem, then push feed.xml. Pinterest reads
<enclosure>/<media:content> per item; title/description become the Pin."""
import glob, html, re, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path

ROOT = Path(__file__).parent
BASE = "https://avigyani.com/"

def meta(s, prop):
    m = re.search(rf'{prop}"[^>]*content="([^"]*)"', s) or re.search(rf'content="([^"]*)"[^>]*{prop}"', s)
    return html.unescape(m.group(1)).strip() if m else ""

# Extra pages that are not *-kavana/poem-* but should still Pin
# (filename, pubDate) — full-work rule: new page = feed + llms + sitemap + IndexNow.
EXTRA = [("badukida-hanigalu-quotes.html", "2026-12-15"), ("bagada-mandi-kathe.html", "2026-12-15")]

items = []
for f in sorted(glob.glob(str(ROOT / "*-kavana.html")) + glob.glob(str(ROOT / "poem-*.html"))
                + [str(ROOT / name) for name, _ in EXTRA]):
    s = Path(f).read_text(encoding="utf-8", errors="ignore")
    name = Path(f).name
    # Library stays hidden until AdSense approval: never Pin it.
    # Skip library pages and any noindex page.
    if name.startswith("library-") or re.search(r'name="robots"[^>]*noindex', s):
        continue
    title = html.unescape(re.search(r"<title>([^<]*)</title>", s).group(1)).strip()
    desc = meta(s, 'name="description') or title
    img = meta(s, 'property="og:image') or BASE + "Assets/og-share.jpg"
    d = re.search(r'datePublished":"(\d{4}-\d{2}-\d{2})', s)
    extra_date = dict(EXTRA).get(name)
    if extra_date:
        date = datetime.fromisoformat(extra_date).replace(tzinfo=timezone.utc)
    elif d:
        date = datetime.fromisoformat(d.group(1)).replace(tzinfo=timezone.utc)
    else:
        date = datetime(2026, 11, 27, tzinfo=timezone.utc)
    items.append((date, title[:100], BASE + name, desc[:500], img))
items.sort(key=lambda x: x[0], reverse=True)

esc = lambda t: html.escape(t, quote=True)
now = format_datetime(datetime.now(timezone.utc))
out = ['<?xml version="1.0" encoding="UTF-8"?>',
 '<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">',
 '<channel>',
 '<title>ಅವಿಜ್ಞಾನಿ — ಕನ್ನಡ ಕವನಗಳು | Avigyani Kannada Poems</title>',
 f'<link>{BASE}</link>',
 '<description>ಅವಿಜ್ಞಾನಿ ಅವರ ಕನ್ನಡ ಕವನಗಳು, ಚಿತ್ರಗಳೊಂದಿಗೆ. Kannada poems by Avigyani with images.</description>',
 '<language>kn</language>',
 f'<lastBuildDate>{now}</lastBuildDate>',
 f'<atom:link href="{BASE}feed.xml" rel="self" type="application/rss+xml"/>',
 f'<image><url>{BASE}Assets/og-share.jpg</url><title>ಅವಿಜ್ಞಾನಿ</title><link>{BASE}</link></image>']
for date, title, link, desc, img in items:
    mime = "image/png" if img.lower().endswith(".png") else "image/jpeg"
    out += ['<item>',
     f'<title>{esc(title)}</title>',
     f'<link>{esc(link)}</link>',
     f'<guid isPermaLink="true">{esc(link)}</guid>',
     f'<pubDate>{format_datetime(date)}</pubDate>',
     f'<description>{esc(desc)}</description>',
     f'<enclosure url="{esc(img)}" type="{mime}"/>',
     f'<media:content url="{esc(img)}" medium="image" type="{mime}"/>',
     f'<media:thumbnail url="{esc(img)}"/>',
     '</item>']
out += ['</channel>', '</rss>', '']
(ROOT / "feed.xml").write_text("\n".join(out), encoding="utf-8")
ET.parse(ROOT / "feed.xml")  # validate XML
print(f"feed.xml: {len(items)} items, valid XML")
