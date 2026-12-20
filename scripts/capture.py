"""Play through Bloom Studio in a real browser, check each step, and capture the README images.

Usage:  pip install playwright && playwright install chromium
        python3 scripts/capture.py
"""
import base64
import http.server
import re
import threading
from functools import partial
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "Screenshots"
ICONS = ROOT / "assets" / "icons"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}/"

BANNER = """async () => {
  const { HOUSE } = await import('./js/house.js'); const { renderPhoto } = await import('./js/bouquet.js');
  await document.fonts.load('500 150px "Bodoni Moda"');
  const W = 1920, H = 840, out = renderPhoto(W, H, { ...HOUSE[0], items: [], wrap: { m: 'none', c: 0 } }, { fit: 1 }), g = out.getContext('2d');
  const { drawBouquet, drawCast, drawScene } = await import('./js/bouquet.js');
  const T = { s: .68, x: 0, y: -4 }; drawScene(g, W, H, T, HOUSE[0]);
  [[2, 1240, .62], [1, 560, .62], [0, 900, .68]].forEach(([i, x, s]) => {
    const l = document.createElement('canvas'); l.width = W; l.height = H; const c = l.getContext('2d'), P = { s, x, y: 1158 * .68 - 1158 * s - 4 + (i ? -34 : 0) };
    c.translate(P.x, P.y); c.scale(s, s); drawBouquet(c, HOUSE[i]); drawCast(g, l, P, HOUSE[i], W, H); g.drawImage(l, 0, 0);
  });
  g.fillStyle = '#36161f'; g.font = '500 138px "Bodoni Moda"'; g.letterSpacing = '-2px'; g.fillText('Bloom', 96, 350); g.fillText('Studio', 96, 486);
  return out.toDataURL('image/jpeg', .9);
}"""
ICON = """async (size) => {
  const { sprite } = await import('./js/flowers.js'), c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d', { alpha: false }), f = g.createLinearGradient(0, 0, size, size); f.addColorStop(0, '#7d2a40'); f.addColorStop(1, '#3c0f1d');
  g.fillStyle = f; g.fillRect(0, 0, size, size); g.imageSmoothingQuality = 'high';
  for (const [a, k] of [[-.75, 'eucalyptus'], [.8, 'eucalyptus'], [2.4, 'olive'], [-2.5, 'olive']]) { g.save(); g.translate(size / 2, size / 2); g.rotate(a); g.drawImage(sprite(k, 0, 0, 1).img, -size * .36, -size * .6, size * .72, size * .72); g.restore(); }
  g.save(); g.shadowColor = 'rgba(25,0,10,.6)'; g.shadowBlur = size * .05; g.shadowOffsetY = size * .02; const d = size * .64; g.drawImage(sprite('peony', 0, 0, 1).img, (size - d) / 2, (size - d) / 2, d, d); g.restore();
  return c.toDataURL('image/png');
}"""


def write(path, data_url):
    path.write_bytes(base64.b64decode(data_url.split(",")[1]))


