from pathlib import Path
import sys,os
from playwright.sync_api import sync_playwright,expect
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h,lang,theme in [(1440,900,'es','dark'),(390,844,'es','light'),(1280,720,'en','light'),(320,680,'en','dark'),(768,1024,'es','dark')]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,1080/w),reduced_motion='reduce')
  t.set_default_timeout(3200)
  t.goto(f'http://127.0.0.1:4186/?lang={lang}&theme={theme}&section=expertise#/profile',wait_until='domcontentloaded')
  q=t.locator
  expect(q('.bio-card')).to_have_count(4)
  expect(q('.domain-list button')).to_have_count(6)
  t.wait_for_timeout(400)
  assert q('.screen').evaluate('e=>e.scrollTop>0')
  toggle=q('.bio-folder-toggle')
  expect(toggle).to_have_attribute('aria-expanded','true')
  if w>960:
   a=q('.bio-deck').bounding_box()
   box=q('.skill-studio').bounding_box()
   assert abs(a['y']+a['height']/2-box['y']-box['height']/2)<2
  t.screenshot(path=out/f'{w}.png')
  toggle.click()
  expect(toggle).to_have_attribute('aria-expanded','false')
  toggle.press('Enter')
  expect(toggle).to_have_attribute('aria-expanded','true')
  q('.bio-next').click()
  expect(q('.bio-card').nth(1)).to_have_class('bio-card is-front')
  q('.bio-prev').click()
  for i in range(4):
   tab=q('.bio-card.is-front button')
   assert tab.evaluate("e=>e.scrollHeight<=e.clientHeight+1 && e.scrollWidth<=e.clientWidth+1")
   expect(q('.bio-card').nth(i)).to_have_class('bio-card is-front')
   tab.click()
  for i,n in enumerate([4,8,6,6,5,6]):
   tab=q('.domain-list button').nth(i)
   tab.click()
   expect(tab).to_have_attribute('aria-selected','true')
   expect(q('.domain-tools li')).to_have_count(n)
   assert q('.screen').evaluate('e=>e.scrollWidth===e.clientWidth')
  tab.press('Home')
  expect(q('.domain-list button').first).to_have_attribute('aria-selected','true')
  t.wait_for_timeout(350)
  t.screenshot(path=out/f'{w}end.png')
  q('.skill-layers>g').first.locator('use').first.evaluate('e=>e.dispatchEvent(new MouseEvent("click",{bubbles:true}))')
  expect(q('.domain-list button').last).to_have_attribute('aria-selected','true')
  t.wait_for_timeout(350)
  assert q('.domain-tools').evaluate('e=>e.getBoundingClientRect().bottom<=document.querySelector(".chrome-bottom").getBoundingClientRect().top')
  if os.getenv('AXE_JS'):
   t.add_script_tag(path=os.environ['AXE_JS'])
   print(t.evaluate("""async()=> (await axe.run(document.querySelector('.expertise'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target])"""))
  print(w,'passed',flush=True)
  t.close()
