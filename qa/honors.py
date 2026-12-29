from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h,lang,theme in [(1434,757,'es','light'),(1440,900,'en','dark'),(390,844,'es','dark'),(320,680,'en','light')]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,960/w),reduced_motion='reduce')
  t.goto(f'http://127.0.0.1:4186/?lang={lang}&theme={theme}#/education',wait_until='domcontentloaded')
  q=t.locator
  q('.niche').first.wait_for()
  right=q('.scene-education').evaluate('e=>e.getBoundingClientRect().right')
  assert abs(right-w*(1.17 if w>980 else 1))<2, (w,right)
  t.screenshot(path=f'/tmp/books34-{w}.png')
  q('.niche').first.click()
  expect(q('.distinction')).to_be_visible()
  expect(q('.honor-shield')).to_have_count(1)
  expect(q('.distinction')).to_contain_text('Tesis con Impacto')
  expect(q('.archive-body li')).to_have_count(3)
  t.evaluate('document.fonts.ready')
  assert q('.archive-body').evaluate('e=>e.scrollWidth<=e.clientWidth')
  t.screenshot(path=f'/tmp/edu{w}.png')
  for i in range(2):
   q('.archive-tools button').last.click()
   expect(q('.distinction,.honor-shield')).to_have_count(0)
   expect(q('.study-status')).to_be_visible()
   expect(q('.archive-body li')).to_have_count(1)
  print(w,'ok')
  t.close()
