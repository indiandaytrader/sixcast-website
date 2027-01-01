#!/usr/bin/env python3
"""Build static SixCast blog pages + sitemap from posts.json; standard library only."""
from pathlib import Path
import datetime as dt
import html, json, math, re
from html.parser import HTMLParser
from xml.sax.saxutils import escape as xml_escape
BLOG=Path(__file__).resolve().parent
ROOT=BLOG.parent
SITE="https://sixcast.in"
CATS=["All","Cricket Overlay","OBS Studio","vMix Graphics","Live Score","Mobile Streaming","Tournament Tips"]
def e(s): return html.escape(str(s),quote=True)
class Text(HTMLParser):
    def __init__(self): super().__init__(); self.parts=[]
    def handle_data(self,data): self.parts.append(data)
def words(s):
    parser=Text(); parser.feed(s); return len(" ".join(parser.parts).split())
def minutes(p): return max(1,math.ceil(words(p["body_html"])/200))
def date(p): return dt.date.fromisoformat(p["date"]).strftime("%d %b %Y").lstrip("0")
def link(p): return "/blog/"+p["path"]
def section_header():
    return '''<a class="skip" href="#content">Skip to content</a><header class="site-header"><div class="wrap nav-wrap"><a class="brand" href="/"><img src="/apple-touch-icon.png" width="36" height="36" alt=""><span>SixCast</span></a><nav aria-label="Main navigation"><a href="/">Home</a><a href="/obs-studio.html">OBS Studio</a><a href="/mobile.html">Mobile App</a><a href="/obs.html">Templates</a><a href="/blog/" aria-current="page">Blog</a><a href="/contact.html">Contact</a></nav><a class="button nav-cta" href="/">Get SixCast Free</a></div></header>'''
def footer():
    return '''<footer class="site-footer"><div class="wrap footer-wrap"><div><a class="brand" href="/"><img src="/apple-touch-icon.png" width="32" height="32" alt="">SixCast</a><p>Every match, live like TV. Cricket overlays and live streaming graphics for all cricket. 100% free.</p></div><div><strong>Quick links</strong><a href="/">Home</a><a href="/obs-studio.html">OBS Studio</a><a href="/mobile.html">Mobile App / Download</a><a href="/blog/">Blog</a></div><div><strong>Contact</strong><a href="mailto:email@sixcast.in">email@sixcast.in</a><a href="https://wa.me/918003146070">WhatsApp +91 8003146070</a></div></div><div class="wrap credit">© 2027 SixCast</div></footer>'''
def meta(title,desc,path,image,article=None):
    url=SITE+path
    social=f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{e(url)}"><meta property="og:type" content="{"article" if article else "website"}"><meta property="og:image" content="{e(SITE+image)}"><meta property="og:site_name" content="SixCast">'
    schema=""
    if article:
        data={"@context":"https://schema.org","@type":"Article","headline":article["title"],"description":desc,"image":[SITE+image],"datePublished":article["date"],"dateModified":article["modified"],"author":{"@type":"Organization","name":article["author"],"url":SITE+"/"},"publisher":{"@type":"Organization","name":"SixCast","logo":{"@type":"ImageObject","url":SITE+"/apple-touch-icon.png"}},"mainEntityOfPage":url}
        schema='<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False).replace("<","\\u003c")+'</script>'
    return f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{e(url)}">{social}{schema}<link rel="icon" href="/apple-touch-icon.png"><link rel="stylesheet" href="/blog/blog.css"><!-- Existing SixCast analytics --><script async src="https://www.googletagmanager.com/gtag/js?id=G-GQFSDSXNHH"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag(\'js\',new Date());gtag(\'config\',\'G-GQFSDSXNHH\');</script></head>'
def img(p,hero=False):
    return f'<img src="{e(p["cover"])}" alt="{e(p["cover_alt"])}" width="960" height="540" {"fetchpriority=\"high\"" if hero else "loading=\"lazy\""} decoding="async">'
def meta_row(p): return f'<span class="post-meta"><time datetime="{e(p["date"])}">{date(p)}</time><span aria-hidden="true">·</span>{minutes(p)} min read</span>'
def card(p,featured=False):
    cat=p["categories"][0]; title=e(p["title"]); href=e(link(p))
    return f'''<article class="post-card{" featured" if featured else ""}" data-categories="{e("|".join(p["categories"]))}" data-search="{e(" ".join([p["title"],p["summary"],*p["categories"]]))}"><a class="card-image" href="{href}" tabindex="-1" aria-hidden="true">{img(p,featured)}</a><div class="card-content"><span class="eyebrow">{"FEATURED GUIDE · " if featured else ""}{e(cat)}</span><h2><a href="{href}">{title}</a></h2><p>{e(p["summary"])}</p>{meta_row(p)}<a class="read-more" href="{href}" aria-label="Read more: {title}">Read More <span aria-hidden="true">→</span></a></div></article>'''
