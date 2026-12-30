#!/usr/bin/env python3
"""Global News static site builder.

Rozana update ka tareeqa (cron ke liye):
1. news.json mein articles update karo (slug, cat, catSlug, title, excerpt,
   body paragraphs, source, date, image, imageCredit, tags). Hero ke liye
   ek article par "hero": true lagao.
2. `python3 build.py` chalao — index.html, news/<slug>.html,
   category/<cat>.html aur sitemap.xml dobara ban jayenge.
3. Badli hui files GitHub repo main par publish karo.
Tasaveer: sirf free-license/public-domain (Wikimedia Commons) photos, credit +
   license ke saath. news.json image mein direct upload.wikimedia.org thumbnail
   URL rakho (Commons API imageinfo iiurlwidth=1200 ka thumburl; thumb.wikimedia.org
   ko upload.wikimedia.org se badal do, query string hata do).
   Special:FilePath redirect URL na use karo (broken nazar aata hai), aur local
   binary upload par depend na karo (GitHub connector binary push nahi karta).
   Cards hamesha clickable rahenge kyunke har card news/<slug>.html se linked hai.
"""
import json, html, os, urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
BASE = "https://waqaskalhoro.github.io/global-news-website"
CATS = [("taza", "تازہ خبر"), ("pakistan", "پاکستان"), ("dunya", "دنیا"),
        ("khel", "کھیل"), ("mausam", "موسم"), ("ai", "مصنوعی ذہانت")]
CAT_ICON = {"pakistan": "🇵🇰", "dunya": "🌍", "khel": "🏏", "mausam": "🌦️", "ai": "🤖"}
CAT_SUB = {"pakistan": "ملکی خبریں", "dunya": "عالمی خبریں",
           "khel": "کرکٹ اور مزید", "mausam": "روزانہ اپڈیٹ", "ai": "اے آئی اور ٹیکنالوجی"}

with open(os.path.join(ROOT, "news.json"), encoding="utf-8") as f:
    DATA = json.load(f)
ARTICLES = DATA["articles"]
UPDATED = DATA.get("updated", "")
HERO = next((a for a in ARTICLES if a.get("hero")), ARTICLES[0])
OTHERS = [a for a in ARTICLES if a is not HERO]

def e(s): return html.escape(str(s), quote=True)

def img_src(a, prefix=""):
    # External direct upload.wikimedia.org URL waisa hi; local path ho to
    # depth ke mutabiq prefix ke saath.
    img = a["image"]
    return img if img.startswith("http") else prefix + img

def og_img(a):
    img = a["image"]
    return img if img.startswith("http") else BASE + "/" + img

def header(prefix="", active=""):
    nav = "".join(
        f'<a class="{"active" if slug == active else ""}" href="{prefix}category/{slug}.html">{name}</a>'
        for slug, name in CATS)
    return f"""<header class="topbar"><div class="wrap topbar-in">
<span id="today">گلوبل نیوز</span>
<span class="live"><span class="dot"></span>لائیو اپڈیٹس</span>
<span class="lang-switch" aria-label="زبان منتخب کریں"><button data-lang="ur">اردو</button><button data-lang="en">English</button><button data-lang="sd">سنڌي</button><button data-lang="ar">العربية</button></span>
<div id="google_translate_element" hidden></div></div></header>
<header class="masthead"><div class="wrap mast-in">
<a class="logo" href="{prefix}index.html">
<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#0b3d91"/><path d="M4 32h56M32 4c10 8 10 48 0 56M32 4c-10 8-10 48 0 56" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M8 18h48M8 46h48" stroke="#e63946" stroke-width="3"/></svg>
<span><strong>گلوبل نیوز</strong><small>GLOBAL NEWS • بریکنگ نیوز • لائیو اپڈیٹس</small></span></a>
<div class="search"><input id="q" type="search" placeholder="خبر تلاش کریں…" aria-label="خبر تلاش کریں"></div>
</div></header>
<nav class="nav"><div class="wrap nav-in">{nav}</div></nav>"""

def ticker(prefix=""):
    items = " &nbsp;•&nbsp; ".join(
        f'<a href="{prefix}news/{a["slug"]}.html">{e(a["title"])}</a>'
        for a in ARTICLES[:5])
    return f"""<div class="ticker"><div class="wrap ticker-in"><b>بریکنگ نیوز</b>
<div class="ticker-track"><span>{items}</span></div></div></div>"""

