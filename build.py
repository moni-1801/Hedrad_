#!/usr/bin/env python3
"""Generates the Hedrad site. Edit the content here, then run: python3 build.py"""
import re
from pathlib import Path
from time import time

ROOT = Path(__file__).parent
BUNDLE_VERSION = int(time())
EMAIL = "connect@hedrad.in"
WHATSAPP = "919620113377"  # country code + number, digits only
ADDRESS = "Bengaluru, India"  # TODO: full registered address (to be supplied)

NAV = [("index", "Home"), ("solutions", "Solutions"), ("technology", "Technology"),
       ("projects", "Projects"), ("about", "About")]
SOL_MENU = [
    ("buildings", "Buildings &amp; Spaces"),
    ("interiors", "Interiors"),
    ("airpad", "Products"),
    ("packaging", "Other Applications"),
]

ICONS = {
    "leaf": '<path d="M5 19C5 9 11 5 20 4c0 10-5 15-13 14"/><path d="M5 20c2-5 6-9 10-11"/>',
    "layers": '<path d="M12 4 3 9l9 5 9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    "cubes": '<path d="m12 3 4 2.3v4.6L12 12 8 9.9V5.3zM7 12l4 2.3v4.6L7 21l-4-2.1v-4.6zM17 12l4 2.3v4.6L17 21l-4-2.1v-4.6z"/>',
    "home": '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
    "chair": '<path d="M7 4h10v9H7z"/><path d="M5 13h14M7 13v8M17 13v8"/>',
    "box": '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    "cap": '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
    "pin": '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    "mail": '<path d="M3 6h18v12H3z"/><path d="m3 7 9 7 9-7"/>',
    "doc": '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    "brief": '<path d="M17 11V3H4v18h9"/><path d="M7 7h7M7 11h6M7 15h3"/><path d="m13.5 18.5 6-6 2 2-6 6-2.7.7z"/>',
    "truck": '<path d="M7 6h8v11H9.5M7 17H6.5"/><path d="M15 9h4l3 4v4h-1.5M15.5 17H15"/><circle cx="8" cy="17.5" r="1.8"/><circle cx="18.5" cy="17.5" r="1.8"/><path d="M1 9h4M2 12h3M1 15h3"/>',
    "grid": '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    "sliders": '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    "drop": '<path d="M12 3S6.5 9.5 6.5 14a5.5 5.5 0 0 0 11 0C17.5 9.5 12 3 12 3Z"/>',
    "flame": '<path d="M12 22a7 7 0 0 0 7-7c0-3.5-2.5-6-4-7-.2 2-1.2 3-2 3.5C13 7 11 4 8.5 2 9 6 6 9 5 12a7 7 0 0 0 7 10Z"/><path d="M12 22a3 3 0 0 0 3-3c0-1.5-1-2.5-2-3-.2 1-1 1.5-1.5 2C11 17 10.5 16 10 15a4 4 0 0 0-1 4 3 3 0 0 0 3 3Z"/>',
    "bug": '<path d="M12 8a4 4 0 0 0-4 4v5a4 4 0 0 0 8 0v-5a4 4 0 0 0-4-4z"/><path d="m9 8-2-3m8 3 2-3M5 11h3m8 0h3M5 16h3m8 0h3M12 8V5"/>',
    "rodent": '<path d="M5 15a7 7 0 0 1 14 0v3H5z"/><circle cx="7.5" cy="10.5" r="2.5"/><circle cx="16.5" cy="10.5" r="2.5"/><circle cx="14" cy="14" r=".6"/><path d="M5 17c-2 0-3 1-3 3"/>',
    "wind": '<path d="M3 8h13a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h8a3 3 0 1 1-3 3"/>',
    "quake": '<path d="M5 21V5h14v16M3 21h18M9 9h2m2 0h2M9 13h2m2 0h2M9 21v-4h3l2-4 2 2"/>',
    "shield-flame": '<path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="M12 16a2.5 2.5 0 0 0 2.5-2.5c0-1.3-.9-2.2-1.5-2.7-.1.8-.5 1.2-1 1.5-.1-1.5-.8-2.5-1.7-3.3.2 1.7-1 2.7-1 4.5A2.5 2.5 0 0 0 12 16Z"/>',
    "shield-check": '<path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="m8.5 12 2.3 2.3 4.7-4.8"/>',
    "weather": '<path d="M7 17h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 10a3.5 3.5 0 0 0 1 7Z"/><path d="m9 20-1 2m6-2-1 2m6-2-1 2"/>',
    "flask": '<path d="M9 3h6m-5 0v7l-5.5 8.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 10V3"/><path d="M8 16h8"/>',
    "chain": '<path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7"/><path d="m8 16 8-8"/>',
}


def icon(name):
    return f'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>'


def badge(name):
    """White icon in a honey hexagon with an outer ring, drawn as one vector on whole pixels (64 x 56) so it stays sharp."""
    return (f'<svg class="ico hex-ico" viewBox="0 0 64 56" aria-hidden="true"><path class="hex-ring" d="M16.5 1h31L63 28 47.5 55h-31L1 28z"/>'
            f'<path class="hex-fill" d="M20 7h24l12 21-12 21H20L8 28z"/><g transform="translate(20 16)">{ICONS[name]}</g></svg>')


def img(name, alt, cls="", eager=False):
    lazy = "" if eager else ' loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return f'<img src="assets/img/{name}.jpg" alt="{alt}"{c}{lazy}>'


def art(name, alt, cls="", eager=False):
    return img("m-" + name, alt, cls, eager)


def real(name, alt):
    return img("real-" + name, alt)


def video_placeholder(image_name, alt, title, description):
    return f'''<figure class="video-placeholder"><div class="video-placeholder-media">{img(image_name, alt)}<span class="video-play" aria-hidden="true"></span><span class="video-coming">Video coming soon</span></div>
<figcaption><h3>{title}</h3><p>{description}</p></figcaption></figure>'''


def labeled(name, alt, cls, labels, eager=False):
    sp = "".join(f'<span style="left:{x}%;top:{y}%">{t}</span>' for x, y, t in labels)
    return f'<div class="labeled {name} {cls}">{art(name, alt, eager=eager)}{sp}</div>'


def btn(text, href, kind="solid"):
    return f'<a class="btn btn-{kind}" href="{href}">{text} <span aria-hidden="true">&rarr;</span></a>'


def logo(cls=""):
    return f'<a class="brand {cls}" href="index.html"><img class="brand-logo" src="assets/img/hedrad-logo.png" alt="Hedrad Infinite Possibilities"></a>'


def header(active):
    cur = ' aria-current="page"'
    dd = "".join(f'<a href="solutions.html#{i}" role="menuitem">{t}</a>' for i, t in SOL_MENU)
    parts = []
    for k, v in NAV:
        a = f'<a href="{k}.html"{cur if k == active else ""}>{v}</a>'
        if k == "solutions":
            parts.append(f'<div class="nav-dd"><div class="nav-dd-row">{a}<button type="button" class="dd-toggle" aria-expanded="false" aria-controls="solutions-menu" aria-label="Toggle Solutions submenu"><svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="m2 4.5 5 5 5-5"/></svg></button></div><div class="dd-menu" id="solutions-menu" role="menu">{dd}</div></div>')
        else:
            parts.append(a)
    links = "".join(parts)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">{logo()}
<button class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main">{links}<a class="btn btn-solid" href="{enquiry()}">Discuss Your Project</a></nav>
</div></header>'''


def footer(dark=True):
    sol = "".join(f'<a href="solutions.html#{i}">{a}</a>' for i, a in SOL_MENU)
    return f'''<footer class="foot{' dark' if dark else ''}"><div class="wrap">
{logo()}
<div class="col footer-solutions"><h2>Solutions</h2>{sol}</div>
<div class="col"><h2>Company</h2><a href="about.html">About</a><a href="technology.html">Technology</a><a href="projects.html">Projects</a><a href="about.html#partners">Partners</a><a href="about.html#csr">CSR</a></div>
<div class="col"><h2>Contact</h2><a href="mailto:{EMAIL}">{icon("mail")}{EMAIL}</a><p>{icon("pin")}{ADDRESS}</p></div>
<p class="legal">&copy; Structural Integrated Panels Pvt Ltd &bull; Made in India &bull; Concept imagery is illustrative; built work is shown under Projects.</p>
</div></footer>'''


def whatsapp_button():
    return f'''<a class="wa-float" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener" aria-label="Chat with Hedrad on WhatsApp"><svg viewBox="0 0 24 24" width="32" height="32" fill="#fff" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></a>'''


