from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
 for w,h in [(1440,850),(390,844)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,900/w))
  t.add_init_script("""sessionStorage.setItem('ovas-intro-v4','1');
  const native=document.startViewTransition.bind(document);
  document.startViewTransition=callback=>{
   const change=native(callback);
   change.ready.then(()=>{
    window.shots=document.getAnimations().filter(a=>a.animationName?.startsWith('part-'));
    for(const a of shots){a.pause();a.currentTime=0}
   });
   return change;
  }""")
  t.on('pageerror',lambda e:print(str(e),flush=True))
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark#/career')
  q=t.locator
  q('.badge-pair').first.wait_for()
  t.wait_for_timeout(500)
  for i,d in [(5,'forward'),(1,'back'),(2,'forward'),(3,'forward'),(4,'forward'),(0,'back'),(6,'forward'),(7,'forward')]:
   q('.cb-item').nth(i).click()
   t.wait_for_function("window.shots?.length>=4",timeout=3500)
   assert t.evaluate('document.documentElement.dataset.travel')==d
   timing=t.evaluate("""()=>shots.map(a=>[a.animationName,a.effect.getTiming().delay,a.effect.getComputedTiming().endTime])""")
   assert max(end for name,start,end in timing if name.endswith('out'))<=min(start for name,start,end in timing if name.endswith('in')),timing
   for phase in [60,250,380]:
    t.evaluate('ms=>shots.forEach(a=>a.currentTime=ms)',phase)
    t.wait_for_timeout(60)
    t.screenshot(path=f'/tmp/section-{w}-{i}-{phase}.png')
   t.evaluate('shots.forEach(a=>a.finish());window.shots=null')
   t.wait_for_timeout(150)
   expect(q('.cb-item').nth(i)).to_have_attribute('aria-current','page')
   print(w,i,'ok',flush=True)
  t.close()