def footer(prefix=""):
    nav = "".join(f'<a href="{prefix}category/{s}.html">{n}</a>' for s, n in CATS)
    return f"""<footer><div class="wrap foot">
<div><strong>گلوبل نیوز</strong><p>اردو میں تازہ خبریں — ہر خبر، ہر لمحہ۔</p></div>
<nav>{nav}</nav>
<nav><a href="{prefix}about.html">ہمارے بارے میں</a><a href="{prefix}contact.html">رابطہ کریں</a><a href="{prefix}privacy.html">پرائیویسی پالیسی</a><a href="{prefix}terms.html">شرائط و ضوابط</a></nav>
<small>© <span id="year"></span> گلوبل نیوز — خبریں مستند ذرائع سے، ہر خبر کے ساتھ ماخذ درج ہے۔ آخری اپڈیٹ: {e(UPDATED)}</small>
</div></footer>
<script src="{prefix}script.js?v=1798658435"></script></body></html>"""

def head(title, desc, prefix="", canonical="", og_image=""):
    og = f'<meta property="og:image" content="{e(og_image)}">' if og_image else ""
    can = f'<link rel="canonical" href="{e(canonical)}">' if canonical else ""
    return f"""<!DOCTYPE html>
<html lang="ur" dir="rtl"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="index, follow">{can}
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="article"><meta property="og:locale" content="ur_PK">{og}
<link rel="stylesheet" href="{prefix}style.css?v=1798658435"></head><body>"""

def card(a, prefix=""):
    search = e(a["cat"] + " " + a["title"] + " " + a["excerpt"] + " " + " ".join(a.get("tags", [])))
    return f"""<article class="card" data-search="{search}">
<a class="thumb" href="{prefix}news/{a['slug']}.html"><img src="{e(img_src(a, prefix))}" alt="{e(a['title'])}" loading="lazy"><span class="tag">{e(a['cat'])}</span></a>
<div class="body"><h3><a href="{prefix}news/{a['slug']}.html">{e(a['title'])}</a></h3>
<p>{e(a['excerpt'])}</p>
<div class="meta"><span>ماخذ: {e(a['source'])} — {e(a['date'])}</span>
<a class="read" href="{prefix}news/{a['slug']}.html">مزید پڑھیں ←</a></div></div></article>"""

def related(a, prefix="../"):
    rel = [x for x in ARTICLES if x is not a and x["catSlug"] == a["catSlug"]]
    rel += [x for x in ARTICLES if x is not a and x not in rel]
    rel = rel[:3]
    cards = "\n".join(card(x, prefix) for x in rel)
    return f"""<section><div class="sec-head"><h2>متعلقہ خبریں</h2>
<a href="{prefix}category/{a['catSlug']}.html">{e(a['cat'])} کی تمام خبریں ←</a></div>
<div class="grid">{cards}</div></section>"""

# ---------- homepage ----------
headlines = "\n".join(
    f'<a class="side-story" href="news/{a["slug"]}.html"><img src="{e(img_src(a))}" alt="{e(a["title"])}" loading="lazy"><span class="tag">{e(a["cat"])}</span><h3>{e(a["title"])}</h3></a>'
    for a in OTHERS[:4])
most_read = "\n".join(
    f'<li><a href="news/{a["slug"]}.html"><b>{i}</b><img src="{e(img_src(a))}" alt="" loading="lazy"><span>{e(a["title"])}</span></a></li>'
    for i, a in enumerate(ARTICLES[:5], 1))
sections = ""
for slug, name in CATS[1:]:
    arts = [a for a in ARTICLES if a["catSlug"] == slug]
    if not arts:
        continue
    sections += f"""<section id="{slug}"><div class="sec-head"><h2>{name}</h2>
<a href="category/{slug}.html">تمام خبریں ←</a></div>
<div class="grid">{''.join(card(a) for a in arts)}</div></section>"""
cats_tiles = "".join(
    f'<a href="category/{s}.html">{CAT_ICON[s]}<b>{n}</b><small>{CAT_SUB[s]}</small></a>'
    for s, n in CATS[1:])