# Keep names, numbers with units, and the last two words of a text block on one line.
KEEP_TOGETHER = [
    r"\b(Cooke) (Town)\b", r"\b(RT) (Nagar)\b", r"\b(Made) (in) (India)\b", r"\b(Sangeetha) (Menon)\b",
    r"\b(Pvt) (Ltd)\b", r"\b(Stedrant) (Technoclinic)\b", r"\b(Kraft) (paper)\b", r"\b(Hedrad) (panels?|Airpad)\b",
    r"(\+91) (\d{5}) (\d{5})\b", r"\b(\d{5}) (\d{5})\b", r"\b(8) (&times;) (4) (ft)\b",
    r"(\d) (mm|kg|ft|grams|tonnes?|weeks|days|am|pm)\b",
    r"\b([Aa]n?) (\w+)",  # no lone "a" at the end of a line
]
MARKUP = re.compile(r"(?s)(<style.*?</style>|<svg.*?</svg>|<select.*?</select>|<textarea.*?</textarea>|<[^>]+>)")
TEXT_BLOCK = re.compile(r"(?s)<(p|li|figcaption|summary|td|th|h[1-4]|legend|span(?=>))\b([^>]*)>((?:(?!<(?:p|li|ul|ol|div|h[1-6]|figcaption|summary|td|th|tr|label|input)\b).)*?)</\1>")


def join_last_words(m):
    tag, attrs, inner = m.groups()
    parts = MARKUP.split(inner)
    if len("".join(parts[::2]).split()) < (4 if tag == "li" else 3):  # short list items sit in narrow columns
        return m.group(0)
    for i in range(len(parts) - 1, -1, -1):
        if i % 2 == 0 and (gap := re.search(r"(?s)^(.*\S)[ \n]+(\S.*)$|^(.*\S)[ \n]+$", parts[i])):
            parts[i] = f"{gap[1]}&nbsp;{gap[2]}" if gap[1] else f"{gap[3]}&nbsp;"
            break
        if i % 2 == 0 and "&nbsp;" in parts[i] or parts[i].startswith("<br"):
            break
    return f"<{tag}{attrs}>{''.join(parts)}</{tag}>"


def tidy_text(html):
    parts = MARKUP.split(html)
    for i in range(0, len(parts), 2):
        for pattern in KEEP_TOGETHER:
            parts[i] = re.sub(pattern, lambda m: "&nbsp;".join(m.groups()), parts[i])
    return TEXT_BLOCK.sub(join_last_words, "".join(parts))


def enquiry(kind="", app=""):
    """Link to the one enquiry form, optionally opened on the technical form or with an application chosen."""
    query = "?type=technical" if kind == "technical" else f"?application={app}" if app else ""
    return f"enquire.html{query}#enquire"


def enquiry_form():
    opts = "".join(f'<option data-id="{i}">{a}</option>' for i, a in SOL_MENU)
    topics = "".join(f'<label class="check"><input type="checkbox" name="Documents" value="{t}" disabled>{t}</label>' for t in
                     ["Fire behaviour", "Sound insulation", "Sound absorption", "Thermal behaviour", "Structural tests", "Life cycle assessment"])
    return f'''<section class="enquire" id="enquire"><div class="wrap"><form class="mailform card-row enquiry-form" data-subject="Project enquiry">
<h2 class="rule">Bring Us<br>Your Requirement</h2>
<label class="enquiry-type">Enquiry type<select name="Enquiry type"><option value="Project" data-subject="Project enquiry">Project</option><option value="Technical" data-subject="Technical information request">Technical</option></select></label>
<div class="enquiry-fields" data-type="Project">
<label>Application<select name="Application" required><option value="">Select an application</option>{opts}</select></label>
<label>Location<input name="Location" required placeholder="e.g. Bengaluru, Karnataka"></label>
<label class="grow">Brief description<textarea name="Brief" rows="2" required placeholder="Tell us about your requirement..."></textarea></label></div>
<div class="enquiry-fields" data-type="Technical" hidden>
<fieldset><legend>What Do You Need?</legend>{topics}</fieldset>
<label>Name<input name="Name" required disabled autocomplete="name"></label><label>Company<input name="Company" disabled autocomplete="organization"></label>
<label class="grow">Your application<textarea name="Application" rows="2" required disabled placeholder="What are you building or making, and where?"></textarea></label></div>
<button class="btn btn-solid">Start a Conversation <span aria-hidden="true">&rarr;</span></button>
<p class="note" role="status">This opens your email app with the message ready to send to {EMAIL}.</p>
</form></div></section>'''


def cta_band(title, text):
    return f'''<section class="band-cta" id="enquire"><div class="wrap"><h2 class="rule">{title}</h2><p>{text}</p>
<div>{btn("Discuss Your Project", enquiry())}{btn("Request Technical Information", enquiry("technical"), "line")}</div></div></section>'''


def faq(items):
    return "".join(f"<details><summary>{q}</summary><div>{a}</div></details>" for q, a in items)


def faq_ask():
    return f'''<div class="faq-ask"><div><h3>Didn't Find Your Question?</h3>
<p>Can't find the information you're looking for? Send us your question and our team will review it.</p></div>
<form id="faq-form" class="faq-form" novalidate data-email="{EMAIL}">
<div class="faq-field"><label for="faq-question">Question</label><textarea id="faq-question" name="question" rows="3" required maxlength="1000" placeholder="Type your question here..." aria-describedby="faq-question-error"></textarea><p class="faq-error" id="faq-question-error" hidden></p></div>
<div class="faq-trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div><button class="btn btn-solid" type="submit">Submit Question <span aria-hidden="true">&rarr;</span></button><p class="faq-form-status" role="status"></p></div>
</form></div>'''


# Exploded panel: outer layer, honeycomb core, outer layer
def panel_svg(dark=False):
    ink = "#f8f2e6" if dark else "#26241f"
    r, dx, dy, hexes = 13, 22.5, 26, []
    for c in range(14):
        for row in range(5):
            x, y = 16 + c * dx, 14 + row * dy + (c % 2) * dy / 2
            pts = f"{x-r},{y} {x-r/2},{y-11} {x+r/2},{y-11} {x+r},{y} {x+r/2},{y+11} {x-r/2},{y+11}"
            hexes.append(f'<polygon points="{pts}"/>')
    iso = "matrix(1,0,-.55,.45,{x},{y})"
    board = lambda y: (f'<g transform="{iso.format(x=215, y=y)}"><rect width="320" height="140" fill="#c9c8c2"/></g>'
                       f'<g transform="{iso.format(x=215, y=y-7)}"><rect width="320" height="140" fill="#e4e3de"/></g>')
    core = "".join(f'<g transform="{iso.format(x=215, y=y)}" fill="{"#d9a45b" if y == 140 else "none"}" stroke="{"#8a5a24" if y == 140 else "#a86f2f"}" stroke-width="2.5">{"".join(hexes)}</g>' for y in range(170, 139, -5))
    labels = "".join(f'<text x="0" y="{y}">{t}</text><line x1="105" y1="{y-4}" x2="{x}" y2="{y-4}"/>' for t, y, x in
                     [("Outer layer", 70, 205), ("Kraft paper core", 178, 160), ("Outer layer", 262, 165)])
    return f'''<svg class="panel-svg" viewBox="0 0 540 320" role="img" aria-label="Exploded panel: a Kraft paper honeycomb core between two outer layers">
{board(240)}{core}{board(40)}<g fill="{ink}" stroke="none" font-size="13">{labels.replace("<line ", f'<line stroke="{ink}" stroke-width="1" ')}</g></svg>'''