def listing(posts):
    title="Cricket Live Streaming Guides | Free Cricket Overlays | SixCast"
    desc="Learn cricket live score overlays, OBS cricket overlay setup, vMix cricket graphics and free cricket streaming graphics for mobile and all tournaments."
    chips="".join(f'<button type="button" class="chip" data-category="{e(c)}" aria-pressed="{str(c=="All").lower()}">{e(c)}</button>' for c in CATS)
    cards="".join(card(p,i==0) for i,p in enumerate(posts))
    return meta(title,desc,"/blog/",posts[0]["cover"])+f'''<body>{section_header()}<main id="content" class="wrap"><section class="hero"><div class="eyebrow"><span class="signal"></span> THE SIXCAST PLAYBOOK</div><h1>Cricket Live Streaming <span>Guides</span></h1><p>Master free cricket overlays, live score graphics and broadcast tips for OBS Studio, vMix and mobile. Every format. Every match.</p><div class="free-label">100% FREE · NO PAYMENT NEEDED</div></section><section class="controls" aria-label="Find guides"><label class="search"><span aria-hidden="true">⌕</span><input id="blog-search" type="search" placeholder="Search cricket streaming guides…" aria-label="Search blog posts"></label><div class="chips" aria-label="Blog categories">{chips}</div></section><section aria-label="Blog posts"><div class="section-line"><span>GUIDES &amp; TUTORIALS</span><span id="result-count" role="status">{len(posts)} guides</span></div><div id="posts" class="posts">{cards}</div><p id="empty" hidden>No guides match this search. Try another keyword or category.</p></section><aside class="cta-box"><div><span class="eyebrow">FREE BROADCAST GRAPHICS</span><h2>Stream your cricket match free with SixCast</h2><p>Live score strips, player cards and cricket scoreboard overlays for OBS, vMix and mobile.</p></div><a class="button" href="/">Get SixCast Free</a></aside></main>{footer()}<script src="/blog/blog.js" defer></script></body></html>'''
def article(p,posts):
    related=''.join(f'<li><a href="{e(link(q))}">{e(q["title"])}</a></li>' for q in posts if q["path"]!=p["path"])
    return meta(p["title"]+" | SixCast",p["description"],link(p),p["cover"],p)+f'''<body>{section_header()}<main id="content" class="wrap article-wrap"><a class="back" href="/blog/">← All guides</a><article class="article"><header class="article-header"><span class="eyebrow">{e(p["categories"][0])}</span><h1>{e(p["title"])}</h1><div class="article-meta">By {e(p["author"])} · {meta_row(p)}</div></header><figure class="article-cover">{img(p,True)}<figcaption>{e(p["cover_alt"])}</figcaption></figure><div class="article-body">{p["body_html"]}</div></article><aside class="cta-box"><div><span class="eyebrow">100% FREE</span><h2>Stream your cricket match free with SixCast</h2><p>Get professional cricket graphics for all matches.</p></div><a class="button" href="/">Get SixCast Free</a></aside><section class="related"><h2>Related posts</h2><ul>{related}</ul><a href="/blog/" class="back">← Back to all guides</a></section></main>{footer()}</body></html>'''
def main():
    posts=json.loads((BLOG/"posts.json").read_text())
    assert posts and len({p["path"] for p in posts})==len(posts)
    for p in posts:
        assert re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*(?:\.html|/)",p["path"]),p["path"]
        assert set(p["categories"])<=set(CATS[1:]) and p["categories"]
        assert p["cover"].startswith("/") and not p["cover"].startswith("//")
        assert not re.search(r"<h1\b",p["body_html"],re.I)
    (BLOG/"index.html").write_text(listing(posts),encoding="utf-8")
    for p in posts:
        output=BLOG/p["path"]
        if p["path"].endswith("/"): output=output/"index.html"
        output.parent.mkdir(parents=True,exist_ok=True)
        output.write_text(article(p,posts),encoding="utf-8")
    sitemap=ROOT/"sitemap.xml"
    source=sitemap.read_text()
    # Replace only blog URL records; preserve every non-blog record verbatim.
    source=re.sub(r'(?m)^[ \t]*<url>[ \t]*<loc>https://sixcast\.in/blog/[^<]*</loc>[^\n]*?</url>[ \t]*\n', '', source)
    entries=[("/blog/",max(p["modified"] for p in posts))]+[(link(p),p["modified"]) for p in posts]
    block="".join(f"  <url><loc>{xml_escape(SITE+path)}</loc><lastmod>{last}</lastmod><changefreq>weekly</changefreq><priority>0.5</priority></url>\n" for path,last in entries)
    source=source.replace("</urlset>",block+"</urlset>")
    sitemap.write_text(source,encoding="utf-8")
if __name__=="__main__": main()
