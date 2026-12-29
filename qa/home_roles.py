from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
 for w,h,lang in [(1434,757,"en"),(320,680,"es"),(390,844,"es"),(1280,720,"es")]:
  motion=w in (1434,320)
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion="no-preference" if motion else "reduce",device_scale_factor=min(1,950/w))
  t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1')")
  t.goto(f'http://127.0.0.1:4186/?lang={lang}&theme=dark#/profile')
  q=t.locator
  q('.hs-intro').wait_for()
  assert not q('.backdrop img').count()
  assert q('.hs-intro .role-live').count()==1
  t.evaluate('document.fonts.ready')
  t.wait_for_timeout(550)
  y=q('.hs-role').bounding_box()['y']
  if motion:
   expect(q('.role-live')).to_have_text('DEVSECOPS ARCHITECT' if lang=='en' else 'ARQUITECTO DEVSECOPS',timeout=6200)
  else:
   expect(q('.role-live .caret')).to_be_hidden()
  assert abs(q('.hs-role').bounding_box()['y']-y)<1
  assert q('.hs-intro').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  t.screenshot(path=f'/tmp/home39-{w}.png')
  t.evaluate("location.hash='/projects'")
  q('.cd-view').wait_for()
  assert not q('.backdrop img').count()
  print(w,'ok',flush=True)
  t.close()
