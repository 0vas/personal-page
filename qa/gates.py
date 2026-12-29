"""Check all eight routes at eight sizes after audit.py, with axe installed."""
import json,sys
from pathlib import Path
out=Path(sys.argv[1])
bad=[]
for w in (1440,390,320,1280,768,1024,1920,375):
 for route,mode in zip('profile career community speaking projects education certifications contact'.split(),'tide film ink ink ink film ink tide'.split()):
  key=f'{w}-{route}'
  d=json.loads((out/(key+'.json')).read_text())
  if (d['width'] or d['heading']!=1 or d['active']!=1 or not d['dock'] or d['off'] or d['overlap']>0 or d['errors'] or d['animations'] or 'bg-'+mode not in d['bg'] or d.get('iframe',[0])[0]>0 or (w in [1440,390,320,1280] and d.get('axe')!=[])):
   bad.append(key)
if bad:sys.exit(f'Failed {bad}')
print("64/64 views passed")
