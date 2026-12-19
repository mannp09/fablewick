"""
Checks the built site (dist/) the way visitors meet it: served like GitHub
Pages by serve_like_pages.py, in Chromium and in WebKit (Safari's engine).

    npm run build && python verify.py            both engines
    python verify.py chromium                    one engine
    python verify.py --live                      the live site instead of dist/

Covers every page at every width, both readers end to end, language and
reading level, progress, keyboard and touch, the sky, and contrast.
Requires: pip install playwright pillow && playwright install chromium webkit
"""
import io
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image
from playwright.sync_api import Error as PlaywrightError
from playwright.sync_api import sync_playwright

import serve_like_pages

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).parent
PORT = 8794 + ("webkit" in sys.argv)  # so the two engines can run side by side
LIVE = "--live" in sys.argv
BASE = "https://mannp09.github.io/fablewick/" if LIVE else f"http://127.0.0.1:{PORT}/fablewick/"
ENGINES = [a for a in sys.argv[1:] if a in ("chromium", "webkit")] or ["chromium", "webkit"]

BOOKS = json.loads((ROOT / "src/data/fablewick.json").read_text(encoding="utf-8"))
RAMKABIR = json.loads((ROOT / "src/data/ramkabir.json").read_text(encoding="utf-8"))
ROUTES = ["", "heritage/"]
ROUTES += [f"read/{b['slug']}/" for b in BOOKS]
ROUTES += [f"heritage/read/{b['slug']}/" for b in RAMKABIR]
WIDTHS = [(320, 640), (375, 667), (390, 844), (430, 932), (768, 1024), (844, 390), (1024, 768), (1180, 820),
          (1440, 900), (1920, 1080), (2560, 1440)]
DEVANAGARI = re.compile(r"[\u0900-\u097f]")
GUJARATI = re.compile(r"[\u0a80-\u0aff]")

passed, failed = 0, []


def check(name, ok, detail=""):
    global passed
    if ok:
        passed += 1
    else:
        failed.append(f"{name}  [{detail}]")
        print(f"  FAIL {name}  [{detail}]", flush=True)


def fetch(path):
    try:
        with urllib.request.urlopen(BASE + path) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")


def check_files():
    titles = set()
    for route in ROUTES:
        status, html = fetch(route)
        name = f"file /{route}"
        check(f"{name}: answers 200", status == 200, status)
        title = re.search(r"<title>(.*?)</title>", html).group(1)
        check(f"{name}: own title", title not in titles, title)
        titles.add(title)
        for key in ("og:title", "og:description", "og:image", "og:url"):
            m = re.search(rf'property="{key}" content="([^"]+)"', html)
            check(f"{name}: {key}", bool(m))
            if m and key == "og:image":
                local = m.group(1).replace("https://mannp09.github.io/fablewick/", "")
                try:
                    with urllib.request.urlopen(BASE + local) as r:
                        check(f"{name}: preview picture loads", r.status == 200)
                except urllib.error.HTTPError as e:
                    check(f"{name}: preview picture loads", False, e.code)
        check(f"{name}: no noindex", "noindex" not in html)
    if not LIVE:
        check("build: no .gitignore to overwrite the repo's own", not (ROOT / "dist/.gitignore").exists())
    status, html = fetch("read/not-a-story/")
    check("unknown address: 404 that search engines skip", status == 404 and "noindex" in html, status)


class Site:
    """One engine. page() hands out a watched page; nothing may log an error."""

    def __init__(self, browser, engine):
        self.browser, self.engine = browser, engine

    def page(self, w=1440, h=900, touch=False, init=None, **kw):
        c = self.browser.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch, **kw)
        if init:
            c.add_init_script(init)
        p = c.new_page()
        p.set_default_timeout(8000)
        p.errors = []
        p.on("console", lambda m: p.errors.append(m.text) if m.type == "error" else None)
        p.on("pageerror", lambda e: p.errors.append(str(e)))
        return p

    def open(self, p, route=""):
        try:
            p.goto(BASE + route, wait_until="load")
        except PlaywrightError:  # the little local server dropped a connection; once is forgiven
            p.goto(BASE + route, wait_until="load")
        p.wait_for_selector("main")
        p.evaluate("document.fonts.ready.then(() => 0)")

    def check(self, name, ok, detail=""):
        check(f"{self.engine}: {name}", ok, detail)

    def done(self, p, name):
        self.check(f"{name}: no errors logged", not p.errors, p.errors[:3])
        p.context.close()


