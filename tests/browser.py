from playwright.sync_api import sync_playwright
import subprocess as sp,sys,json,os
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
out=root/'reports'
out.mkdir(exist_ok=True)
s=None
if len(sys.argv)>1 and sys.argv[1].startswith('https://'):
 url=sys.argv[1]
else:
 target=Path(sys.argv[1]) if len(sys.argv)>1 else root
 s=sp.Popen([str(target/'Iniciar.cmd'),'--test'],stdout=sp.PIPE,stderr=sp.DEVNULL,text=True)
 url=s.stdout.readline().strip()
assert url.startswith(('http://127.0.0.1:', 'https://')),url
results=[]
try:
 with sync_playwright() as p:
  for mode,w,h in [('desktop',1440,1040),('mobile',390,844),('tablet',820,1080),('fallback',350,780)]:
   flat=mode=='fallback'
   b=p.chromium.launch(channel='chrome',headless=True,args=['--disable-webgl'] if flat else [])
   page=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<900,has_touch=w<900,reduced_motion='reduce' if flat else 'no-preference')
   page.set_default_timeout(12000)
   errors=[];others=[];metrics={}
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
   page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
   page.on('request',lambda r:others.append(r.url) if urlparse(r.url).netloc!=urlparse(url).netloc else None)
   page.goto(url)
   page.wait_for_function("!document.querySelector('#hint').textContent.startsWith('Cargando')")
   print(mode,page.inner_text('#hint'),errors,flush=True)
   assert ('2D' in page.inner_text('#hint'))==flat
   def snap(name,full=False):
    page.wait_for_timeout(800)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),name
    page.screenshot(path=out/(mode+name+'.png'),full_page=full)
   def click(key):page.click('#'+key)
   def pressed(key):return page.get_attribute('#'+key,'aria-pressed')=='true'
   snap('',True)
   def read():
    return page.evaluate('''()=>[active.dataset.frame,other.dataset.frame,document.querySelector('#firstTrace circle').getAttribute('cx'),document.querySelector('#secondTrace circle').getAttribute('cx')]''')
   def cadence(key):
    click(key)
    page.wait_for_timeout(120)
    page.evaluate('''()=>{window.framesSeen=[];window.watch=new MutationObserver(()=>framesSeen.push(+active.dataset.frame));watch.observe(active,{attributes:true,attributeFilter:['data-frame']})}''')
    page.wait_for_timeout(2300)
    frames=page.evaluate('()=>{watch.disconnect();return framesSeen}')
    return sum((b-a)%18 for a,b in zip(frames,frames[1:]))
   if flat:
    a=read();page.wait_for_timeout(250);assert a==read()
   if mode=='desktop':
    speeds=[cadence(k) for k in ['step0','step1','step3']]
    print('Frames',speeds,flush=True)
    metrics['frames']=speeds
    assert speeds[0]<speeds[1]<speeds[2]
   for i,expected in enumerate(['Basal','Conservado','Menor','Muy bajo']):
    click('step'+str(i))
    assert expected in page.inner_text('#firstTrace')
    assert page.locator('#firstTrace').get_attribute('data-response')==['baseline','adapted','failure','shock'][i]
    if mode in ['mobile','desktop']:
     page.evaluate('document.querySelector("#steps").scrollIntoView()')
     snap('pulse'+str(i))
   click('compare')
   assert page.locator('#traces [data-response="shock"]').count()==2
   assert 'Muy bajo' in page.inner_text('#secondTrace')
   page.wait_for_timeout(200)
   a,twin,c,d=read();assert a==twin and c==d
   if not flat:click('pause')
   a=read();page.wait_for_timeout(300);assert a==read()
   click('reset')
   assert pressed('pause')==flat
   assert page.locator('#results tr').count()==5
   def frame():
    return page.locator('#active canvas.anatomy').first.evaluate('c=>c.toDataURL().slice(-30000)')
   first=frame()
   page.wait_for_timeout(450)
   assert (first==frame())==flat
   if not flat:
    click('pause');first=frame();page.wait_for_timeout(350);assert first==frame()
    click('pause')
    click('right')
    snap('3d')
    click('left')
    click('plus');click('minus')
    click('heart');assert not page.is_checked('#heart')
    click('heart');click('vessels');assert page.is_disabled('#flow')
    click('vessels');click('flow');click('flow')
    if mode=='desktop':
     rect=page.locator('#active').bounding_box()
     page.mouse.move(rect['x']+155,rect['y']+200)
     page.mouse.down();page.mouse.move(rect['x']+245,rect['y']+190,steps=6);page.mouse.up()
     assert page.is_visible('#active .gl')
     metrics.update(page.evaluate("""async()=>{let a=performance.now();for(let i=0;i<36;i++){document.getElementById('right').click();await new Promise(requestAnimationFrame)}return {fps:Math.round(36000/(performance.now()-a))}}"""))
    click('home');assert not page.is_visible('#active .gl')
   click('slice');click('step2');click('compare')
   assert 'inicialmente' in page.inner_text('#copy')
   assert page.locator('#results td').count()==15
   snap('compare',True)
   if not flat:
    click('right');snap('cut3d');click('home')
   click('compare')
   click('step3');assert 'perfusión' in page.inner_text('#heading')
   click('compare')
   assert page.locator('.tag').all_text_contents()==['Reserva previa reducida · Shock','Reserva previa conservada · Shock']
   assert page.locator('#results tr').last.inner_text().count('Muy reducido')==2
   assert page.locator('.view[aria-label*="VD dilatado"]').count()==2
   click('conservada');assert pressed('step3')
   snap('shock',True)
   click('elevada');assert not pressed('step3')
   assert 'flujo mantenido' in page.inner_text('#heading')
   assert page.locator('#active img[src="./medio.webp"]').evaluate("i=>i.style.opacity==='1' && i.naturalWidth>0")
   click('compare')
   for load in ('basal','moderada','elevada')*2:
    click(load)
    for reserve in ('conservada','reducida'):
     click(reserve);assert pressed(load) and pressed(reserve) and not pressed('step3')
   click('reset')
   assert pressed('whole') and pressed('step0') and not pressed('compare')
   page.keyboard.press('ArrowRight');assert pressed('step1')
   page.keyboard.press('ArrowLeft');assert pressed('step0')
   click('guide');assert pressed('guide')
   if not flat:click('pause')
   assert pressed('pause')
   click('next');click('next');assert pressed('slice')
   click('back');assert pressed('whole')
   click('guide')
   page.locator('#refs summary').first.click()
   assert page.locator('#refs details[open] a').count()>0
   page.locator('a[href="#metodo"]').click()
   assert page.locator('#metodo[open]').count()
   if mode=='desktop':
    page.clock.install()
    click('guide');page.clock.fast_forward(11000);assert pressed('step1')
    click('pause');page.clock.fast_forward(12000);assert pressed('step1')
    click('pause');page.clock.fast_forward(11000);assert pressed('step2')
    page.clock.fast_forward(11000);assert pressed('step3')
   assert not errors and not others,(errors,others)
   results.append(dict(mode=mode,width=w,height=h,chrome=b.version,errors=errors,otherHosts=others,**metrics))
   print(results[-1],flush=True)
   b.close()
 (out/'results.json').write_text(json.dumps(results,indent=2))
finally:
 if s:
  sp.run(['taskkill','/PID',str(s.pid),'/T','/F'],capture_output=True)