with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=3, has_touch=True, is_mobile=True)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_timeout(2500)
    for size in (180, 192, 512):
        write(ICONS / f"icon-{size}.png", page.evaluate(ICON, size))
    write(ROOT / "assets" / "banner.jpg", page.evaluate(BANNER))

    touch = ctx.new_cdp_session(page)

    def send(kind, *points):
        touch.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y} for x, y in points]})

    def drag(x0, y0, x1, y1, release=True):
        send("touchStart", (x0, y0))
        for i in range(1, 15):
            send("touchMove", (x0 + (x1 - x0) * i / 14, y0 + (y1 - y0) * i / 14))
            page.wait_for_timeout(16)
        if release:
            send("touchEnd")

    def tab(name):
        page.get_by_role("tab", name=name).tap()
        page.wait_for_timeout(700)

    def card(name):
        return page.locator("#cards .card", has_text=re.compile(f"^{re.escape(name)}$"))

    def world(x, y):
        """Screen position of a point on the 1000 x 1250 bouquet canvas."""
        b = page.locator("#stage").bounding_box()
        s = min(b["width"] / 960, b["height"] / 1215)
        return b["x"] + (b["width"] - 1000 * s) / 2 + x * s, b["y"] + (b["height"] - 1215 * s) / 2 - 12 * s + y * s

    def place(name, x, y, colour=None, form=None):
        c = card(name)
        c.scroll_into_view_if_needed()
        b, (tx, ty) = c.bounding_box(), world(x, y)
        drag(b["x"] + 45, b["y"] + 40, tx, ty + 44)
        page.wait_for_timeout(350)
        if colour:
            page.get_by_role("button", name=colour, exact=True).tap()
        if form:
            page.get_by_role("button", name=form, exact=True).tap()
        page.wait_for_timeout(250)

    def count():
        return page.evaluate("JSON.parse(localStorage['bloom.draft']).items.length")

    def shot(name):
        page.wait_for_timeout(2600)
        page.screenshot(path=SHOTS / f"{name}.jpg", type="jpeg", quality=92)

    page.screenshot(path=SHOTS / "01-home.jpg", type="jpeg", quality=92)
    page.tap("#new")
    page.wait_for_timeout(1200)

    # Arrange: greenery first, then blooms from the back to the front, all by drag.
    tab("Greens")
    for args in [("Eucalyptus", 250, 330), ("Eucalyptus", 755, 325), ("Olive", 400, 235), ("Olive", 610, 235)]:
        place(*args)
    tab("Flowers")
    for args in [("Baby’s breath", 500, 255), ("Tulip", 375, 320, "Plum"), ("Lily", 665, 350, "White"), ("Hydrangea", 265, 480, "Dusk blue")]:
        place(*args)
    card("Peony").scroll_into_view_if_needed()
    b, (x, y) = card("Peony").bounding_box(), world(505, 420)
    drag(b["x"] + 45, b["y"] + 40, x, y + 44, release=False)
    shot("02-flower-selection")
    send("touchEnd")
    page.wait_for_timeout(400)
    for args in [("Rose", 735, 520, "Dusty pink"), ("Rose", 380, 610, "Burgundy"), ("Ranunculus", 235, 615, "Peach"), ("Rose", 600, 625, "Ivory"), ("Anemone", 560, 285, "White")]:
        place(*args)
    assert count() == 14, count()

    # Turn and enlarge the ivory rose with its handle.
    send("touchStart", world(600, 625)); send("touchEnd")
    page.wait_for_timeout(400)
    g = page.locator("#grip").bounding_box()
    drag(g["x"] + 22, g["y"] + 22, g["x"] + 30, g["y"] + 12)
    shot("03-arranging")

    tab("Wrap")
    card("Fabric").tap()
    page.get_by_role("button", name="Sage", exact=True).tap()
    page.wait_for_timeout(400)
    shot("04-wrapping")
    tab("Ribbon")
    card("Double bow").tap()
    page.get_by_role("button", name="Dusty pink", exact=True).tap()
    card("Pearls").tap()
    shot("05-ribbon")
    tab("Scene")
    card("Rose clay").tap()
    page.get_by_role("button", name="On a plinth").tap()
    tab("Card")
    card("Ivory").tap()
    page.wait_for_timeout(400)
    page.fill("#cTo", "Dearest Lina")
    page.fill("#cMsg", "Thinking of you today")
    page.fill("#cFrom", "Sara")
    page.wait_for_timeout(500)
    page.evaluate("document.activeElement.blur()")
    shot("06-greeting-card")
    page.tap("#cardDialog .solid")
    page.wait_for_timeout(500)

    before = count()
    page.tap("#undo"); page.tap("#redo")
    assert count() == before
    page.tap("#finish")
    page.fill("#title", "Rose Clay Morning")
    page.evaluate("document.activeElement.blur()")
    shot("07-final-bouquet")
    page.tap("#save")
    page.wait_for_timeout(600)
    assert page.evaluate("JSON.parse(localStorage['bloom.gallery']).length") == 1

    # One-tap shapes, and the flower book.
    page.tap("#galleryBack")
    page.tap("#new")
    page.wait_for_timeout(900)
    page.locator(".card", has_text="See all").tap()
    page.wait_for_timeout(1500)
    assert page.locator("#bookGrid .card").count() == 26
    shot("08-all-flowers")
    page.locator("#bookGrid .card", has_text="Camellia").tap()
    page.wait_for_timeout(500)
    tab("Flowers")
    for name in ("Rose", "Ranunculus", "Peony"):
        card(name).tap()
        page.wait_for_timeout(250)
    tab("Wrap")
    card("Velvet").tap()
    page.get_by_role("button", name="Rose", exact=True).tap()
    page.get_by_role("button", name="Heart", exact=True).tap()
    tab("Shape")
    card("Heart").tap()
    assert count() >= 24, count()
    shot("09-heart-shape")
    tab("Wrap")
    card("Hat box").tap()
    tab("Shape")
    card("Round").tap()
    tab("Wrap")
    shot("10-hat-box")
    assert not errors, errors
    browser.close()
print("All steps passed, images captured.")