index = head("گلوبل نیوز | Global News — اردو میں تازہ خبریں",
             "گلوبل نیوز — اردو میں تازہ خبریں: پاکستان، دنیا، کھیل اور موسم کی اہم سرخیاں مستند ذرائع سے، ہر خبر کے ساتھ ماخذ درج۔",
             canonical=BASE + "/", og_image=og_img(HERO))
index += header(active="taza") + ticker()
index += """<div class="wrap"><section class="live-strip" aria-label="لائیو معلومات">
<div><span>🌦️ کراچی موسم</span><b id="liveWeather">لوڈ ہو رہا ہے…</b></div>
<div><span>💵 ڈالر</span><b id="liveDollar">لوڈ ہو رہا ہے…</b></div>
<div><span>🕌 اگلی نماز (کراچی)</span><b id="livePrayer">لوڈ ہو رہا ہے…</b></div>
<div><span>🏏 کرکٹ</span><b><a href="category/khel.html">کھیل کی تازہ خبریں ←</a></b></div>
</section><section class="wx-cities"><h2>🌦️ پاکستان کے بڑے شہروں کا موسم</h2><div class="wx-grid"><div><span>کراچی</span><b class="wx-city" data-lat="24.86" data-lon="67.0">…</b></div><div><span>حیدرآباد</span><b class="wx-city" data-lat="25.38" data-lon="68.37">…</b></div><div><span>سکھر</span><b class="wx-city" data-lat="27.7" data-lon="68.86">…</b></div><div><span>لاہور</span><b class="wx-city" data-lat="31.55" data-lon="74.34">…</b></div><div><span>فیصل آباد</span><b class="wx-city" data-lat="31.42" data-lon="73.08">…</b></div><div><span>گوجرانوالہ</span><b class="wx-city" data-lat="32.19" data-lon="74.19">…</b></div><div><span>سیالکوٹ</span><b class="wx-city" data-lat="32.49" data-lon="74.52">…</b></div><div><span>راولپنڈی</span><b class="wx-city" data-lat="33.6" data-lon="73.04">…</b></div><div><span>اسلام آباد</span><b class="wx-city" data-lat="33.73" data-lon="73.09">…</b></div><div><span>ملتان</span><b class="wx-city" data-lat="30.16" data-lon="71.52">…</b></div><div><span>پشاور</span><b class="wx-city" data-lat="34.01" data-lon="71.58">…</b></div><div><span>کوئٹہ</span><b class="wx-city" data-lat="30.18" data-lon="66.98">…</b></div></div></section></div>"""
index += f"""<main class="wrap">
<section class="hero" id="taza">
<article class="hero-main">
<img src="{e(img_src(HERO))}" alt="{e(HERO['title'])}">
<div class="hero-overlay"><span class="tag red">تازہ خبر</span>
<h1><a href="news/{HERO['slug']}.html">{e(HERO['title'])}</a></h1>
<p>{e(HERO['excerpt'])}</p>
<p><small>ماخذ: {e(HERO['source'])} — {e(HERO['date'])}</small></p>
<a class="btn" href="news/{HERO['slug']}.html">مکمل خبر پڑھیں ←</a></div></article>
<aside class="hero-side-grid">{headlines}</aside>
</section>
<div class="layout-main">
<div class="layout-content">
<section id="cards"><div class="sec-head"><h2>تازہ ترین خبریں</h2><span>اپڈیٹ: {e(UPDATED)}</span></div>
<div class="grid">{''.join(card(a) for a in OTHERS)}</div>
<p class="empty" id="empty" hidden>کوئی خبر نہیں ملی۔</p></section>
</div>
<aside class="sidebar">
<div class="side-box"><h2>سب سے زیادہ پڑھی جانے والی</h2><ol class="most-read">{most_read}</ol></div>
<div class="side-box promo"><h2>گلوبل نیوز</h2><p>پاکستان، دنیا، کھیل اور موسم کی تازہ ترین اردو خبریں، ہر روز مستند ذرائع سے۔</p><a class="btn" href="about.html">ہمارے بارے میں</a></div>
</aside>
</div>
{sections}
<section class="cats">{cats_tiles}</section>
</main>""" + footer()
with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
    f.write(index)

