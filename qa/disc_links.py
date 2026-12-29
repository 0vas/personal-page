"""Exercise real canvas clicks, intercepting outbound project requests."""
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome",args=['--enable-unsafe-swiftshader'])
 for w,h in [(1440,900),(390,844)]:
  ctx=b.new_context(viewport=dict(width=w,height=h),has_touch=w<500,reduced_motion='reduce')
  ctx.route("https://**/*",lambda route:route.fulfill(content_type="text/html",body="preview"))
  t=ctx.new_page()
  t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1')")
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark#/projects')
  q=t.locator
  canvas=q('.cd-view canvas')
  canvas.wait_for()
  def hit(x,y):
   r=canvas.bounding_box()
   pos=dict(x=x*r['width'],y=y*r['height'])
   (canvas.tap if w<500 else canvas.click)(position=pos)
  for n in range(9):
   t.wait_for_timeout(300)
   if n==0:t.wait_for_timeout(1300);hit(.5,.5)
   else:q('.cd-links button').click()
   expect(q('.cd-credits')).to_be_visible(timeout=2000)
   t.wait_for_timeout(350)
   url=q('.cd-links a').first.evaluate('e=>e.href')
   with ctx.expect_page(timeout=2500) as popup:
    hit(.77,.36)
   page=popup.value
   page.wait_for_load_state()
   assert page.url==url,(page.url,url)
   page.close()
   expect(q('.cd-credits')).to_be_visible()
   hit(.23,.5)
   expect(q('.cd-credits')).to_have_count(0)
   q('.cd-title button').first.click()
  print(w,'ok',flush=True)
  ctx.close()