# ---------------------------------------------------------------- Home
def home():
    tiles = [
        ("buildings", "real-agumbe-cabins", "Buildings & Spaces", "Building-related applications, spaces and building solutions, including extensions, cabins and workspaces."),
        ("interiors", "real-domlur-office-upright", "Interiors", "Partitions, acoustic partitions, false ceilings, doors, linings, fixtures and custom furniture."),
        ("airpad", "airpad-light", "Products", "Stools, pods, acoustic sound absorption panels and Airpad."),
        ("packaging", "real-packaging-boxes", "Other Applications", "Packaging, CSR, school programmes and special applications."),
    ]
    cards = "".join(f'<a class="card" href="solutions.html#{i}">{img(img_name, t)}<h3>{t} <span aria-hidden="true">&rarr;</span></h3><p>{d}</p></a>' for i, img_name, t, d in tiles)
    values = [("leaf", "Lightweight by Design", "A honeycomb structure that delivers strength with less material, making it a practical choice across applications."),
              ("layers", "Designed for Assembly", "Panel components that can be prepared, joined and finished efficiently for building, interior and product use."),
              ("cubes", "Configured for Your Application", "A flexible panel platform with selectable outer layers and detailing to suit buildings, interiors, packaging or portable products.")]
    vals = "".join(f'<div class="value">{badge(i)}<div><h3>{t}</h3><p>{d}</p></div></div>' for i, t, d in values)
    apps = [
        ("real-sakleshpur-aframe", "A-Frame Cabin", "A-frame cabin built by Hedrad in Sakleshpur"),
        ("real-cooke-town", "Terrace Extension", "Terrace house built by Hedrad in Cooke Town"),
        ("real-domlur-office-upright", "Office Space", "Panel installation at Domlur office"),
    ]
    ap = "".join(f'<a class="card" href="projects.html">{img(image, alt)}<h3>{title}</h3><p><i>Illustrative concept</i></p></a>' for image, title, alt in apps)
    home_videos = [
        ("real-agumbe-cabins", "A-Frame Cabins in Agumbe", "A future video tour of the cabins and their setting."),
        ("real-cooke-town", "Cooke Town Terrace House", "A future look at this terrace home and its finished spaces."),
        ("real-domlur-office", "Domlur Office Space", "A future tour of this compact office built with Hedrad panels."),
    ]
    video_cards = "".join(video_placeholder(image, title, title, description) for image, title, description in home_videos)
    sectors = [
        ("airpad-lap", "img-left", "Education & Schools", "Modular panel solutions for learning and campus infrastructure.",
         ["School classrooms", "School infrastructure", "Hygiene and sanitation blocks", "Drinking water stations"]),
        ("real-rt-nagar", "", "Healthcare", "Panel-based spaces for clinical and patient-care infrastructure.",
         ["Healthcare facilities", "AI health screening centres", "Hospital laboratories", "Patient rooms and healthcare infrastructure"]),
        ("real-devanahalli-cold", "", "Defence & Security", "Lightweight modular structures for field and security requirements.",
         ["Defence shelters", "Forward operating bases", "Storage depots", "Security cabins", "Field infirmaries"]),
        ("real-domlur-office-upright", "", "Commercial & Corporate Spaces", "Adaptable panel-based spaces for workplace and commercial use.",
         ["Corporate offices", "Project offices", "Marketing offices", "Commercial buildings"]),
        ("real-agumbe-cabins", "", "Residential & Housing", "Panel-based building solutions across residential housing needs.",
         ["Low-cost housing", "Affordable housing", "Model apartments", "Residential buildings"]),
        ("real-sakleshpur-aframe", "", "Architecture & Construction", "A flexible panel platform supporting design and building teams.",
         ["Architects and designers", "Builders and developers", "Design and build firms", "Building applications"]),
        ("real-sakleshpur-bathroom", "", "Government, NGOs & Social Infrastructure", "Scalable infrastructure for public, relief and CSR initiatives.",
         ["Central and State Government housing", "Disaster relief infrastructure", "NGO housing initiatives", "CSR-supported school and sanitation projects"]),
    ]
    # Sector brochures: put the PDF in assets/docs and add its file name here. Sectors without one get a "Request Brochure" button.
    sector_brochures = {
        "Education & Schools": "hedrad-education-schools.pdf",
        "Residential & Housing": "hedrad-terrace-homes-flyer.pdf",
        "Government, NGOs & Social Infrastructure": "hedrad-government-low-cost-buildings.pdf",
    }

    # Same keys as SECTORS in assets/js/brochure-places.js, so a CMS brochure can fill the button.
    sector_keys = dict(zip([s[2] for s in sectors], ["education", "healthcare", "defence", "commercial", "residential", "architecture", "government"]))

    def brochure_button(sector):
        name = sector.replace("&", "&amp;")
        key = sector_keys[sector]
        if sector in sector_brochures:
            return f'<a class="sector-brochure" data-sector="{key}" href="assets/docs/{sector_brochures[sector]}" target="_blank" rel="noopener" aria-label="View the {name} brochure (PDF, opens in a new tab)">View Brochure <span aria-hidden="true">&rarr;</span></a>'
        return f'<a class="sector-brochure sector-brochure-request" data-sector="{key}" href="{enquiry()}" aria-label="Request the {name} brochure">Request Brochure <span aria-hidden="true">&rarr;</span></a>'

    sectors_css = """<style>
.sectors-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.sectors .sector-card{display:grid;grid-template-columns:136px minmax(0,1fr);align-items:stretch;background:#fff;border:1px solid var(--line);border-radius:6px;overflow:hidden;box-shadow:0 2px 10px #1e212012}
.sectors .sector-card:last-child{grid-column:1/-1;grid-template-columns:168px minmax(0,1fr)}
.sectors .sector-img{position:relative;clip-path:polygon(0 0,86% 0,100% 50%,86% 100%,0 100%);min-height:96px;background:var(--grey)}
.sectors .sector-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.sectors .sector-img .img-left{object-position:20% center}
.sectors .sector-body{padding:10px 14px;display:flex;flex-direction:column;justify-content:center;gap:4px;min-width:0}
.sectors .sector-body h3{font-size:1.02rem;line-height:1.2;margin:0}
.sectors .sector-body p{font-size:.88rem;line-height:1.35;color:var(--muted);margin:0}
.sectors .sector-tags{list-style:none;padding:0;margin:4px 0 0;display:flex;flex-wrap:wrap;gap:4px}
.sectors .sector-tags li{font-size:.82rem;line-height:1.25;color:var(--ink);background:var(--white);border:1px solid var(--line);border-radius:3px;padding:2px 7px}
.sectors .sector-brochure{align-self:flex-start;display:inline-flex;gap:6px;margin-top:6px;padding:6px 12px;border:1px solid var(--black);border-radius:4px;background:var(--black);color:#fff;font-size:.84rem;font-weight:600;line-height:1.25;text-decoration:none}
.sectors .sector-brochure-request{background:transparent;color:var(--black)}
.sectors .sector-brochure:hover{background:var(--orange);border-color:var(--orange);color:var(--black)}
@media (max-width:860px){.sectors-grid{grid-template-columns:1fr}.sectors .sector-card:last-child{grid-column:auto;grid-template-columns:136px minmax(0,1fr)}}
@media (max-width:520px){.sectors .sector-card,.sectors .sector-card:last-child{grid-template-columns:96px minmax(0,1fr)}.sectors .sector-body{padding:9px 11px}}
</style>"""
    sec_cards = "".join(
        f'<article class="sector-card"><div class="sector-img">{img(p, t, cls)}</div><div class="sector-body"><h3>{t}</h3><p>{d}</p><ul class="sector-tags">{"".join(f"<li>{x}</li>" for x in xs)}</ul>{brochure_button(t)}</div></article>'
        for p, cls, t, d, xs in sectors
    )
    steps = [("brief", "Understand Your Brief", "Tell us about your application, space, context and goals."),
             ("layers", "Assess Suitability", "We review the requirements and recommend an appropriate panel approach."),
             ("box", "Configure the Solution", "Define the panel configuration, outer layers and key details for your use case."),
             ("truck", "Plan Delivery", "Align on specifications, quantities and next steps for production and supply.")]
    st = "".join(f'<li><span class="step-icon">{icon(i)}</span><h3>{t}</h3><p>{d}</p>{'<span class="step-link" aria-hidden="true"></span>' if n < len(steps) else ""}</li>' for n, (i, t, d) in enumerate(steps, 1))
    # The live questions are in the database (admin panel, FAQs). These copies show only if it cannot be reached.
    main_q = [
        ("Where can the panels be used?", "<p>Primarily homes and warehouses: exterior walls, internal walls, partitions, floors and roofing. They are also used in doors, platforms, fixtures, custom furniture and packaging.</p>"),
        ("Which panel configuration fits my project?", "<p>For walls, partitions and roofs, our reference configuration is a 100 mm panel: an 84 mm Kraft paper honeycomb core between two 8 mm cement boards. Other thicknesses and face materials are available. Share your brief and we will recommend one.</p>"),
        ("What technical information is available?", f'<p>Information on fire behaviour, sound, thermal behaviour, structural checks and life cycle assessment. <a href="{enquiry("technical")}">Request technical information</a>.</p>'),
        ("How do I begin?", f'<p>Tell us your application, location and requirement using the form, or write to <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>'),
    ]
    more_q = [
        ("What are the hexagon cores made of?", "<p>Specially treated Kraft paper derived from wood cellulose fibre.</p>"),
        ("What sizes do the honeycomb cores come in?", "<p>Cell size typically ranges from 10 mm to 50 mm. Core thickness is chosen for the application.</p>"),
        ("What face materials are used?", "<p>Options range from cement fibre board to aluminium, wood, steel, fibreglass, laminate and glass.</p>"),
        ("What do the panels replace?", "<p>They are an alternative to concrete, wood and steel, and to conventional materials such as plywood and polyurethane foam, depending on the application.</p>"),
        ("What kinds of buildings can be built?", "<p>Stand-alone independent homes up to two floors, and terrace add-ons to existing homes.</p>"),
        ("Do I need to vacate while you build a terrace extension?", "<p>No. Panels are prepared to a custom plan and assembled on site, so you can usually stay while the work happens. There is minimal noise from electrical hand tools.</p>"),
        ("Can I hang heavy things on a panel wall?", "<p>Heavy fixtures need a reinforced spot in the panel. Tell us what you plan to mount, and where, before the panels are made.</p>"),
        ("Who has Hedrad worked with?", "<p>International organisations, government bodies and NGOs in India, corporate houses and individual home owners.</p>"),
    ]
    return f'''<section class="hero home-hero"><div class="hero-text"><h1>Build with a<br>Lighter Footprint</h1>
<p>Honeycomb composite panels for buildings, interiors, packaging and everyday ideas.</p>
<div>{btn("Explore Solutions", "solutions.html")}{btn("View Projects", "projects.html", "line")}</div></div>
<div class="hero-art">{img("real-agumbe-cabins", "A-frame cabins built by Hedrad in Agumbe", eager=True)}</div></section>
<section><div class="wrap"><h2 class="rule">What Would You Like to Create?</h2><div class="cards four">{cards}</div></div></section>
<section class="home-values-section"><div class="wrap"><h2 class="rule">A Different Way to Build and Create</h2><div class="values">{vals}</div></div></section>
<section class="core">{art("band-leaf", "", "leaf")}<div class="wrap"><div><h2>Paper at the Core<br>Possibility All Around</h2>
<p>Hedrad panels use a hexagonal Kraft paper core bonded to selected outer layers, creating a strong, lightweight and versatile composite for a wide range of applications.</p>
{btn("Understand EcoWasp", "technology.html", "cream")}</div><img class="band-art band-art-photo" src="assets/img/home-panel-detail.png" alt="Hedrad honeycomb composite panel showing outer layers, core and joinery" loading="lazy"></div></section>
<section><div class="wrap"><h2 class="rule">Explore the Applications</h2><div class="cards three">{ap}</div></div></section>
<section class="sectors tint" id="sectors">{sectors_css}<div class="wrap"><h2 class="rule">Sectors We Serve</h2><div class="sectors-grid">{sec_cards}</div></div></section>
<section class="home-process"><div class="wrap"><h2 class="rule">From Your Requirement to a Considered Solution</h2><ol class="steps">{st}</ol></div></section>
<section class="video-feature"><div class="wrap"><h2 class="rule">Beyond the Design: See It in Action</h2>
<p>Get a closer look at Hedrad projects and the people, process and ideas behind them.</p>
<div class="cards three video-gallery">{video_cards}</div>
<a class="btn btn-solid" href="projects.html">Explore more project videos <span aria-hidden="true">&rarr;</span></a></div></section>
<section class="faq"><div class="wrap"><h2 class="rule">Questions Worth Asking</h2>
<div class="faq-layout"><div class="faq-main">
<div class="faq-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input id="faq-search" type="search" placeholder="Search FAQs..." aria-label="Search the questions" autocomplete="off"></div>
<div class="faq-list" role="region" aria-label="Questions and answers">{faq(main_q + more_q)}
<div role="status"><div class="faq-none" hidden><p><b>No matching questions found.</b></p><p>Can't find what you're looking for? Ask us a question below.</p></div></div></div></div>
{faq_ask()}</div></div></section>
{cta_band("Tell Us What You Have in Mind", "Share your application, location and requirements.")}'''


