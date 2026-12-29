"""Run with uv run --with playwright python qa/audit.py OUTPUT_DIR. Set AXE_JS to a local axe.min.js."""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
base=os.getenv('URL','http://127.0.0.1:4186/')
routes=['profile','career','community','speaking','projects','education','certifications','contact']
selectors=['.hs-hero','.hit','iframe','.tp-world svg','.cd-view canvas','.niche','.lg-row','.light-card']
checks="""() => {
 const $=s=>document.querySelector(s),rect=s=>$(s).getBoundingClientRect(),screen=$('main:not([inert]) .screen'),dock=rect('.chrome-bottom'),r=rect('.cb-item.on');
 const off=[];
 for (const e of document.querySelectorAll('main a,main button, main h1,main h2,main p,.ct-title,.ct-right')){
  const b=e.getBoundingClientRect();
  if(b.width && (b.left<-2||b.right>innerWidth+2) && !e.closest('[aria-hidden=true],.hit,.bio-card:not(.is-front)'))off.push([e.className,Math.round(b.left),Math.round(b.right)]);
 }
 return {width:screen.scrollWidth-screen.clientWidth,vertical:screen.scrollHeight-screen.clientHeight,heading:document.querySelectorAll('header h1,main:not([inert]) h1').length,active:document.querySelectorAll('.cb-item[aria-current=page]').length,
 dock:r.left>=dock.left-2&&r.right<=dock.right+2,off,overlap:$('.ct-title')?Math.ceil(rect('.ct-title').bottom-rect($('main:not([inert]) .records')?'main:not([inert]) .records':'main:not([inert]) .screen').top):0,
 bg:$('.backdrop').className,animations:document.getAnimations().filter(a=>a.effect.getTiming().iterations===Infinity).map(a=>a.animationName)};
}"""
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 cases=[(1440,900,'es','dark'),(390,844,'es','light'),(320,680,'es','dark'),(1280,720,'en','light'),(768,1024,'en','dark'),(1024,768,'es','light'),(1920,1080,'en','dark'),(375,812,'en','light')]
 for w,h,lang,theme in cases[:int(os.getenv('CASES','8'))]:
  errors=[]
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,780/w),reduced_motion='reduce')
  t.set_default_timeout(4500)
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(base+f'?lang={lang}&theme={theme}'+os.getenv("PARAMS","")+'#/profile',wait_until="domcontentloaded")
  t.wait_for_selector('.cb-menu')
  axe=os.getenv('AXE_JS') if w in [1440,390,1280,320] else None
  if axe:t.add_script_tag(path=axe)
  for i,route in enumerate(routes):
   if i:t.evaluate('r=>location.hash="/"+r',route)
   t.wait_for_selector('main[data-screen="'+route+'"]')
   try:t.wait_for_selector(selectors[i],timeout=3000)
   except:errors.append('missing '+selectors[i])
   t.wait_for_timeout(400 if i!=4 else 810)
   info=t.evaluate(checks)
   info['errors']=errors[:]; errors.clear()
   if i==2:
    f=t.frames[-1]
    info['iframe']=f.evaluate('()=>[document.body.scrollWidth-innerWidth,document.body.scrollHeight-innerHeight]')
   if axe:
    rules="""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])"""
    info['axe']=t.evaluate(rules)
    if i==2:
     f.add_script_tag(path=axe)
     # axe assumes white for a transparent frame. Test against the parent gradient's mid stop.
     mid=t.locator(".backdrop").evaluate("el=>getComputedStyle(el).getPropertyValue('--mid')")
     f.evaluate("c=>document.documentElement.style.backgroundColor=c",mid)
     info['axe']+=f.evaluate(rules)
     f.evaluate("()=>document.documentElement.style.backgroundColor=''")
   print(w,route,info['width'],info['vertical'],info['overlap'],str(info['off'])[:90],info['animations'][:3],info['errors'],[x[0] for x in info.get('axe',[])],flush=True)
   tag=out/f'{w}-{route}'
   tag.with_suffix('.json').write_text(json.dumps(info,indent=2))
   t.screenshot(path=str(tag.with_suffix('.png')))
  t.close()
