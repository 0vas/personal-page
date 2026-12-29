"""Compare first and repeat navigation with motion enabled. Use URL to select build."""
import os,statistics
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for w,h in [(1440,900),(390,844)]:
  t=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<500,has_touch=w<500,device_scale_factor=2 if w<500 else 1)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.add_init_script("""window.addEventListener('click',()=>window.start=performance.now(),true);
    new MutationObserver(()=>{const route=location.hash.slice(2);
      if(window.start && document.querySelector('main[data-screen="'+route+'"]:not([inert])')){
        window.delay=performance.now()-start; window.start=0;
      }
    }).observe(document,{childList:true,attributes:true,subtree:true})""")
  t.goto(os.getenv("URL","http://127.0.0.1:4186/")+"?lang=es&theme=dark#/profile",wait_until="domcontentloaded")
  t.wait_for_selector('.hs-hero')
  t.wait_for_timeout(4500)
  assert not t.evaluate("sessionStorage.getItem('ovas-contact-ring-3')")
  cached=t.locator('main[inert]').count()
  print(w,'prepared',cached,flush=True)
  if not os.getenv('BASELINE'):
   assert cached==7
   t.evaluate("window.disc=document.querySelector('.cd-view canvas');window.map=document.querySelector('.tp-world svg')")
  for n in range(2):
   timings=[]
   for i,sel in enumerate(['.hit','iframe','.tp-world svg','.cd-view canvas','.niche','.lg-row','.light-card','.hs-hero']):
    item=t.locator('.cb-item').nth((i+1)%8)
    if w<500:item.tap()
    else:item.click()
    t.locator('main:not([inert]) '+sel).first.wait_for(timeout=5000)
    t.wait_for_timeout(520)
    timings.append(round(t.evaluate('window.delay')))
    assert t.locator('main:not([inert]) .screen').evaluate('s=>s.scrollWidth<=s.clientWidth')
   print(w,n,timings,statistics.median(timings),flush=True)
  if cached:
   assert t.evaluate("disc && disc===document.querySelector('.cd-view canvas') && map && map===document.querySelector('.tp-world svg')")

  assert not errors,errors
  t.close()