# ---------------------------------------------------------------- Solutions
def solution(n, sid, name, title, tags, images, extra, cta):
    tg = "".join(f"<li>{t}</li>" for t in tags)
    action = btn(cta, enquiry(app=sid))
    gallery = "".join(img(image, image_alt, "solution-gallery-main" if i == 0 else "solution-gallery-image") for i, (image, image_alt) in enumerate(images))
    side = "solution-image-left" if int(n) % 2 else "solution-image-right"
    return f'''<article class="solution {side}" id="{sid}"><div class="solution-gallery n{len(images)}">{gallery}</div>
<div class="solution-content"><p class="kicker rule"><b>{n}</b> {name}</p><h2>{title}</h2><ul class="tags">{tg}</ul>{action}
<div class="solution-more">{extra}</div></div></article>'''


def solutions():
    quick = "".join(f'<a href="#{i}">{icon(c)}{a}</a>' for (i, a), c in zip(SOL_MENU, ["home", "chair", "box", "cap"]))
    packs = [("Protective Packaging", "Automotive, consumer durables, home appliances, furniture, engineering, hydraulics and interiors.", "An alternative to wood crating and thermocol buffers, designed around drops and bumps, for products from 5 kg to 2 tonnes."),
             ("Separators", "Material management and transportation across industries and products.", "Holds items in place; light, sturdy, quick to use and easy to store."),
             ("Edge Protectors", "Window frames, metal or wood furniture and electronics shipments.", "Edge protection, dent prevention, scratch proofing and product support."),
             ("Pallets and Pallet Boxes", "Load-bearing requirements, including transport of heavy machines.", "Carries up to 1 tonne; replaces plywood, wood and nails; fumigation-free, light and easy to dispose of.")]
    pk = "".join(f'<section class="solution-pack"><h3>{t}</h3><p><b>Industry:</b> {i}</p><p><b>Benefit:</b> {b}</p></section>' for t, i, b in packs)
    body = (
        solution("01", "buildings", "Buildings & Spaces", "Explore Panel-Based Spaces Shaped Around Your Site and Intended Use",
                 ["Terrace extensions", "Homes & cabins", "Workspaces", "Special applications"],
                 [("real-agumbe-cabins", "Cabins built by Hedrad in Agumbe"),
                  ("real-sakleshpur-aframe", "A-frame cabin built by Hedrad in Sakleshpur"),
                  ("real-cooke-town", "Terrace house built by Hedrad in Cooke Town")],
                 "<p>Add a room on your terrace or build from the ground up. Our architect works through your ideas with you and our engineers take it from there. Panels are typically 8 &times; 4 ft and <span class=\"nowrap\">50&ndash;300 mm</span> thick, custom-made to the design, for outdoor and indoor walls, partitions, floors and roofs.</p>",
                 "Discuss a Building Project")
        + solution("02", "interiors", "Interiors", "Panel Configurations for Functional, Thoughtfully Finished Interiors",
                   ["Partitions", "Doors", "Furniture components", "Custom surfaces"],
                   [("real-domlur-office-upright", "Panel installation at Domlur office"),
                    ("panel-finishes", "Hedrad panel finishes"), ("honeycomb", "Honeycomb core")],
                   "<p>Honeycomb panels offer moisture, chemical and impact resistance along with vibration dampening, for better performance in doors, platforms, fixtures and custom furniture. We make to your design, or design ergonomic and creative utility products with you.</p>",
                   "Discuss an Interior Application")
        + solution("03", "airpad", "Products", "Portable Writing Support for Learning Wherever It Happens",
                   ["School programmes", "Institutional orders", '<a href="about.html#csr">CSR initiatives</a>'],
                   [("airpad-lap", "Using a laptop on the Airpad"),
                    ("airpad-light", "Holding the lightweight Airpad"), ("airpad-top", "The Airpad seen from above")],
                   "<p>The Hedrad Airpad is a foldable writing board and table support weighing about 400 grams. It fits in a school or laptop bag. Around 10,000 have been distributed through company CSR programmes.</p>",
                   "Enquire About Airpad")
        + solution("04", "packaging", "Other Applications", "Protective Formats Designed Around the Product, Handling and Transport Requirement",
                   ["Protective inserts", "Separators", "Edge protection", "Pallets & boxes"],
                   [("real-packaging-boxes", "Honeycomb packaging boxes"),
                    ("honeycomb", "Honeycomb paper core for packaging")],
                   f'<p>Kraft paper honeycomb gives a high strength-to-weight ratio and predictable crushing strength, while adding very little to shipped weight.</p><div class="solution-pack-list">{pk}</div>',
                   "Discuss Packaging Requirements")
    )
    qs = "".join(f"<div>{icon(i)}<p>{q}</p></div>" for i, q in [("layers", "What is the application?"), ("pin", "Where will it be used?"), ("sliders", "What matters most?"), ("box", "What is the project scope?")])
    nxt = "".join(f'<a href="{h}">{icon(i)}<span>{t}</span><span aria-hidden="true">&rarr;</span></a>' for i, t, h in
                  [("layers", "Understand the Technology", "technology.html"), ("grid", "Explore Project Examples", "projects.html"), ("doc", "Request Technical Information", enquiry("technical"))])
    return f'''<section class="hero sol-hero"><div class="hero-text"><h1 class="rule">Find the Right Solution<br>for Your Next Idea</h1>
<p>Explore honeycomb panel applications for buildings, interiors, packaging and education.</p></div>
<div class="hero-art">{img("real-sakleshpur-aframe", "Completed A-frame cabin in Sakleshpur", eager=True)}</div></section>
<div class="wrap"><nav class="quick" aria-label="Solutions">{quick}</nav>{body}</div>
<section class="fit"><div class="wrap"><h2 class="rule">Which Solution Fits Your Requirement?</h2>{qs}{btn("Talk to Our Team", enquiry(), "cream")}</div></section>
<section class="decide"><div class="wrap"><h2 class="rule">Before You Decide</h2>{nxt}</div></section>'''


