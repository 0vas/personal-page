"""Chrome RAF sample while opening and spinning one CD. Compare using identical hardware."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for w,h,d in [(390,844,3),(1440,900,1)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=d)
  t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1')")
  t.goto(os.getenv('URL','http://127.0.0.1:4186/')+'?lang=es&theme=dark#/projects',wait_until='domcontentloaded')
  t.wait_for_selector('.cd-view canvas')
  t.wait_for_timeout(1600)
  print(w,t.evaluate("""async()=>{const c=document.querySelector('.cd-view canvas'),times=[];
   document.querySelector('.cd-links button').click();
   return new Promise(resolve=>requestAnimationFrame(function sample(now){
     times.push(now);
     if(now-times[0]<4200)return requestAnimationFrame(sample);
     const gaps=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b);
     resolve({pixels:c.width*c.height,raf:Math.round(gaps.length*10000/(now-times[0]))/10,p95:gaps[Math.floor(gaps.length*.95)].toFixed(1)})
   }))}"""),flush=True)
  t.close()
