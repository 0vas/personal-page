from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome")
 for w,h in [(1434,757),(1280,720),(1440,900),(1024,768),(1366,768),(1920,1080),(912,720)]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce',device_scale_factor=.7)
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark#/speaking',wait_until='domcontentloaded')
  t.locator('.season-panel').wait_for()
  t.evaluate('document.fonts.ready')
  frame=None
  for year,count in enumerate([5,4,3]):
   t.locator('.tp-year').nth(year).click()
   for i in range(count):
    t.wait_for_timeout(45)
    metrics=t.locator('.screen').evaluate("""e=>[e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth,Math.round(e.querySelector('.tp-media').getBoundingClientRect().height)]""")
    globe=t.locator('.tp-world .globe-shell').first.bounding_box()
    if frame is None:frame=globe
    assert all(abs(globe[k]-frame[k])<1 for k in frame),(w,year,i,frame,globe)
    assert t.locator('.season-list').evaluate('e=>e.scrollHeight<=e.clientHeight+1'),(w,year,i)
    if year==1 and i==0:t.screenshot(path=f'/tmp/tour{w}.png')
    assert max(metrics[:2])==0 and metrics[2]>=200,(w,year,i,metrics)
    t.locator('.tp-actions summary').click()
    assert t.locator('.screen').evaluate('e=>e.scrollHeight===e.clientHeight')
    t.locator('.tp-actions summary').click()
    t.locator('.tp-steps button').last.click()
  t.close()
