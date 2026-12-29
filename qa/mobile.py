"""Browser regression checks for small screens and intact institutional marks."""
from playwright.sync_api import sync_playwright,expect
import os
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for w,h in [(320,680),(390,844),(768,1024),(1440,900)]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce",has_touch=True)
  t.set_default_timeout(5000)
  t.goto(os.getenv('URL','http://127.0.0.1:4186/')+'?lang=es&theme=dark#/certifications',wait_until='domcontentloaded')
  q=t.locator
  q('.lg-row').first.wait_for()
  assert q('.cb-item').evaluate_all("""a=>a.length===8 && a.every(b=>{let r=b.getBoundingClientRect(),s=b.querySelector('.dock-text').getBoundingClientRect();return s.x>=r.x-1&&s.right<=r.right+1&&r.x>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})""")
  if w<721:
   assert not q('.sun-chart').count(), 'chart should mount on demand'
   assert q('.cert-registry-action-slot input').bounding_box()['y']<h*.55
   q('.cert-map-toggle').tap()
   q('.sun-chart svg').first.wait_for()
   q('.sun-logo').first.tap()
   expect(q('.cert-up')).to_be_visible()
   q('.cert-map-toggle').tap()
   q('.cert-up').tap()
   expect(q('.lg-row')).to_have_count(62)
  q('.cb-item').nth(5).tap()
  for i,asset in enumerate(['uni.jpg','mit.jpg','hanyang.svg']):
   q('.niche').nth(i).tap()
   expect(q('.front svg.book-mark image').nth(i)).to_have_attribute('href','/assets/web/uni.webp' if i==0 else '/assets/orgs/'+asset)
   mark=q('.book-mini img')
   expect(mark).to_have_attribute('src','/assets/orgs/'+asset)
   assert mark.evaluate('async e=>{await e.decode();let s=getComputedStyle(e);return s.objectFit==="contain"&&s.filter==="none"&&s.maskImage==="none"}')
   t.keyboard.press('Escape')
  q('.cb-item').nth(3).tap()
  q('.tp-world svg').first.wait_for()
  count=0
  for idx,n in enumerate([5,4,3]):
   q('.tp-year').nth(idx).tap()
   expect(q('.season-list button')).to_have_count(n)
   seen=set()
   for _ in range(n):
    seen.add(q('.tp-story h2').inner_text())
    assert q('main:not([inert]) .screen').evaluate("e=>e.scrollWidth===e.clientWidth")
    q('.tp-steps button').last.tap()
   assert len(seen)==n
   count+=len(seen)
  print(w,'navigation, education, chart layout and',count,'talks passed',flush=True)
  t.close()
