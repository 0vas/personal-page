from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome",args=['--enable-unsafe-swiftshader'])
 for w,h in [(1434,757),(390,844),(320,680),(1024,768)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,940/w))
  t.add_init_script("""sessionStorage.setItem('ovas-intro-v4','1');
  const native=document.startViewTransition.bind(document);
  document.startViewTransition=fn=>native(async()=>{
   await fn();
   const screen=document.querySelector('.screen[data-screen=profile]');
   if(screen)window.first=[screen.scrollTop,document.querySelector('.hs-numbers').getBoundingClientRect().bottom,screen.getBoundingClientRect().top];
  })""")
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark&section=expertise#/speaking')
  q=t.locator
  q('.tp-world').wait_for()
  q('.cb-item').first.click()
  q('.expertise').wait_for()
  t.wait_for_timeout(750)
  print(w,t.evaluate("window.first"),q('.screen').evaluate('s=>[s.scrollTop,document.querySelector(".hs-numbers").getBoundingClientRect().bottom,s.getBoundingClientRect().top]'),flush=True)
  t.screenshot(path=f'/tmp/return-{w}.png')
  assert t.evaluate('first[0]>0 && first[1]<=first[2]')
  assert q('.cb-menu').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  assert not q('.chrome-bottom .motion-control,.chrome-bottom .language-switch').count()
  expect(q('.ct-right .motion-control')).to_be_visible()
  trigger=q('.language-trigger')
  assert not trigger.inner_text().strip()
  expect(trigger.locator('.lucide-languages')).to_be_visible()
  trigger.click()
  expect(q('.language-options [aria-pressed=true]')).to_have_text('Español')
  q('.language-options button').first.press('ArrowDown')
  expect(q('.language-options button[lang=en]')).to_be_focused()
  t.keyboard.press('Escape')
  expect(trigger).to_be_focused()
  trigger.click()
  t.wait_for_timeout(220)
  t.screenshot(path=f'/tmp/language-{w}.png')
  q('.language-switch button[lang=en]').click()
  expect(q('html')).to_have_attribute('lang','en')
  t.reload()
  expect(q('html')).to_have_attribute('lang','en')
  q('.language-trigger').click()
  q('.language-switch button[lang=es]').click()
  expect(q('html')).to_have_attribute('lang','es')
  t.close()
