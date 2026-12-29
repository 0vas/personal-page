"""Run with uv run --with playwright --with pillow --with zxing-cpp python qa/contact_qr.py"""
import io
from PIL import Image
from playwright.sync_api import sync_playwright
import zxingcpp
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h in [(320,680),(360,740),(390,844),(1440,900)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=1,has_touch=True)
  t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1');sessionStorage.setItem('ovas-contact-ring-3','1')")
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark#/contact',wait_until='domcontentloaded')
  card=t.locator('.light-card')
  card.wait_for()
  expected=t.locator('.card-actions a[download$=".vcf"]').evaluate('e=>decodeURIComponent(e.href.split(",")[1])')
  t.wait_for_timeout(650)
  code=t.locator('.contact-qr svg')
  pixels=Image.open(io.BytesIO(code.screenshot())).convert("RGB")
  assert any(r>160 and b>g+18 for r,g,b in pixels.get_flattened_data()),"Missing violet foil"
  assert any(min(rgb)>240 for rgb in pixels.get_flattened_data()),"Missing specular reflection"
  for active in (False,True):
   if active:
    if w<500:card.tap()
    else:card.hover(position=dict(x=165,y=110))
    t.wait_for_timeout(250)
   qr=zxingcpp.read_barcode(Image.open(io.BytesIO(t.screenshot())))
   assert qr and qr.text==expected,(w,active)
  t.emulate_media(reduced_motion="reduce")
  t.wait_for_timeout(500)
  still=code.screenshot()
  t.wait_for_timeout(220)
  assert still==code.screenshot()
  qr=zxingcpp.read_barcode(Image.open(io.BytesIO(still)))
  assert qr and qr.text==expected
  t.locator('.contact-qr').click(timeout=2000)
  t.locator('.qr-reader[open]').wait_for(timeout=1500)
  qr=zxingcpp.read_barcode(Image.open(io.BytesIO(t.screenshot())),try_invert=False)
  assert qr and qr.text==expected
  t.keyboard.press('Escape')
  assert not t.locator('.qr-reader[open]').count()
  print(w,'QR ok')
  t.close()
