# Requiere: pip install playwright, y Chrome o Chromium instalado. Las capturas quedan en la carpeta temporal.
import os, pathlib, tempfile
AQUI = pathlib.Path(__file__).resolve().parent
PAGINA = AQUI.parent
TMP = tempfile.gettempdir()
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
import http.server,threading
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(PAGINA),**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8765/index.html#ds2'
src=open(AQUI/'general.py').read(); FAKE=src.split("FAKE='''")[1].split("'''")[0]
TWO=FAKE+'''
const mk2=i=>{const g=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10);g.index=i;g.axes=[-.004,-.004,-.004,0,0,-.004,0,0,0,3.286];return g};
window.A=mk2(0);window.B=mk2(1);navigator.getGamepads=()=>[A,B,null,null];
'''
BLOCK="navigator.getGamepads=()=>{throw new DOMException('Access to the feature \"gamepad\" is disallowed by permissions policy.','SecurityError')};"
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    def page(w=1280,h=900,init=None):
        c=b.new_context(viewport={'width':w,'height':h},user_agent=UA); pg=c.new_page(); pg.on('pageerror',lambda e:print('PAGEERR',e)); 
        if init: pg.add_init_script(init)
        pg.goto(U); pg.wait_for_timeout(900); return pg
    pg=page(init=TWO); print(pg.inner_text('#idt'),'|',pg.inner_text('#idn'),'|',pg.inner_text('#idd').replace('\n',' '))
    print(pg.eval_on_selector_all('#pick option','e=>e.map(x=>x.textContent)'))
    # cruceta en el puerto 2
    pg.evaluate("B.axes[9]=-1"); pg.wait_for_timeout(120); print('hat p2 ->',pg.evaluate("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)")); pg.wait_for_timeout(800); print(pg.inner_text('#idd').split('\n')[3]); pg.evaluate("B.axes[9]=3.286")
    pg.evaluate("B.buttons[2]={pressed:true,value:1};B.axes[0]=-.8;B.axes[1]=.4;B.axes[5]=.9;B.axes[2]=-.3;"); pg.wait_for_timeout(200); pg.screenshot(path=os.path.join(TMP,'w1.png')); print(pg.inner_text('#tl'),pg.inner_text('#tr'))
    pg.evaluate("B.buttons[2]={pressed:false,value:0};B.axes[0]=B.axes[1]=B.axes[2]=B.axes[5]=-.004")
    pg.click('#hidc'); pg.wait_for_timeout(200); pg.click('#vB'); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(TMP,'w2.png')); pg.wait_for_timeout(1200); print('vib',pg.evaluate('sent'))
    pg.evaluate("A.buttons[0]={pressed:true,value:1}"); pg.wait_for_timeout(100); print('p1 ->',pg.evaluate("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)"))
    pg=page(init=BLOCK); pg.wait_for_timeout(900); print('BLOCK',pg.inner_text('#idn'),pg.inner_text('#msg')); pg.screenshot(path=os.path.join(TMP,'w3.png'))
    pg=page(); print('VACIO',pg.inner_text('#idd').replace('\n',' '),pg.inner_text('#msg'))
    pg=page(1280,900); 
    pg.click('#d2'); pg.wait_for_timeout(600)
    # todos encendidos para revisar alineación
    pg.evaluate("document.querySelectorAll('#pad [data-c]').forEach(e=>e.classList.add('bad'))"); pg.screenshot(path=os.path.join(TMP,'w4.png'))
    pg.click('#gui'); 
    for _ in range(400):
        pg.wait_for_timeout(150)
        if pg.is_visible('#acts'): break
        if 'Arriba' in pg.inner_text('#msg') and _>8 and pg.is_visible('#b1'): pg.click('#b1')
    print(pg.inner_text('#msg')); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(TMP,'w5.png'),full_page=True)
    pg=page(390,844); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(TMP,'w6.png')); print('ancho',pg.evaluate("document.documentElement.scrollWidth"))
    b.close()
