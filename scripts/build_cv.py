#!/usr/bin/env python3
"""Build the CV pages from cv-data/*.json (standard library only).

    python3 scripts/build_cv.py

Writes:
  cv/index.html          /cv               (choose a profile; two animated cards)
  cv/cybersecurity.html  /cv/cybersecurity (from cv-data/cybersecurity.json)
  cv/software.html       /cv/software      (from cv-data/software.json)

The site header and footer are copied from index.html, so the CV pages always match the homepage.
CV text lives only in the JSON files; edit those, then run this script again.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION = "20261215"  # keep in step with the ?v= value in index.html
esc = lambda s: html.escape(s, quote=True)

home = (ROOT / "index.html").read_text(encoding="utf-8")


def grab(start, end):
    a = home.index(start)
    b = home.index(end, a) + len(end)
    return home[a:b]


# Header and footer from the homepage; in-page links point back to the homepage sections.
HEADER = grab('<header class="topbar" id="top">', "</header>")
HEADER = re.sub(r'href="#(home|about|skills|projects|journey|contact)"', r'href="/#\1"', HEADER)
FOOTER = grab('<footer class="footer">', "</footer>").replace('href="#home"', 'href="/"')
THEME_SCRIPT = grab("  <script>\n    (function () {\n      var d = document.documentElement", "</script>")

ICONS = {
    "email": '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
    "linkedin": '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.4v.1M12 17v-6.5M12 13.2c0-1.6 1-2.8 2.4-2.8s2.1 1 2.1 2.7V17"/></svg>',
    "github": '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    "pin": '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    "back": '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    "download": '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    "arrow": '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
}


def page(title, description, body, extra_js=""):
    return f"""<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
  <!-- CV pages are kept out of search engines (see also X-Robots-Tag in vercel.json) -->
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#050505">
  <meta name="color-scheme" content="dark">
{THEME_SCRIPT}
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="preload" href="/assets/fonts/sora-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/dm-sans-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/styles.css?v={VERSION}">
  <link rel="stylesheet" href="/css/cv.css?v={VERSION}">
  <script src="/js/main.js?v={VERSION}" defer></script>{extra_js}
</head>
<body class="cv-body">
  <a class="skip-link" href="#main">Skip to content</a>

  {HEADER}

  <main id="main" class="cvpage">
{body}
  </main>

  {FOOTER}