SIDEWAYS = "document.documentElement.scrollWidth - document.documentElement.clientWidth"
# Text that is cut off or spills out of its own box.
SPILL = """() => [...document.querySelectorAll('h1,h2,h3,p,a,button,span')].filter(e => {
  const r = e.getBoundingClientRect();
  if (!r.width || !r.height || !e.textContent.trim() || e.closest('.visually-hidden') || e.closest('.sky') || e.closest('.heritage-strip')) return false;
  return r.left < -1 || r.right > innerWidth + 1;
}).map(e => e.className + ':' + e.textContent.trim().slice(0, 30))"""


def check_layout(s):
    for w, h in WIDTHS:
        p = s.page(w, h, touch=w < 900)
        for route in ("", "heritage/", "read/the-quiet-bear/", "heritage/read/the-foot-that-said-ram/", "nope/"):
            s.open(p, route)
            name = f"{w}x{h} /{route}"
            s.check(f"{name}: no sideways scroll", p.evaluate(SIDEWAYS) <= 0, p.evaluate(SIDEWAYS))
            spill = p.evaluate(SPILL)
            s.check(f"{name}: all words inside the screen", not spill, spill[:4])
            s.check(f"{name}: one h1", p.locator("h1").count() == 1, p.locator("h1").count())
        p.errors = [e for e in p.errors if "404" not in e]  # the unknown address itself
        s.done(p, f"{w}x{h}")


def check_every_story(s):
    """Every page of every story, in every language and level it ships."""
    for touch, (w, h) in ((False, (1440, 900)), (True, (375, 667)), (True, (844, 390))):
        if touch and s.engine == "chromium" and w == 844:
            continue
        p = s.page(w, h, touch=touch, reduced_motion="reduce")
        jobs = [("read", b, l, None) for b in BOOKS for l in ("en", "hi", "gu", "es", "fr")]
        jobs += [("heritage/read", b, l, v) for b in RAMKABIR for l in ("en", "hi", "gu")
                 for v in ("kids", "adults", "seniors")]
        s.open(p)
        for kind, book, lang, level in jobs:
            p.evaluate("([l, v]) => { localStorage.clear(); localStorage.setItem('fablewick.lang', l);"
                       "localStorage.setItem('ramkabir.lang', l); if (v) localStorage.setItem('ramkabir.level', v) }",
                       [lang, level])
            s.open(p, f"{kind}/{book['slug']}/")
            name = f"{w}x{h} {book['slug']} {lang} {level or ''}"
            try:
                p.wait_for_function("l => document.documentElement.lang === l", arg=lang, timeout=3000)
                right = True
            except PlaywrightError:
                right = False
            s.check(f"{name}: opens in its language", right)
            p.click(".leaf-actions .btn >> nth=-1")
            bad = []
            for _ in range(20):
                if p.locator(".leaf-ending").count():
                    break
                place = p.inner_text(".stage-place p")
                state = p.evaluate("""async () => {
                  const t = document.querySelector('.leaf-text'), l = document.querySelector('.leaf');
                  const i = document.querySelector('.leaf .glow-art-picture');
                  await i.decode().catch(() => 0);
                  l.scrollTop = 1e6;
                  const last = t.lastElementChild.getBoundingClientRect(), bar = document.querySelector('.stage-bottom').getBoundingClientRect();
                  l.scrollTop = 0;
                  const first = t.firstElementChild.getBoundingClientRect(), top = document.querySelector('.stage-top').getBoundingClientRect();
                  const box = i.getBoundingClientRect();
                  return { words: t.textContent.trim().length, art: i.naturalWidth, ratio: box.width / box.height,
                    wide: t.scrollWidth - t.clientWidth, end: last.bottom <= bar.top + 1, start: first.top >= top.bottom - 1 };
                }""")
                if not (state["words"] > 10 and state["art"] > 0 and state["wide"] <= 0 and state["end"]
                        and state["start"] and abs(state["ratio"] - 16 / 9) < 0.02):
                    bad.append((place, state))
                p.click(".turn-next")
                p.wait_for_function("t => document.querySelector('.stage-place p').textContent !== t", arg=place)
            s.check(f"{name}: every page shows its picture and all its words", not bad, bad[:2])
            s.check(f"{name}: reaches the end", p.locator(".leaf-ending").count() == 1)
        s.done(p, f"{w}x{h} every story")