# ---------- article pages ----------
os.makedirs(os.path.join(ROOT, "news"), exist_ok=True)
for a in ARTICLES:
    url = f"{BASE}/news/{a['slug']}.html"
    share_text = urllib.parse.quote(a["title"])
    share_url = urllib.parse.quote(url, safe="")
    body = "\n".join(f"<p>{e(p)}</p>" for p in a["body"])
    tags = "".join(f"<span>#{e(t)}</span>" for t in a.get("tags", []))
    page = head(f"{a['title']} | گلوبل نیوز", a["excerpt"], prefix="../",
                canonical=url, og_image=og_img(a))
    page += header(prefix="../", active=a["catSlug"]) + ticker("../")
    page += f"""<main class="wrap">
<nav class="breadcrumb"><a href="../index.html">ہوم</a> ←
<a href="../category/{a['catSlug']}.html">{e(a['cat'])}</a> ← {e(a['title'])}</nav>
<article class="article">
<span class="tag red">{e(a['cat'])}</span>
<h1>{e(a['title'])}</h1>
<p class="lead">{e(a['excerpt'])}</p>
<div class="meta-bar"><span>✍️ گلوبل نیوز ڈیسک</span>
<span>📅 {e(a['date'])}</span><span>📰 ماخذ: {e(a['source'])}</span></div>
<figure><img src="{e(img_src(a, '../'))}" alt="{e(a['title'])}">
<figcaption>{e(a['imageCredit'])} — <a href="{e(a['imagePage'])}" target="_blank" rel="noopener">اصل تصویر دیکھیں</a></figcaption></figure>
{body}
<p><strong>ماخذ: {e(a['source'])} — {e(a['date'])}</strong></p>
<div class="tags">{tags}</div>
<div class="share"><strong>خبر شیئر کریں:</strong>
<a class="wa" target="_blank" rel="noopener" href="https://wa.me/?text={share_text}%20{share_url}">واٹس ایپ</a>
<a class="fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u={share_url}">فیس بک</a>
<a class="x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text={share_text}&url={share_url}">ایکس</a>
<button class="copy" id="copyLink" type="button">لنک کاپی کریں</button></div>
</article>
{related(a)}
</main>""" + footer("../")
    with open(os.path.join(ROOT, "news", a["slug"] + ".html"), "w", encoding="utf-8") as f:
        f.write(page)

# ---------- category pages ----------
os.makedirs(os.path.join(ROOT, "category"), exist_ok=True)
for slug, name in CATS:
    arts = ARTICLES if slug == "taza" else [a for a in ARTICLES if a["catSlug"] == slug]
    page = head(f"{name} کی خبریں | گلوبل نیوز",
                f"گلوبل نیوز — {name} کی تازہ ترین اردو خبریں مستند ذرائع سے۔",
                prefix="../", canonical=f"{BASE}/category/{slug}.html")
    page += header(prefix="../", active=slug) + ticker("../")
    grid = "".join(card(a, "../") for a in arts) or '<p class="empty">اس شعبے میں فی الحال کوئی خبر نہیں۔</p>'
    page += f"""<main class="wrap">
<nav class="breadcrumb"><a href="../index.html">ہوم</a> ← {name}</nav>
<section><div class="sec-head"><h2>{name}</h2><span>اپڈیٹ: {e(UPDATED)}</span></div>
<div class="grid">{grid}</div>
<p class="empty" id="empty" hidden>کوئی خبر نہیں ملی۔</p></section>
</main>""" + footer("../")
    with open(os.path.join(ROOT, "category", slug + ".html"), "w", encoding="utf-8") as f:
        f.write(page)

# ---------- sitemap ----------
urls = ["/", "/about.html", "/contact.html", "/privacy.html", "/terms.html"]
urls += [f"/category/{s}.html" for s, _ in CATS]
urls += [f"/news/{a['slug']}.html" for a in ARTICLES]
sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
sitemap += "\n".join(f"  <url><loc>{BASE}{u}</loc><changefreq>daily</changefreq></url>" for u in urls)
sitemap += "\n</urlset>\n"
with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
    f.write(sitemap)

print(f"Built: index.html, {len(ARTICLES)} article pages, {len(CATS)} category pages, sitemap.xml ({len(urls)} urls)")
