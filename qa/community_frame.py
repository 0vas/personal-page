from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h,theme in [(1420,760,'dark'),(1280,720,'light'),(390,844,'dark'),(320,680,'light'),(768,1024,'light'),(2560,1080,'dark')]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,960/w),reduced_motion='reduce')
  t.goto(f'http://127.0.0.1:4186/?theme={theme}&lang=es#/community',wait_until='domcontentloaded')
  pic=t.locator('.scene-community')
  pic.evaluate('e=>e.decode()')
  t.wait_for_timeout(350)
  r=pic.bounding_box()
  t.screenshot(path=f'/tmp/community31-{w}.png')
  x=(r['x']+.41*r['width'])/w
  y=(r['y']+.75*r['height'])/h
  print(w,x,y)
  if w<=980:assert .09<x<.2 and .28<y<.39
  else:assert .43<x<.58 and .4<y<.54
  t.close()