def check_library(s):
    p = s.page(permissions=["clipboard-read", "clipboard-write"] if s.engine == "chromium" else [],
               init="window.__mail = []; window.__openMail = (h) => window.__mail.push(h)")
    s.open(p)
    s.check("library: 11 stories", p.locator(".story").count() == len(BOOKS) == 11, p.locator(".story").count())
    s.check("library: 5 Ramkabir covers", p.locator(".heritage-strip a").count() == 5)
    s.check("library: tonight's story leads", p.inner_text(".story-kicker") == "Tonight’s story")
    lead = p.get_attribute(".story-lead", "href")
    s.check("library: Start reading opens that story", p.get_attribute(".hero .btn", "href") == lead, lead)

    # Every picture arrives, every card is shown once scrolled to.
    height = p.evaluate("document.documentElement.scrollHeight")
    for y in range(0, height, 450):
        p.evaluate(f"scrollTo(0, {y})")
        p.wait_for_timeout(60)
    p.wait_for_timeout(1300)
    broken = p.evaluate("[...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src)")
    s.check("library: every picture loads", not broken, broken[:3])
    hidden = p.evaluate("[...document.querySelectorAll('.reveal')].filter(e => getComputedStyle(e).opacity < 1).length")
    s.check("library: nothing stays hidden", hidden == 0, hidden)

    # Buttons in About.
    links = p.eval_on_selector_all(".about a", "a => a.map(x => [x.href, x.target, x.rel])")
    s.check("about: mannp.com and LinkedIn open in a new tab",
            [l[0] for l in links] == ["https://mannp.com/", "https://www.linkedin.com/in/mann09patel/"]
            and all(l[1] == "_blank" and "noopener" in l[2] for l in links), links)
    p.click(".about .btn:has-text('Email')")
    p.wait_for_function("window.__mail.length === 1")
    s.check("about: Email opens mail", p.evaluate("window.__mail[0]") == "mailto:mann09patel@gmail.com")
    if s.engine == "chromium":
        s.check("about: Email copies the address",
                p.evaluate("navigator.clipboard.readText()") == "mann09patel@gmail.com")
        for label, value in (("Venmo", "@youngceltic18"), ("Zelle", "732-491-3448")):
            row = p.locator(".support-row", has_text=label)
            row.locator("button").click()
            p.wait_for_timeout(80)
            s.check(f"support: {label} copies", p.evaluate("navigator.clipboard.readText()") == value)
            s.check(f"support: {label} says Copied", row.locator("button").inner_text() == "Copied")

    # Languages: chips, header menu, and it is remembered.
    for lang, script in (("hi", DEVANAGARI), ("gu", GUJARATI), ("es", None), ("fr", None), ("en", None)):
        p.click(f".hero-languages button[lang={lang}]")
        s.check(f"language {lang}: page says so", p.evaluate("document.documentElement.lang") == lang)
        if script:
            for sel in (".hero-line", ".hero .btn", ".bar-nav", ".story-title", ".shelf .section-title", ".site-footer"):
                s.check(f"language {lang}: {sel} is translated", bool(script.search(p.locator(sel).first.inner_text())))
    p.click(".bar-button")
    p.click(".bar-popover button[lang=gu]")
    s.check("language: header menu closes after a pick", p.locator(".bar-popover").count() == 0)
    s.check("language: focus returns to its button",
            p.evaluate("document.activeElement.classList.contains('bar-button')"))
    p.reload()
    p.wait_for_selector("main")
    s.check("language: remembered", p.evaluate("document.documentElement.lang") == "gu")
    p.click(".bar-button")
    p.keyboard.press("Escape")
    s.check("language: Escape closes the menu", p.locator(".bar-popover").count() == 0)
    p.click(".bar-button")
    p.mouse.click(400, 600)
    s.check("language: a press outside closes the menu", p.locator(".bar-popover").count() == 0)
    s.done(p, "library")


