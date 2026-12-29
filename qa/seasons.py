from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h,theme in [(1434,757,'light'),(1280,720,'dark'),(390,844,'light'),(320,680,'dark')]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce',device_scale_factor=min(1,990/w))
  t.goto(f'http://127.0.0.1:4186/?lang=es&theme={theme}#/speaking',wait_until='domcontentloaded')
  q=t.locator
  q('.globe-land').wait_for()
  for i,(events,places) in enumerate([(5,6),(4,5),(3,2)]):
   q('.tp-year').nth(i).click()
   assert q('.season-list button').count()==events
   assert q('.year-places button').count()==places
   assert q(".tp-world .year-places button .country-flag svg").count()==places
   assert not q(".year-places select").count()
   assert not q('.globe-marker.active').count()
   assert q('.screen').evaluate('e=>e.scrollWidth===e.clientWidth')
   if w>900:assert q('.screen').evaluate('e=>e.scrollHeight===e.clientHeight')
   if i==0:
    t.wait_for_timeout(900)
    t.screenshot(path=f'/tmp/season30-{w}.png')
   for j in range(events):
    btn=q('.season-list button').nth(j)
    btn.click()
    expect(btn).to_have_attribute('aria-current','true')
    expect(q('.tp-story h2')).to_have_text(btn.inner_text().strip())
   for j in range(places):
    q('.year-places button').nth(j).click()
    expect(q('.globe-marker.active')).to_have_count(1)
    assert q('.screen').evaluate('e=>e.scrollTop===0')
  print(w,'ok')
  t.close()