# ---------------------------------------------------------------- Technology
def technology():
    how = [("Honeycomb Core", "A Kraft paper honeycomb structure that forms a lightweight and stable core."),
           ("Outer Layers", "Selected outer layers, such as cement board, bonded to the core for the intended application."),
           ("Panel Joinery", "Panels can be joined and detailed to suit different building, interior and product needs.")]
    hw = "".join(f"<li><h3>{t}</h3><p>{d}</p></li>" for t, d in how)
    lists = [("Skin Materials", ["Cement fibre board", "Paper", "Plywood and wood", "MDF", "High pressure laminate", "Stainless steel", "Aluminium composite", "Glass", "Fibreglass", "Gypsum", "Custom materials"], "panel-finishes", "layers", "material options"),
             ("Adhesives", ["Toughened epoxy", "Modified hot-melt film", "Hot melt", "PVA", "Starch", "Rubberised", "Custom adhesives"], "joinery", "box", "bonding options"),
             ("Skin Finishes", ["Clear epoxy primer", "Mill finish", "Bond or paint ready", "Decorative", "Powder coat", "Custom finishes"], "panel-layers", "sliders", "finish options"),
             ("Sandwich Types", ["Cement board", "Mill finish", "Aluminium", "Laminate", "Customised"], "m-band-panel", "cubes", "panel configurations")]
    mats = "".join(
        f'<article class="mat-card"><div class="mat-card-art"><img src="assets/img/{image}.jpg" alt="" loading="lazy"><span class="mat-card-icon">{icon(icon_name)}</span></div><div class="mat-card-body"><h4><span class="mat-card-number">{i:02}.</span> {title}</h4><p class="mat-card-count">{len(items)} {count_label}</p><div class="mat-card-divider"></div><ul>{"".join(f"<li>{item}</li>" for item in items)}</ul></div></article>'
        for i, (title, items, image, icon_name, count_label) in enumerate(lists, 1)
    )
    board = [("6", "23.22", "29.02"), ("8", "30.95", "38.69"), ("10", "38.69", "48.36"), ("12", "46.43", "58.03"), ("16", "61.90", "77.38"), ("20", "77.38", "96.73"), ("30", "116.06", "145.08"), ("40", "154.75", "193.44")]
    rows = "".join(f"<tr><td>{a} mm</td><td>{b}</td><td>{c}</td></tr>" for a, b, c in board)
    testing_items = [
        ("drop", "Water", "Rain-simulation testing is referenced; configuration-specific results should be confirmed."),
        ("flame", "Fire", "Fire behaviour is described for a demonstration build; this is not a certified rating."),
        ("bug", "Termite", "Resistance to termite damage; supporting test evidence and applicability to be confirmed."),
        ("rodent", "Rodent", "Resistance to rodent damage; supporting test evidence and applicability to be confirmed."),
        ("wind", "High Wind Speed", "Structural performance under high wind conditions; applicable test data to be confirmed."),
        ("quake", "Earthquake", "Structural response and joint strength under seismic conditions; supporting data to be confirmed."),
        ("shield-flame", "Fire Resistance", "Applicable fire-resistance ratings, if documented; no rating is implied here."),
        ("shield-check", "Safety", "Material safety and specified hazardous-substance documentation; status to be confirmed."),
        ("flask", "Chemical Stability", "Compatibility with specified dilute chemicals and cleaning agents; confirm for intended use."),
        ("chain", "Durability", "Temperature tolerance and long-term performance; configuration-specific evidence to be confirmed."),
        ("weather", "Weather Resistance", "Environmental exposure performance; configuration-specific test details to be confirmed."),
    ]
    testing_rows = []
    for row_index, row_items in enumerate((testing_items[:4], testing_items[4:7], testing_items[7:])):
        row_class = "testing-row testing-row-centered" if row_index == 1 else "testing-row"
        cards = "".join(
            f'<article class="testing-item"><span class="testing-item-icon">{badge(icon_name)}</span><div><h3>{title}</h3><p>{description}</p></div></article>'
            for icon_name, title, description in row_items
        )
        testing_rows.append(f'<div class="{row_class}">{cards}</div>')
    testing_rows = "".join(testing_rows)
    return f'''<section class="page-head"><div class="wrap"><h1 class="rule">The Strength Is in the Structure</h1>
<p>A Kraft paper honeycomb core, bonded to selected outer layers and assembled for the application.</p></div></section>
<section><div class="wrap split tech"><img src="assets/img/home-panel-detail.png" alt="Hedrad honeycomb composite panel showing outer layers, core and joinery" loading="eager"><div class="how"><h2 class="h3">How the Panel Comes Together</h2><ol class="numbered">{hw}</ol></div></div></section>
<section><div class="wrap">
<div class="tabs" role="tablist">
<button role="tab" id="t-materials" aria-controls="materials">Materials</button>
<button role="tab" id="t-specs" aria-controls="specs">Specifications</button>
<button role="tab" id="t-performance" aria-controls="performance">Performance</button>
<button role="tab" id="t-downloads" aria-controls="downloads">Downloads</button></div>

<div class="tabpanel" id="materials" role="tabpanel" aria-labelledby="t-materials">
<div class="lead"><div><h2 class="h3">Choose the Panel for the Application</h2>
<p>EcoWasp is Hedrad's panel technology, developed over more than a decade of research. The Kraft paper hexagon array forms the core; face skins on both sides hold it, giving a lightweight structure that works like an I-beam. Added layers can tune thermal, sound, strength and finish.</p></div>{btn("Request Technical Information", enquiry("technical"), "line")}</div>
<div class="matgrid">{mats}</div>
<div class="split"><div><h3>Core</h3>{img("honeycomb", "Kraft paper honeycomb core")}</div><div><h3>Joinery</h3><p>Over a decade of research has gone into joining panels. Reinforced hotspots and different joinery techniques are used according to the load and application.</p>{img("joinery", "90 degree panel joinery detail")}</div></div></div>

<div class="tabpanel" id="specs" role="tabpanel" aria-labelledby="t-specs">
<h2 class="h3">Reference Configuration: 100 mm Cement-Board Panel</h2>
<table><tbody><tr><th>Build-Up</th><td>8 mm cement board + 84 mm Kraft honeycomb core + 8 mm cement board</td></tr>
<tr><th>Typical Panel Size</th><td>8 &times; 4 ft (2400 &times; 1200 mm); custom sizes available</td></tr>
<tr><th>Thickness Range</th><td>Typically <span class="nowrap">50&ndash;300 mm</span> for building panels; other sizes on request</td></tr>
<tr><th>Core Cell Size</th><td>Typically <span class="nowrap">10&ndash;50 mm</span></td></tr>
<tr><th>Uses</th><td>Outdoor walls, indoor walls, partitions, floors, roof panels</td></tr></tbody></table>
<details><summary>Cement Bonded Board Face: Weight per Board</summary><div><p>Board to IS 14276-2016 (about 62% cement, 28% wood). These are figures for the face board alone, not the finished panel.</p>
<table><thead><tr><th>Thickness</th><th>8&times;4 ft (kg)</th><th>10&times;4 ft (kg)</th></tr></thead><tbody>{rows}</tbody></table></div></details></div>

<div class="tabpanel" id="performance" role="tabpanel" aria-labelledby="t-performance">
<h2 class="h3">What Has Been Looked At</h2>
<div class="note-box"><h3>Fire Behaviour</h3><p>In a test by Stedrant Technoclinic (November 2021) on a demonstration unit built with Hedrad panels (cement-board faces, 84 mm paper honeycomb core), no visible distress was observed up to about 350&nbsp;&deg;C inside the unit. Cracking and spalling appeared above about 410&nbsp;&deg;C. This is a test observation, not a certified fire rating.</p></div>
<p>Panels have also been through rain simulation, nail and screw driving, roof and wall load checks, laboratory sound tests, thermal tests and a third-party life cycle assessment. Results depend on the exact panel configuration. <a href="enquire.html?type=technical#enquire">Request the details for yours.</a></p>
<div class="videos">
<figure><video controls preload="none" poster="assets/img/fire-poster.jpg" src="assets/video/fire-demo.mp4"></video><figcaption><b>Hedrad demonstration:</b> a panel cut open after exposure to flame. Not a laboratory test or rating.</figcaption></figure>
<figure><video controls preload="none" poster="assets/img/strength-poster.jpg" src="assets/video/strength-demo.mp4"></video><figcaption><b>Hedrad demonstration:</b> swinging-weight impact on a panel. Not a laboratory test or rating.</figcaption></figure></div>
<section class="testing-section" aria-labelledby="product-testing-title"><h2 class="h3" id="product-testing-title">Product Testing &amp; Resistance</h2>
<p class="testing-intro">Testing scope and findings depend on panel build-up. Items without a published result are areas for confirmation, not claims of certification or performance.</p>
<div class="testing-grid" aria-label="Product testing characteristics">{testing_rows}</div></section></div>

<div class="tabpanel" id="downloads" role="tabpanel" aria-labelledby="t-downloads">
<h2 class="h3">Brochures</h2>
<div class="resource-grid" id="brochure-resource-grid" aria-label="Brochures">
<article class="resource-card" data-site-brochure><img class="resource-cover" src="assets/img/flyer-cover.jpg" alt="EcoWasp Terrace Homes brochure cover"><div class="resource-content"><span class="resource-category">Homes &amp; Construction</span><h3>EcoWasp Terrace Homes</h3><a class="resource-action" href="assets/docs/hedrad-terrace-homes-flyer.pdf" download>Download PDF <span aria-hidden="true">&darr;</span></a></div></article>
</div>
<h2 class="h3 resource-heading">Technical Test Reports &amp; Compliance</h2>
<p class="technical-report-intro">Explore Hedrad's material testing, performance and technical documentation. <a href="enquire.html?type=technical#enquire">Request technical information</a>.</p>
<div class="technical-report-grid" id="technical-report-grid" aria-label="Technical test reports and compliance"></div></div>
</div></section>
<section class="tech-video-section"><div class="wrap"><h2 class="rule">Installation &amp; Product Testing Demonstrations</h2>
<p>Future videos will show how Hedrad panels are installed and demonstrate product testing.</p>
<div class="cards tech-video-grid">{video_placeholder("sakleshpur-build", "Hedrad panel installation, placeholder image", "Panel Installation", "A future walkthrough of panel preparation, assembly and on-site installation.")}{video_placeholder("panel-layers", "Hedrad honeycomb panel layers, placeholder image", "Product Testing", "Future demonstrations of product tests and how panels perform in practice.")}</div>
</div></section>
{cta_band("Tell Us What You Have in Mind", "Share your application, location and requirements.")}'''