def check_moves(s):
    """Getting around: About from anywhere, scroll kept, Back, lost pages."""
    p = s.page(reduced_motion="reduce")
    s.open(p, "heritage/")
    p.evaluate("window.__same = 1")
    p.click(".bar-nav a >> nth=2")
    p.wait_for_selector("#about")
    p.wait_for_timeout(400)
    top = p.evaluate("document.querySelector('#about').getBoundingClientRect().top")
    s.check("About from Ramkabir lands on About", p.evaluate("window.__same") == 1 and abs(top - 52) < 4, top)

    s.open(p)
    card = p.locator(".story").nth(7)
    card.scroll_into_view_if_needed()
    p.wait_for_timeout(300)
    before = p.evaluate("scrollY")
    card.click()
    p.wait_for_selector(".stage")
    p.click(".stage-home")
    p.wait_for_selector(".shelf")
    p.wait_for_timeout(200)
    s.check("closing a story puts the keyboard on its card",
            p.evaluate("document.activeElement === document.querySelectorAll('.story')[7]"))
    s.check("closing a story returns to the same spot", abs(p.evaluate("scrollY") - before) < 3,
            [before, p.evaluate("scrollY")])
    s.open(p, "read/not-a-story/")
    s.check("unknown story: says so", "library" in p.inner_text("h1"))
    p.click("main a")
    p.wait_for_selector(".hero-logo")
    s.check("unknown story: leads back to the library", p.url == BASE, p.url)
    p.errors = [e for e in p.errors if "404" not in e]
    s.done(p, "moves")

    p = s.page(390, 844, touch=True)
    s.open(p, "heritage/")
    s.check("phone: links fold into the menu", not p.is_visible(".bar-nav"))
    p.click(".bar-menu-button")
    s.check("phone: menu opens", p.locator(".bar-menu a").count() == 3)
    p.keyboard.press("Escape")
    s.check("phone: Escape closes the menu", p.locator(".bar-menu").count() == 0)
    p.click(".bar-menu-button")
    p.click(".bar-menu a >> nth=0")
    p.wait_for_selector(".hero-logo")
    s.check("phone: menu goes to the library and closes", p.locator(".bar-menu").count() == 0)
    p.locator(".heritage-strip").scroll_into_view_if_needed()
    strip = p.evaluate("(e => [e.scrollWidth > e.clientWidth, getComputedStyle(e).overflowY, e.children.length])(document.querySelector('.heritage-strip'))")
    s.check("phone: five Ramkabir covers slide sideways only", strip == [True, "hidden", 5], strip)
    small = p.evaluate("""[...document.querySelectorAll('a,button')].filter(e => {
      const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5) }).map(e => e.outerHTML.slice(0, 80))""")
    s.check("phone: every button is at least 44 tall and wide", not small, small[:3])
    s.done(p, "phone menu")


