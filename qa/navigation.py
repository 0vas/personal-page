from playwright.sync_api import sync_playwright,expect
import os
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for limited in [True,False]:
  t=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
  t.set_default_timeout(5000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  if limited:t.add_init_script("Object.defineProperty(navigator.connection,'saveData',{get:()=>true})")
  t.goto(os.getenv('URL','http://127.0.0.1:4186/')+'?lang=es#/profile',wait_until="domcontentloaded")
  t.locator('.hs-hero').wait_for()
  if limited:
   t.wait_for_timeout(1350)
   assert t.locator('main').count()==1
  t.evaluate('''async()=>{for(const i of [4,2,5,3,6,1]){document.querySelectorAll('.cb-item')[i].click();await new Promise(r=>setTimeout(r,55))}}''')
  expect(t.locator('main:not([inert])')).to_have_attribute('data-screen','career')
  t.wait_for_timeout(600)
  t.go_back()
  t.locator('.lg-row').first.wait_for()
  t.go_forward()
  t.locator('.hit').first.wait_for()
  t.locator('.cb-item').nth(5).tap()
  t.locator('.niche').first.tap()
  t.locator('.cb-item').nth(0).tap()
  t.locator('.hs-hero').wait_for()
  t.evaluate("document.activeElement.blur()")
  t.keyboard.press('ArrowRight')
  t.locator('.hit').first.wait_for()
  assert not errors,errors
  print('rapid navigation and history OK', limited)
  t.close()