# ---------------------------------------------------------------- Projects
def projects():
    fl = "".join(f'<button data-filter="{k}" aria-pressed="{str(k == "all").lower()}">{v}</button>' for k, v in
                 [("all", "All"), ("homes", "Homes & Cabins"), ("extensions", "Extensions"), ("work", "Workspaces"), ("special", "Special Applications")])
    return f'''<section class="page-head"><div class="wrap"><h1 class="rule">See the Possibilities in Practice</h1></div></section>
<section><div class="wrap"><div class="filters">{fl}</div></div></section>
<section><div class="wrap"><h2 class="rule">Built by Hedrad</h2><div class="cards four" id="built-projects-gallery"></div></div></section>
<section class="project-video-section"><div class="wrap"><h2 class="rule">Projects in Motion</h2>
<div class="cards three video-gallery" id="project-video-gallery"></div></div></section>
<section class="band-cta" id="enquire"><div class="wrap"><h2 class="rule">From Requirement to Finished Space</h2><p>We work with your brief to explore the right panel, detail and application for your project.</p>
<div>{btn("Discuss a similar project", enquiry())}</div></div></section>'''


# ---------------------------------------------------------------- Admin content
def admin_content():
    return '''<section class="admin-page"><div class="admin-shell">
<div id="admin-login" class="admin-login"><h1>Hedrad Content Management</h1><p>Sign in with the authorised Hedrad admin account.</p>
<form id="login-form" class="admin-form"><label>Email<input id="login-email" name="email" type="email" required autocomplete="username"></label>
<label>Password<input id="login-password" name="password" type="password" required autocomplete="current-password"></label><button class="admin-btn admin-btn-primary" type="submit">Sign In</button></form>
<p id="login-error" class="admin-error" role="alert"></p></div>
<div id="admin-app" hidden><header class="admin-header"><div><h1>Hedrad Content Management</h1><p>Manage project images, videos, brochures, technical reports and FAQs.</p></div><button id="logout-button" class="admin-btn admin-btn-secondary" type="button">Log Out</button></header>
<div id="admin-top" class="admin-top"><div class="admin-tabs" role="tablist" aria-label="Content types"><button type="button" role="tab" id="tab-project-images" aria-controls="panel-project-images" aria-selected="true">Project Images</button><button type="button" role="tab" id="tab-videos" aria-controls="panel-videos" aria-selected="false">Videos</button><button type="button" role="tab" id="tab-brochures" aria-controls="panel-brochures" aria-selected="false">Brochures</button><button type="button" role="tab" id="tab-technical-reports" aria-controls="panel-technical-reports" aria-selected="false">Technical Reports</button><button type="button" role="tab" id="tab-faqs" aria-controls="panel-faqs" aria-selected="false">FAQs</button></div>
<div id="admin-notice" class="admin-notice" role="status" aria-live="polite"></div></div>
<section class="admin-panel" id="panel-project-images" role="tabpanel" aria-labelledby="tab-project-images">
<div id="project-list-view"><div class="admin-list-heading"><h2>Project Images</h2><button id="project-add-new" class="admin-btn admin-btn-primary" type="button">+ Add New</button></div>
<h3>Existing projects</h3><div id="project-list" class="admin-list"></div><div id="project-pagination" class="admin-pagination"></div></div>
<div id="project-form-view" hidden><div class="admin-form-heading"><h2 id="project-form-heading">Add Project</h2><button id="project-back" class="admin-btn admin-btn-secondary" type="button">Back to Projects</button></div>
<form id="project-form" class="admin-form" data-content-type="image"><input id="project-edit-id" type="hidden"><label>Project image<input id="project-image" name="file" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></label><div id="project-preview" class="admin-preview" hidden></div><div id="project-progress" class="admin-progress" hidden><span></span></div>
<label>Project title<input id="project-title" required maxlength="160"></label><label>Project description<textarea id="project-description" required rows="4"></textarea></label><label>Project location (optional)<input id="project-location" maxlength="160"></label>
<label>Category<select id="project-category" required><option value="">Select category</option><option value="homes">Homes &amp; Cabins</option><option value="extensions">Extensions</option><option value="work">Workspaces</option><option value="special">Special Applications</option></select></label>
<label class="admin-check"><input id="project-published" type="checkbox">Publish project</label><div class="admin-actions"><button class="admin-btn admin-btn-primary" type="submit">Save Project</button><button id="project-cancel" class="admin-btn admin-btn-secondary" type="button" hidden>Cancel Edit</button></div></form></div></section>
<section class="admin-panel" id="panel-videos" role="tabpanel" aria-labelledby="tab-videos" hidden>
<div id="video-list-view"><div class="admin-list-heading"><h2>Videos</h2><button id="video-add-new" class="admin-btn admin-btn-primary" type="button">+ Add New</button></div>
<h3>Existing videos</h3><div id="video-list" class="admin-list"></div><div id="video-pagination" class="admin-pagination"></div></div>
<div id="video-form-view" hidden><div class="admin-form-heading"><h2 id="video-form-heading">Add Video</h2><button id="video-back" class="admin-btn admin-btn-secondary" type="button">Back to Videos</button></div>
<form id="video-form" class="admin-form" data-content-type="video"><input id="video-edit-id" type="hidden"><label>Video title<input id="video-title" required maxlength="160"></label><label>Video description<textarea id="video-description" required rows="4"></textarea></label>
<label>Video source<select id="video-source"><option value="youtube">YouTube</option><option value="drive">Google Drive</option></select></label>
<label id="video-url-label">YouTube URL<input id="video-youtube" type="url" required placeholder="https://www.youtube.com/watch?v=..."></label>
<label>Video Thumbnail Image<input id="video-thumbnail" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></label><div id="video-thumbnail-preview" class="admin-preview" hidden></div><div id="video-thumbnail-progress" class="admin-progress" hidden><span></span></div><button id="video-thumbnail-remove" class="admin-btn admin-btn-secondary" type="button" hidden>Remove Thumbnail</button>
<label>Display order (1 shows first, leave empty to show last)<input id="video-order" type="number" min="0" step="1"></label>
<label class="admin-check"><input id="video-published" type="checkbox">Publish video</label><div class="admin-actions"><button class="admin-btn admin-btn-primary" type="submit">Save Video</button><button id="video-cancel" class="admin-btn admin-btn-secondary" type="button" hidden>Cancel Edit</button></div></form></div></section>
<section class="admin-panel" id="panel-brochures" role="tabpanel" aria-labelledby="tab-brochures" hidden>
<div id="brochure-list-view"><div class="admin-list-heading"><h2>Brochures</h2><button id="brochure-add-new" class="admin-btn admin-btn-primary" type="button">+ Add New</button></div>
<button id="brochure-import" class="admin-btn admin-btn-secondary" type="button" hidden>Import Current Website Brochures</button><div id="brochure-import-progress" class="admin-progress" hidden><span></span></div>
<h3>Existing brochures</h3><div id="brochure-list" class="admin-list"></div><div id="brochure-pagination" class="admin-pagination"></div></div>
<div id="brochure-form-view" hidden><div class="admin-form-heading"><h2 id="brochure-form-heading">Add Brochure</h2><button id="brochure-back" class="admin-btn admin-btn-secondary" type="button">Back to Brochures</button></div>
<form id="brochure-form" class="admin-form" data-content-type="brochure"><input id="brochure-edit-id" type="hidden"><label>Brochure title<input id="brochure-title" required maxlength="160"></label><label>Description (optional)<textarea id="brochure-description" rows="4"></textarea></label><label>Show on<select id="brochure-place"><option value="">Technology page, Downloads</option><option value="education">Home page, Education &amp; Schools button</option><option value="healthcare">Home page, Healthcare button</option><option value="defence">Home page, Defence &amp; Security button</option><option value="commercial">Home page, Commercial &amp; Corporate Spaces button</option><option value="residential">Home page, Residential &amp; Housing button</option><option value="architecture">Home page, Architecture &amp; Construction button</option><option value="government">Home page, Government, NGOs &amp; Social Infrastructure button</option></select></label><label>Category (optional)<input id="brochure-category" maxlength="120"></label><label>PDF upload<input id="brochure-file" type="file" accept=".pdf,application/pdf"></label><div id="brochure-progress" class="admin-progress" hidden><span></span></div>
<label>Brochure Thumbnail Image<input id="brochure-thumbnail" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></label><div id="brochure-thumbnail-preview" class="admin-preview" hidden></div><div id="brochure-thumbnail-progress" class="admin-progress" hidden><span></span></div><button id="brochure-thumbnail-remove" class="admin-btn admin-btn-secondary" type="button" hidden>Remove Thumbnail</button>
<label>Display order (1 shows first, leave empty to show last)<input id="brochure-order" type="number" min="0" step="1"></label>
<label class="admin-check"><input id="brochure-published" type="checkbox">Publish brochure</label><div class="admin-actions"><button class="admin-btn admin-btn-primary" type="submit">Save Brochure</button><button id="brochure-cancel" class="admin-btn admin-btn-secondary" type="button" hidden>Cancel Edit</button></div></form></div></section>
<section class="admin-panel" id="panel-technical-reports" role="tabpanel" aria-labelledby="tab-technical-reports" hidden>
<div id="technical-report-list-view"><div class="admin-list-heading"><h2>Technical Reports</h2><button id="technical-report-add-new" class="admin-btn admin-btn-primary" type="button">+ Add New</button></div>
<h3>Existing technical reports</h3><div id="technical-report-list" class="admin-list"></div><div id="technical-report-pagination" class="admin-pagination"></div></div>
<div id="technical-report-form-view" hidden><div class="admin-form-heading"><h2 id="technical-report-form-heading">Add Technical Report</h2><button id="technical-report-back" class="admin-btn admin-btn-secondary" type="button">Back to Reports</button></div>
<form id="technical-report-form" class="admin-form" data-content-type="technical_report"><input id="technical-report-edit-id" type="hidden"><label>Report title<input id="technical-report-title" required maxlength="160"></label><label>Description<textarea id="technical-report-description" required rows="4"></textarea></label><label>PDF upload<input id="technical-report-file" type="file" accept=".pdf,application/pdf"></label><div id="technical-report-progress" class="admin-progress" hidden><span></span></div><label>Display order (1 shows first, leave empty to show last)<input id="technical-report-order" type="number" min="0" step="1"></label>
<label class="admin-check"><input id="technical-report-published" type="checkbox">Publish report</label><div class="admin-actions"><button class="admin-btn admin-btn-primary" type="submit">Save Report</button><button id="technical-report-cancel" class="admin-btn admin-btn-secondary" type="button" hidden>Cancel Edit</button></div></form></div></section>
<section class="admin-panel" id="panel-faqs" role="tabpanel" aria-labelledby="tab-faqs" hidden>
<div id="faq-list-view"><div class="admin-list-top"><div class="admin-list-heading"><h2>FAQs</h2><div class="admin-faq-tools"><label class="admin-faq-filter">Show<select id="faq-filter"><option value="pending">New questions</option><option value="published">On website</option><option value="hidden">Hidden</option><option value="">All questions</option></select></label><button id="faq-add-new" class="admin-btn admin-btn-primary" type="button">+ Add New</button></div></div>
<p class="admin-faq-help">Questions on the Home page, and new questions sent by visitors. Answer a visitor question to add it to the website, or click Add New.</p></div>
<div id="faq-list" class="admin-list"></div><div id="faq-pagination" class="admin-pagination"></div></div>
<div id="faq-form-view" hidden><div class="admin-form-heading"><h2 id="faq-form-heading">Answer Question</h2><button id="faq-back" class="admin-btn admin-btn-secondary" type="button">Back to FAQs</button></div>
<form id="faq-edit-form" class="admin-form" novalidate><label>Question<textarea id="faq-edit-question" rows="2" maxlength="1000"></textarea></label><label>Answer<textarea id="faq-edit-answer" rows="6" maxlength="3000"></textarea></label><p class="admin-faq-help">To add a link, type it like this: [Contact us](enquire.html)</p>
<div class="admin-actions"><button class="admin-btn admin-btn-primary" type="submit">Add to Website</button><button id="faq-save" class="admin-btn admin-btn-secondary" type="button">Save Without Adding</button></div></form></div></section>
</div></div></section>'''