def check_heritage(s):
    p = s.page()
    s.open(p, "heritage/")
    s.check("ramkabir: 5 stories", p.locator(".story").count() == 5)
    for i, want in ((1, DEVANAGARI), (2, GUJARATI)):
        p.click(".bar-button")
        s.check("ramkabir: header offers its 3 languages", p.locator(".bar-popover .lang-option").count() == 3)
        p.click(f".bar-popover .lang-option >> nth={i}")
        s.check("ramkabir: header language changes the page", bool(want.search(p.inner_text(".native-name"))))
    p.click(".hero-languages button[lang=en]")
    p.click(".segmented button >> nth=2")
    p.reload()
    p.wait_for_selector("main")
    s.check("ramkabir: level remembered", p.get_attribute(".segmented button >> nth=2", "aria-pressed") == "true")
    hrefs = p.eval_on_selector_all(".about a", "a => a.map(x => x.href)")
    s.check("ramkabir: source links", hrefs == ["https://ramkabir.org/", "https://www.njbhagatsamaj.org/"], hrefs)

    # The level chosen on the shelf is the level in the story, and back.
    p.click(".story >> nth=1")
    p.click(".leaf-actions .btn")
    seniors = p.inner_text(".leaf-text")
    p.click(".tool-aa")
    s.check("ramkabir reader: opens at the chosen level",
            p.get_attribute(".options .segmented button >> nth=2", "aria-pressed") == "true")
    p.click(".options .segmented button >> nth=0")
    kids = p.inner_text(".leaf-text")
    s.check("ramkabir reader: level changes the words, not the page",
            kids != seniors and p.inner_text(".stage-place p").startswith("1 "))
    p.click(".options .lang-option >> nth=2")
    s.check("ramkabir reader: language changes the words", bool(GUJARATI.search(p.inner_text(".leaf-text"))))
    p.keyboard.press("Escape")
    p.click(".stage-home")
    p.wait_for_selector(".hero-ramkabir .wordmark")
    s.check("ramkabir: shelf follows the level and language picked in a story",
            p.get_attribute(".segmented button >> nth=0", "aria-pressed") == "true"
            and bool(GUJARATI.search(p.inner_text(".native-name"))))

    # A language Ramkabir does not have falls back to English there only.
    s.open(p)
    p.click(".hero-languages button[lang=es]")
    p.click(".bar-nav a >> nth=1")
    p.wait_for_selector(".hero-ramkabir .wordmark")
    s.check("ramkabir: Spanish readers get English", p.evaluate("document.documentElement.lang") == "en")
    p.click(".bar-nav a >> nth=0")
    p.wait_for_selector(".hero-logo")
    p.wait_for_timeout(300)  # the language is set just after the logo appears
    s.check("ramkabir: and Spanish again in the library", p.evaluate("document.documentElement.lang") == "es")
    s.done(p, "ramkabir")


