"""Check real land projection, direct manipulation and reduced motion."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome")
 for w,h,layout in [(1440,900,''),(390,844,'focus'),(1280,720,'duo')]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='no-preference')
  t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1')")
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark&layout='+layout+'#/speaking',wait_until='domcontentloaded')
  land=t.locator('.globe-land')
  land.wait_for(timeout=5000)
  def moves():
   a=land.get_attribute('d')
   t.wait_for_timeout(420)
   return a!=land.get_attribute('d')
  t.wait_for_timeout(1100)
  assert moves(), 'globe stopped'
  r=t.locator('.tour-globe svg').first.bounding_box()
  x,y=r['x']+r['width']*.5,r['y']+r['height']*.32
  t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+40,y,steps=4)
  t.wait_for_timeout(100)
  assert not moves(),'drifting during drag'
  t.mouse.up()
  assert moves(),'no restart after drag'
  if not layout:
   for year in [2025,2026,2026]:
    t.locator('.tp-year').filter(has_text=str(year)).click()
    assert not t.locator('.globe-marker.active').count()
   assert t.locator('.year-places button').count()==6
   t.locator('.year-places button[aria-label="JAPÓN"]').click()
  else:
   t.locator('.tp-places button').nth(1).click()
  t.wait_for_timeout(1000)
  assert 'JAPÓN' in t.locator('.globe-marker.active').text_content()
  assert moves(),'no restart after selection'
  t.emulate_media(reduced_motion='reduce')
  t.wait_for_timeout(150)
  assert not moves(),'reduced motion'
  t.emulate_media(reduced_motion='no-preference')
  assert moves()
  print(w,'passed',flush=True)
  t.close()