# ---------------------------------------------------------------- About
def about():
    ethos = [("cubes", "Enterprise Capacity Development", "To support livelihood promotion programmes aligned to our values."),
             ("cap", "Human Potential Development", "To support the uplifting of human potential and build confidence."),
             ("layers", "Resource Recyclability", "To minimise waste and reuse materials in every way possible while reducing our carbon footprint."),
             ("sliders", "Innovation", "To look at every solution from many perspectives to find the best way."),
             ("leaf", "Environment Friendly", "To keep environmental friendliness at the centre of every function."),
             ("grid", "Nature Science", "To respect solutions that help people coexist with all beings and nature.")]
    et = "".join(f"<div>{badge(i)}<div><h3>{t}</h3><p>{d}</p></div></div>" for i, t, d in ethos)
    values = [("layers", "Modern"), ("sliders", "Innovation"), ("leaf", "Sustainability"), ("grid", "Integrity")]
    value_band = "".join(f'<li><span class="about-value-icon">{icon(i)}</span><span>{t}</span></li>' for i, t in values)
    return f'''<section class="hero sol-hero about-hero"><div class="hero-text"><h1 class="rule">Ideas Inspired by Nature<br>Designed for Real Life</h1>
<p>Hedrad is the brand of Structural Integrated Panels Pvt Ltd, bringing Kraft paper honeycomb panels and practical products to buildings, interiors, packaging and education.</p></div>
<div class="hero-art">{img("rt-nagar", "Hedrad terrace home in RT Nagar", eager=True)}</div></section>
<section class="about-values-band"><div class="wrap"><ul class="about-value-list" aria-label="Hedrad values">{value_band}</ul></div></section>
<section id="story"><div class="wrap split"><div><h2 class="rule">Innovation Gene</h2>
<p>At the heart of Hedrad is a penchant for blossoming ideas: concepts that can grow to scale and touch people in various ways. We believe in keeping a balance of man, material and nature, which is why bio-mimicry and the laws of nature are intertwined in what we make.</p>
<p>That has led us to try ideas in different countries. Working with people from all walks of life, the team has consistently created solutions for different situations with real scope to scale.</p>
<h3>Made in India</h3><p>India, geographically and culturally rich, has always offered a base to experiment. We have worked with many segments of the population to enrich lives and create value for communities.</p></div>
{img("honeycomb", "A person seen through a honeycomb core")}</div></section>
<section id="ethos"><div class="wrap"><h2 class="rule">Our Ethos</h2><p>A culture of care that makes principles and ethics a way of life.</p><div class="ethos">{et}</div></div></section>
<section id="team"><div class="wrap"><h2 class="rule">Our Team</h2>
<p><b>Sangeetha Menon</b>, CEO &amp; Founder</p>
<p>The founding team mixes product, technology and project professionals who believe in a shop-floor approach to building great products. Engineering, design, marketing and technical teams work closely with production, with constant updates between on-site and off-site teams so that timelines and material readiness stay under control.</p></div></section>
<section id="partners" class="tint about-partners"><div class="wrap">
<div class="partner-heading"><h2 class="rule">Partners</h2>
<p>We welcome partners who want to take the honeycomb idea from India to the world.</p></div>
<div class="partner-grid"><article class="partner-card"><span class="partner-card-icon">{badge("box")}</span><h3>Corporate Partners</h3><p>Talk to us about industrial construction and packaging needs.</p></article>
<article class="partner-card"><span class="partner-card-icon">{badge("cap")}</span><h3>CSR Partners</h3><p>Bring the Airpad to government school children.</p></article>
<article class="partner-card"><span class="partner-card-icon">{badge("home")}</span><h3>Construction Partners</h3><p>We are looking for strategic partners to build with Hedrad technology in other parts of India.</p></article></div>
{btn("Become a Partner", f"mailto:{EMAIL}?subject=Partnership%20enquiry")}</div></section>
<section id="csr"><div class="wrap split"><div><h2 class="rule">Corporate Social Responsibility</h2>
<p>Human potential development and sharing opportunity are a key focus at Hedrad, so a product from our own stables became the showcase of our CSR initiative: the Airpad, a foldable writing board that doubles as a portable classroom table.</p>
<p>The need came from seeing children in many rural and peri-urban homes and schools sit on the floor to write, with limited access to tables and chairs. The first Airpads went to an under-resourced school on the outskirts of Bengaluru. Around 10,000 have since been distributed through many companies' CSR programmes.</p>
<p>The Airpad falls in the hardware category as an education CSR product. Messages from your organisation can be added.</p>
<h3>Order Airpads for Your CSR Programme</h3><p>Contact Sathya at <a href="mailto:sathya@hedrad.in">sathya@hedrad.in</a> or <a href="tel:+919620113377">+91 96201 13377</a>.</p></div>
{img("airpad-light", "The Hedrad Airpad")}</div></section>
<section class="band-cta" id="enquire"><div class="wrap"><h2 class="rule">Get in Touch</h2><p><a href="mailto:{EMAIL}">{EMAIL}</a> &middot; <a href="tel:+918792349693">87923 49693</a> &middot; 9:30 am to 6:00 pm</p>
<div>{btn("Discuss Your Project", enquiry())}</div></div></section>'''