def check_reader(s):
    p = s.page()
    s.open(p, "read/the-quiet-bear/")
    s.check("cover: one clear button", not p.is_visible(".turn-next") and not p.is_visible(".turn-back"))
    p.keyboard.press("Tab")
    p.focus(".leaf-actions .btn")
    p.keyboard.press("Enter")
    s.check("Begin opens page 1", p.inner_text(".stage-place p") == "1 of 5")
    s.check("keyboard focus moves to the page", p.evaluate("document.activeElement.classList.contains('leaf')"),
            p.evaluate("document.activeElement.outerHTML.slice(0,80)"))
    ring = "getComputedStyle(document.querySelector('.leaf')).outlineStyle + getComputedStyle(document.querySelector('.glow-art-picture')).outlineStyle"
    s.check("a page turn draws no ring", p.evaluate(ring) == "nonenone", p.evaluate(ring))
    p.keyboard.press("ArrowRight")
    s.check("right arrow turns on", p.inner_text(".stage-place p") == "2 of 5")
    p.keyboard.press("ArrowLeft")
    s.check("left arrow turns back", p.inner_text(".stage-place p") == "1 of 5")
    p.click(".dot >> nth=3")
    s.check("a dot jumps to its page", p.inner_text(".stage-place p") == "3 of 5"
            and p.get_attribute(".dot >> nth=3", "aria-current") == "step")

    # Aa: text size, remembered; Escape closes the menu and not the story.
    size = lambda: float(p.evaluate("parseFloat(getComputedStyle(document.querySelector('.leaf-text')).fontSize)"))
    first = size()
    p.click(".tool-aa")
    for _ in range(3):
        p.click(".text-size button >> nth=1")
    s.check("text size grows", size() > first * 1.4, [first, size()])
    s.check("text size stops at the largest", p.is_disabled(".text-size button >> nth=1"))
    p.keyboard.press("Escape")
    s.check("Escape closes the menu, not the story",
            p.locator(".options").count() == 0 and p.locator(".stage").count() == 1)
    s.check("no sideways scroll at the largest size", p.evaluate("(l => l.scrollWidth - l.clientWidth)(document.querySelector('.leaf'))") <= 0)

    # Language switch keeps the page.
    p.click(".tool-aa")
    p.click(".options .lang-option >> nth=1")
    s.check("language switch keeps your page", DEVANAGARI.search(p.inner_text(".leaf-text")) and p.inner_text(".stage-place p") == "3 / 5",
            p.inner_text(".stage-place p"))
    p.click(".options .lang-option >> nth=0")
    p.keyboard.press("Escape")

    # Leave half way: the library offers it, and the cover resumes it.
    p.keyboard.press("Escape")
    p.wait_for_selector(".hero-logo")
    s.check("Escape closes the story", True)
    s.check("library offers the half-read story", p.inner_text(".story-kicker") == "Continue reading"
            and "quiet-bear" in p.get_attribute(".hero .btn", "href"))
    p.click(".hero .btn")
    s.check("cover offers the page you left", p.locator(".leaf-actions .btn").first.inner_text() == "Continue from page 3")
    p.locator(".leaf-actions .btn").first.click()
    s.check("and goes there", p.inner_text(".stage-place p") == "3 of 5")
    p.click(".turn-next")
    p.click(".dot >> nth=0")
    s.check("the cover offers the latest page", p.locator(".leaf-actions .btn").first.inner_text() == "Continue from page 4")
    p.locator(".leaf-actions .btn").first.click()
    p.click(".turn-back")
    s.check("text size remembered", size() > first * 1.4)
    for _ in range(3):
        p.click(".turn-next")
    s.check("the end: says so", p.inner_text("h1") == "The End" and not p.is_visible(".turn-next"))
    p.click(".leaf-actions .btn >> nth=0")
    p.wait_for_function("!location.pathname.includes('quiet-bear')")
    p.wait_for_selector(".leaf-cover:not(.leaf-ending)")
    s.check("next story opens at its cover", p.locator(".leaf-cover h1").count() == 1
            and p.locator(".leaf-actions .btn").count() == 1)
    s.open(p)
    s.check("a finished story is not offered again", p.inner_text(".story-kicker") == "Tonight’s story")
    s.done(p, "reader")

    # Full screen brings the sky along and leaves with the story.
    if s.engine == "chromium":
        p = s.page()
        s.open(p, "read/the-quiet-bear/")
        if p.locator(".tool-fullscreen").count():
            p.click(".tool-fullscreen")
            p.wait_for_function("document.fullscreenElement")
            s.check("full screen includes the stars", p.evaluate("document.fullscreenElement.contains(document.querySelector('.sky'))"))
            p.click(".dot >> nth=-1")
            p.click(".leaf-actions .btn >> nth=0")
            p.wait_for_selector(".leaf-cover:not(.leaf-ending)")
            p.wait_for_timeout(400)
            s.check("the next story stays in full screen", p.evaluate("!!document.fullscreenElement"))
            p.click(".stage-home")
            p.wait_for_selector(".hero-logo")
            p.wait_for_function("!document.fullscreenElement")
            s.check("closing the story closes full screen", True)
        s.done(p, "full screen")

    # A voice that exists is used; one that doesn't leaves the button off.
    speech = """const spoken = []; window.__spoken = spoken;
      const fake = { getVoices: () => [{ lang: 'en-US', name: 'T', default: true, localService: true, voiceURI: 'T' }],
        speak: (u) => spoken.push(u.text), cancel() {}, pause() { spoken.push('||') }, resume() { spoken.push('>') },
        addEventListener() {}, removeEventListener() {} };
      Object.defineProperty(window, 'speechSynthesis', { value: fake });
      window.SpeechSynthesisUtterance = function (t) { this.text = t };"""
    p = s.page(init=speech)
    s.open(p, "read/the-quiet-bear/")
    p.click(".leaf-actions .btn")
    p.click(".tool-voice")
    s.check("read aloud speaks this page", p.evaluate("__spoken[0]").startswith("Wren the small"), p.evaluate("__spoken"))
    p.click(".tool-voice")
    p.click(".tool-voice")
    s.check("read aloud pauses and goes on", p.evaluate("__spoken.slice(1).join('')") == "||>")
    p.click(".tool-aa")
    p.click(".options .lang-option >> nth=2")
    s.check("read aloud is off without a voice", p.is_disabled(".tool-voice"))
    s.done(p, "read aloud")


