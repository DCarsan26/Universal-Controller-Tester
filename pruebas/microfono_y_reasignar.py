# Requiere: pip install playwright, y Chrome o Chromium instalado. Las capturas quedan en la carpeta temporal.
import os, pathlib, tempfile
AQUI = pathlib.Path(__file__).resolve().parent
PAGINA = AQUI.parent
TMP = tempfile.gettempdir()
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
src=open(AQUI/'general.py').read(); FAKE=src.split("FAKE='''")[1].split("'''")[0]
MIC='''
navigator.mediaDevices.getUserMedia=async()=>{const x=new AudioContext(),o=x.createOscillator(),g=x.createGain(),d=x.createMediaStreamDestination(),n=x.createOscillator(),ng=x.createGain();o.frequency.value=170;n.frequency.value=300;ng.gain.value=.002;g.gain.value=0;o.connect(g).connect(d);n.connect(ng).connect(d);o.start();n.start();
 const s=dev.sendReport.bind(dev);dev.sendReport=async(i,u)=>{g.gain.value=u[2]>0?.05:0;return s(i,u)};window.usedMic=1;return d.stream};
'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':1280,'height':900},user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/150.0.0.0 Safari/537.36'); pg=c.new_page()
    pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.add_init_script(FAKE+MIC); pg.goto(PAGINA.joinpath('index.html').as_uri()+'#otro'); pg.wait_for_timeout(300)
    pg.evaluate("__gp=mk('Rarisimo USB (Vendor: 1234 Product: 5678)',12,10)"); pg.wait_for_timeout(300)
    print(pg.inner_text('#idt'),'|',pg.inner_text('#idn'))
    # asistente: botones en orden i, cruceta por hat, sticks
    pg.click('#asg'); pg.wait_for_timeout(1700)
    order=pg.evaluate("Object.keys(__bc.M.c)")
    for k in range(20):
        t=pg.inner_text('#msg')
        if k<4: pg.evaluate(f"__gp.axes[9]={-1+k*4/7}"); pg.wait_for_timeout(60); pg.evaluate("__gp.axes[9]=1.2857")
        elif k<16: pg.evaluate(f"__gp.buttons[{k-4}]={{pressed:true,value:1}}"); pg.wait_for_timeout(60); pg.evaluate(f"__gp.buttons[{k-4}]={{pressed:false,value:0}}")
        else:
            a=[0,1,2,5][k-16]; pg.evaluate(f"__gp.axes[{a}]=1"); pg.wait_for_timeout(60); pg.evaluate(f"__gp.axes[{a}]=0")
        pg.wait_for_timeout(80)
    print(pg.inner_text('#msg'), pg.evaluate("localStorage.getItem('bc.map.1234:5678')")[:200])
    pg.evaluate("__gp.buttons[0]={pressed:true,value:1}"); pg.wait_for_timeout(80); print('btn0 ->',pg.evaluate("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)")); pg.evaluate("__gp.buttons[0]={pressed:false,value:0}")
    # mic con adaptador conocido
    pg.evaluate("__gp=null"); pg.wait_for_timeout(200); pg.evaluate("__bc.ir('ds2')"); pg.wait_for_timeout(200); pg.evaluate("__gp=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10)"); pg.wait_for_timeout(200)
    pg.click('#hidc'); pg.wait_for_timeout(200); pg.check('#mic'); pg.click('#go')
    pg.wait_for_selector('#b2:not([hidden])',timeout=30000); print(pg.inner_text('#msg')); pg.click('#b2'); pg.wait_for_selector('#acts:not([hidden])',timeout=30000)
    for x in pg.evaluate("__bc.all().map(x=>x.v+' | '+x.t+' | '+x.d)"): print('  ',x)
    # cortes
    pg.evaluate("__gp=null"); pg.wait_for_timeout(300); print(pg.evaluate("__bc.all().map(x=>x.t)"))
    pg.evaluate("__gp=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10)"); pg.wait_for_timeout(300); print(pg.inner_text('#msg'), pg.evaluate("__bc.all().map(x=>x.t)")); pg.click('#reset'); pg.wait_for_timeout(300); print(pg.evaluate("__bc.all().map(x=>x.t)")); pg.screenshot(path=os.path.join(TMP,'z.png'))
    b.close()
