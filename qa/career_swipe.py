from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome")
 t=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1')")
 t.goto("http://127.0.0.1:4186/?lang=es&theme=dark#/career")
 q=t.locator
 r=q('.hit').first
 r.wait_for()
 t.wait_for_timeout(700)
 initial=r.bounding_box()["y"]
 for y in (45,120,220,360):
  q('.screen').evaluate('(e,y)=>e.scrollTop=y',y)
  t.wait_for_timeout(55)
  assert q('.badge-pair').evaluate_all("rows=>rows.every(e=>getComputedStyle(e).opacity==='1' && getComputedStyle(e).transform==='none')")
  assert abs(initial-r.bounding_box()["y"]-y)<1
 q('.screen').evaluate('e=>e.scrollTop=0')
 a=r.bounding_box()
 c=t.context.new_cdp_session(t)
 for i in range(11):
  c.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[dict(x=a['x']+60,y=a['y']+90-i*16)]})
 c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 t.wait_for_timeout(250)
 assert q('.screen').evaluate('e=>e.scrollTop>0')
 assert q('.badge-pair').evaluate_all("rows=>rows.every(e=>getComputedStyle(e).opacity==='1'&&getComputedStyle(e).transform==='none')")
 t.wait_for_timeout(900)
 q('.hit').nth(2).tap()
 expect(q('.job-record')).to_have_attribute('data-open','true')
 t.wait_for_timeout(800)
 t.screenshot(path='/tmp/career-swipe.png')
 print('swipe + tap passed')

 t=b.new_page(viewport=dict(width=1434,height=757))
 t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1')")
 t.goto("http://127.0.0.1:4186/?lang=es&theme=dark#/career")
 t.locator('.hit').first.wait_for()
 t.wait_for_timeout(700)
 t.mouse.move(900,345)
 for delta,index in [(110,1),(300,2),(120,3),(-120,2),(-300,1),(-110,0)]:
  t.mouse.wheel(0,delta)
  t.wait_for_timeout(950)
  assert t.locator('.badge-pair').nth(index).evaluate("""row=>[...row.querySelectorAll('.card-place')].every(card=>{
   const box=card.getBoundingClientRect()
   return box.top>=document.querySelector('.chrome-top').getBoundingClientRect().bottom &&
          box.bottom<=document.querySelector('.chrome-bottom').getBoundingClientRect().top
  })"""),index
 print("wheel up and down passed")