</body>
</html>
"""


def link_list(links):
    parts = []
    for l in links:
        label = f'<span class="cvproj__linklabel">{esc(l["label"])}:</span> '
        if l.get("href"):
            parts.append(f'{label}<a href="{esc(l["href"])}" target="_blank" rel="noopener noreferrer">{esc(l["text"])}<span class="sr-only"> (opens in a new tab)</span></a>')
        else:
            parts.append(f'{label}<span>{esc(l["text"])}</span>')
    return '<p class="cvproj__links">' + ' <span aria-hidden="true">·</span> '.join(parts) + "</p>"


def lead_bullet(text):
    """'Networking: TCP/IP, ...' -> bold lead + rest (same words, same order)."""
    if ": " in text:
        lead, rest = text.split(": ", 1)
        return f"<strong>{esc(lead)}:</strong> {esc(rest)}"
    return esc(text)


def render_section(sec):
    t = sec["type"]
    sid = "cv-" + re.sub(r"[^a-z]+", "-", sec["title"].lower()).strip("-")
    out = [f'      <section class="cvsec cvsec--{t}" aria-labelledby="{sid}">',
           f'        <h2 class="cvsec__title" id="{sid}">{esc(sec["title"])}</h2>']
    if t == "text":
        out.append(f'        <p class="cvsec__text">{esc(sec["text"])}</p>')
    elif t == "bullets":
        out.append('        <ul class="cvlist">')
        out += [f"          <li>{lead_bullet(i)}</li>" for i in sec["items"]]
        out.append("        </ul>")
    elif t == "projects":
        out.append('        <div class="cvprojects">')
        for p in sec["items"]:
            out.append('          <article class="cvproj">')
            out.append(f'            <h3 class="cvproj__title">{esc(p["title"])} <span class="cvproj__dash">—</span> <span class="cvproj__sub">{esc(p["subtitle"])}</span></h3>')
            if p.get("linksBefore"):
                out.append("            " + link_list(p["linksBefore"]))
            out.append('            <ul class="cvlist">')
            out += [f"              <li>{esc(b)}</li>" for b in p["bullets"]]
            out.append("            </ul>")
            if p.get("linksAfter"):
                out.append("            " + link_list(p["linksAfter"]))
            out.append("          </article>")
        out.append("        </div>")
    elif t == "education":
        out.append('        <ol class="cvtimeline">')
        for e in sec["items"]:
            out.append('          <li class="cvtimeline__item">')
            out.append(f'            <div class="cvtimeline__top"><h3 class="cvtimeline__degree">{esc(e["degree"])}</h3><p class="cvtimeline__dates">{esc(e["dates"])}</p></div>')
            out.append(f'            <p class="cvtimeline__school">{esc(e["school"])} <span aria-hidden="true">·</span> {esc(e["place"])}</p>')
            if e.get("bullets"):
                out.append('            <ul class="cvlist">')
                out += [f"              <li>{lead_bullet(b)}</li>" for b in e["bullets"]]
                out.append("            </ul>")
            out.append("          </li>")
        out.append("        </ol>")
    elif t == "skills":
        out.append('        <div class="cvskills">')
        for col in sec["columns"]:
            out.append('          <div class="cvskills__col">')
            for g in col:
                out.append('            <div class="cvskills__group">')
                out.append(f'              <h3 class="cvskills__name">{esc(g["group"])}</h3>')
                out.append('              <ul class="cvchips">' + "".join(f"<li>{esc(i)}</li>" for i in g["items"]) + "</ul>")
                if g.get("note"):
                    out.append(f'              <p class="cvskills__note">{esc(g["note"])}</p>')
                out.append("            </div>")
            out.append("          </div>")
        out.append("        </div>")
    elif t == "languages":
        out.append('        <ul class="cvlangs">')
        out += [f'          <li><span class="cvlangs__name">{esc(l["name"])}</span><span class="cvlangs__level">{esc(l["level"])}</span></li>' for l in sec["items"]]
        out.append("        </ul>")
    out.append("      </section>")
    return "\n".join(out)


def cv_page(d):
    contacts = "\n".join(
        f'            <li><a href="{esc(c["href"])}"{"" if c["kind"] == "email" else " target=\"_blank\" rel=\"noopener noreferrer\""}>{ICONS[c["kind"]]}<span>{esc(c["text"])}</span>{"" if c["kind"] == "email" else "<span class=\"sr-only\"> (opens in a new tab)</span>"}</a></li>'
        for c in d["contacts"])
    sections = "\n".join(render_section(s) for s in d["sections"])
    body = f"""    <div class="container">
      <p class="cvback"><a class="cvback__link" href="/cv">{ICONS["back"]}<span>Back to CV selection</span></a></p>

      <header class="cvhero">
        <div class="cvhero__text">
          <h1 class="cvhero__title">{esc(d["careerTitle"])}</h1>
          <p class="cvhero__name">{esc(d["name"])}</p>
          <p class="cvhero__intro">{esc(d["intro"])}</p>
        </div>
        <div class="cvhero__download">
          <a class="btn btn--primary" href="{esc(d["download"]["href"])}" download="{esc(d["download"]["filename"])}">{ICONS["download"]}Download Complete CV</a>
          <p class="cvhero__note">Includes contact details.</p>
        </div>
      </header>

      <!-- CV content below is generated from cv-data/{d["slug"]}.json; edit that file, then run scripts/build_cv.py -->
      <article class="cvdoc" aria-label="CV of {esc(d["name"])}">
        <header class="cvdoc__head">
          <img class="cvdoc__photo" src="/assets/cv/cv-portrait.webp" width="263" height="350" alt="Portrait of Akshit Rohilla" decoding="async">
          <div class="cvdoc__id">
            <p class="cvdoc__name">{esc(d["name"])}</p>
            <p class="cvdoc__headline">{esc(d["headline"])}</p>
            <p class="cvdoc__location">{ICONS["pin"]}<span>{esc(d["location"])}</span></p>
            <p class="cvdoc__tagline">{esc(d["tagline"])}</p>
            <ul class="cvdoc__contacts" aria-label="Contact">
{contacts}
            </ul>
          </div>
        </header>
{sections}
      </article>
    </div>
"""
    return page(f'{d["careerTitle"]} · CV · {d["name"]}', d["intro"], body)


def select_page():
    scene_net = (ROOT / "scripts" / "cv-scene-network.svg").read_text(encoding="utf-8").strip()
    scene_code = (ROOT / "scripts" / "cv-scene-code.svg").read_text(encoding="utf-8").strip()

    def card(slug, title, text, svg):
        return f"""        <article class="cvcard reveal-in">
          <div class="cvcard__scene">
            {svg}
          </div>
          <div class="cvcard__body">
            <h2 class="cvcard__title">{esc(title)}</h2>
            <p class="cvcard__text">{esc(text)}</p>
            <a class="cvcard__btn" href="/cv/{slug}" aria-label="View CV: {esc(title)}">View CV{ICONS["arrow"]}</a>
          </div>
        </article>"""

    body = f"""    <div class="container">
      <p class="cvback"><a class="cvback__link" href="/">{ICONS["back"]}<span>Back to portfolio</span></a></p>
      <header class="cvselect__head">
        <h1 class="cvselect__title">Two Areas of Focus</h1>
        <p class="cvhero__intro">Explore my academic background, technical skills and projects across two areas of focus.</p>
      </header>
      <div class="cvcards">
{card("cybersecurity", "Cybersecurity & IT Networking", "Explore my background in Cybersecurity, IT Networking, Linux and Python.", scene_net)}
{card("software", "Software & Web Development", "Explore my background in programming, software engineering, web development and technical projects.", scene_code)}
      </div>
    </div>
"""
    return page("Choose a CV · Akshit Rohilla", "Akshit Rohilla's CV across two areas of focus: Cybersecurity & IT Networking, and Software & Web Development.",
                body, f'\n  <script src="/js/cv.js?v={VERSION}" defer></script>')


def main():
    out = ROOT / "cv"
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(select_page(), encoding="utf-8")
    for slug in ("cybersecurity", "software"):
        d = json.loads((ROOT / "cv-data" / f"{slug}.json").read_text(encoding="utf-8"))
        (out / f"{slug}.html").write_text(cv_page(d), encoding="utf-8")
    print("wrote cv/index.html, cv/cybersecurity.html, cv/software.html")


if __name__ == "__main__":
    main()