def check_touch(s):
    p = s.page(390, 844, touch=True)
    s.open(p, "read/the-quiet-bear/")
    p.tap(".leaf-actions .btn")
    swipe = """([x1, y1, x2, y2]) => { const v = document.querySelector('.leaf-text');
      const f = (t, x, y) => v.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
      f('pointerdown', x1, y1); f('pointerup', x2, y2) }"""
    p.evaluate(swipe, [300, 400, 120, 410])
    s.check("swipe left turns on", p.inner_text(".stage-place p") == "2 of 5")
    p.evaluate(swipe, [120, 400, 300, 390])
    s.check("swipe right turns back", p.inner_text(".stage-place p") == "1 of 5")
    p.evaluate(swipe, [300, 600, 230, 300])
    s.check("scrolling never turns the page", p.inner_text(".stage-place p") == "1 of 5")
    p.tap(".tool-aa")
    box = p.locator(".options").bounding_box()
    s.check("reading options fit the phone", box["x"] >= 0 and box["x"] + box["width"] <= 390 and box["y"] + box["height"] <= 844, box)
    s.done(p, "touch")
    for w in (320, 344, 360, 375, 390):
        p = s.page(w, 640, touch=True)
        for lang in ("en", "hi", "gu", "es", "fr"):
            s.open(p)
            p.evaluate("l => localStorage.setItem('fablewick.lang', l)", lang)
            s.open(p, "read/the-quiet-bear/")
            p.tap(".leaf-actions .btn >> nth=-1")
            box = [p.locator(q).bounding_box() for q in (".turn-back", ".dots", ".turn-next")]
            s.check(f"{w} {lang}: back, dots and next share the row", box[0]["x"] >= 8 and box[2]["x"] + box[2]["width"] <= w - 8
                    and box[0]["x"] + box[0]["width"] <= box[1]["x"] + 1 and box[1]["x"] + box[1]["width"] <= box[2]["x"] + 1 and box[1]["width"] >= 140, box)
        s.done(p, f"{w} bottom row")
    p = s.page(667, 375, touch=True)
    s.open(p, "heritage/read/the-foot-that-said-ram/")
    p.tap(".tool-aa")
    box = p.locator(".options").bounding_box()
    s.check("reading options fit a phone on its side", box["y"] + box["height"] <= 375, box)
    s.done(p, "sideways phone")


def check_sky(s):
    count = "[...document.querySelectorAll('.star')].filter(e => getComputedStyle(e).display !== 'none')"
    for route in ("", "heritage/", "read/tulis-whistle/", "heritage/read/jivanji/"):
        if route.endswith("jivanji/"):
            route = f"heritage/read/{RAMKABIR[-1]['slug']}/"
        p = s.page()
        s.open(p, route)
        s.check(f"sky /{route}: stars twinkle", p.evaluate(f"{count}.filter(e => getComputedStyle(e).animationName === 'twinkle').length") == 84)
        s.check(f"sky /{route}: the glow breathes", p.evaluate("getComputedStyle(document.querySelector('.sky-horizon')).animationName") == "breathe")
        p.wait_for_timeout(1400)
        lamp = float(p.evaluate("getComputedStyle(document.querySelector('.sky-lamp')).opacity"))
        s.check(f"sky /{route}: lamp glow only on Ramkabir", lamp == (1 if route.startswith("heritage") else 0), lamp)
        s.done(p, f"sky /{route}")
    p = s.page()
    s.open(p)
    s.check("candle flickers behind the flame", p.evaluate("getComputedStyle(document.querySelector('.hero-candle')).animationName") == "candle")
    p.hover(".story >> nth=2")
    p.wait_for_timeout(700)
    s.check("cards glow under the pointer", "242, 160, 90" in p.evaluate("getComputedStyle(document.querySelectorAll('.story')[2]).boxShadow"))
    s.done(p, "glows")
    p = s.page(reduced_motion="reduce")
    s.open(p)
    s.check("reduced motion: stars stay, still", p.evaluate(f"{count}.every(e => getComputedStyle(e).animationName === 'none')"))
    s.done(p, "reduced motion")


def luminance(c):
    f = [v / 255 / 12.92 if v / 255 <= 0.03928 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in c[:3]]
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]