PAGES = {
    "index": ("Hedrad | Honeycomb composite panels", "Kraft paper honeycomb composite panels for buildings, interiors, packaging and education. Made in India.", home, True),
    "solutions": ("Solutions | Hedrad", "Honeycomb panel applications for buildings, interiors, industrial packaging and education.", solutions, True),
    "technology": ("Technology | Hedrad", "How Hedrad's Kraft paper honeycomb panels are made, specified and tested.", technology, True),
    "projects": ("Projects | Hedrad", "Cabins, terrace homes, offices and cold storage built with Hedrad panels.", projects, True),
    "about": ("About | Hedrad", "Hedrad's approach, team, partners and CSR work.", about, True),
    "enquire": ("Discuss Your Project | Hedrad", "Tell Hedrad about your project requirements.", enquiry_form, True),
    "admin-content": ("Admin Content | Hedrad", "Hedrad website content management.", admin_content, True),
}

for key, (title, desc, fn, dark) in PAGES.items():
    if key == "admin-content":
        html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="icon" href="assets/img/wordmark.png"><link rel="stylesheet" href="assets/css/admin.css"></head>
<body class="p-admin-content"><main id="main">{fn()}</main>
<script type="module" src="assets/js/admin.bundle.js?v={BUNDLE_VERSION}"></script></body></html>
'''
    else:
        html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="icon" href="assets/img/wordmark.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap"><link rel="stylesheet" href="assets/css/site.css"></head>
<body class="p-{key}">{header(key)}
<main id="main">{tidy_text(fn())}</main>
{tidy_text(footer(dark))}{whatsapp_button()}<script src="assets/js/site.js"></script></body></html>
'''
        if key == "index":
            html = html.replace('<script src="assets/js/site.js"></script>', f'<script src="assets/js/site.js"></script><script type="module" src="assets/js/public-sector-brochures.bundle.js?v={BUNDLE_VERSION}"></script><script type="module" src="assets/js/public-faq.bundle.js?v={BUNDLE_VERSION}"></script>')
        if key == "projects":
            html = html.replace('<script src="assets/js/site.js"></script>', f'<script src="assets/js/site.js"></script><script type="module" src="assets/js/public-projects.bundle.js?v={BUNDLE_VERSION}"></script><script type="module" src="assets/js/public-videos.bundle.js?v={BUNDLE_VERSION}"></script>')
        if key == "technology":
            html = html.replace('<script src="assets/js/site.js"></script>', f'<script src="assets/js/site.js"></script><script type="module" src="assets/js/public-brochures.bundle.js?v={BUNDLE_VERSION}"></script><script type="module" src="assets/js/public-technical-reports.bundle.js?v={BUNDLE_VERSION}"></script>')
    (ROOT / f"{key}.html").write_text(html)
    print("built", key)