def check_contrast(s):
    """Real pixels: hide the words, photograph what is behind them, and
    compare the words' colour with the lightest thing there (stars aside)."""
    if s.engine != "chromium":
        return  # same colours in both; WebKit on Windows won't hide its made-up bold for the photograph
    seen = {}
    for w, h in ((390, 844), (1440, 900)):
        for route in ("", "heritage/", "read/the-quiet-bear/", "heritage/read/the-foot-that-said-ram/"):
            for step in (0, 1, 9) if "read/" in route else (0,):
                p = s.page(w, h, reduced_motion="reduce")
                s.open(p, route)
                if step == 1:
                    p.click(".leaf-actions .btn")
                if step == 9:
                    p.click(".dot >> nth=-1")
                p.add_style_tag(content=".star{display:none!important} .sky-horizon{opacity:1!important}")
                total = p.evaluate("document.documentElement.scrollHeight")
                for y in range(0, max(total - h, 0) + 1, 260):
                    p.evaluate(f"scrollTo(0, {y})")
                    p.wait_for_timeout(60)
                    words = p.evaluate("""() => { const out = []; const w = document.createTreeWalker(document.body, 4);
                      while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.data.trim()) continue;
                        if (e.closest('.visually-hidden,.sky,script,style')) continue;
                        const cs = getComputedStyle(e); if (cs.visibility === 'hidden') continue;
                        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
                        const bar = e.closest('.bar'); const top = document.querySelector('.bar');
                        if (b.top < (bar || !top ? 0 : top.offsetHeight) || b.bottom > innerHeight || b.width < 2 || b.left < 0) continue;
                        const size = parseFloat(cs.fontSize);
                        out.push({ t: n.data.trim().slice(0, 34), c: cs.color.match(/[\\d.]+/g).map(Number), off: !!e.closest(':disabled'),
                          big: size >= 24 || (size >= 18.6 && +cs.fontWeight >= 700), b: [b.left, b.top, b.right, b.bottom] }) }
                      return out }""")
                    p.evaluate("document.documentElement.classList.add('__no')")
                    tag = p.add_style_tag(content=".__no *{color:transparent!important;text-shadow:none!important;transition:none!important} .__no svg{visibility:hidden!important}")
                    p.wait_for_timeout(120)
                    img = Image.open(io.BytesIO(p.screenshot())).convert("RGB")
                    p.evaluate("document.documentElement.classList.remove('__no')")
                    tag.evaluate("e => e.remove()")
                    for word in words:
                        if word["off"]:
                            continue
                        l, t, r, b = (int(v) for v in word["b"])
                        crop = img.crop((l, t, max(r, l + 1), max(b, t + 1)))
                        crop.thumbnail((60, 60))
                        fg = luminance(word["c"])
                        px = [luminance(c) for _, c in crop.getcolors(99999)]
                        ratio = min((max(fg, v) + 0.05) / (min(fg, v) + 0.05) for v in px)
                        need = 3 if word["big"] else 4.5
                        key = (w, route, step, word["t"])
                        if ratio < need and (key not in seen or ratio < seen[key]):
                            seen[key] = round(ratio, 2)
                p.context.close()
    s.check("contrast: every word clears 4.5 to 1 (3 to 1 when large)", not seen, list(seen.items())[:12])


if not LIVE:
    serve_like_pages.start(PORT)
print(f"checking {BASE}")
check_files()
with sync_playwright() as pw:
    for engine in ENGINES:
        browser = getattr(pw, engine).launch()
        site = Site(browser, engine)
        for part in (check_layout, check_library, check_moves, check_heritage, check_reader, check_touch, check_sky,
                     check_contrast, check_every_story):
            before = passed + len(failed)
            try:
                part(site)
            except Exception as e:  # a crash in one part must not hide the rest
                check(f"{engine}: {part.__name__} ran to the end", False, f"{type(e).__name__}: {str(e)[:500]}")
            print(f"{engine} {part.__name__}: {passed + len(failed) - before} checks", flush=True)
        browser.close()

print(f"\n{passed} passed, {len(failed)} failed")
for f in failed:
    print("  FAIL", f)
sys.exit(1 if failed else 0)
