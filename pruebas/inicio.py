# Requiere: pip install playwright, y Chrome o Chromium instalado. Las capturas quedan en la carpeta temporal.
# Pantalla de inicio: neutra, con los controles detectados y los que se pueden explorar. Entrar, salir, cambiar de control y conservar la medición.
import os, pathlib, sys, tempfile, threading, http.server
AQUI = pathlib.Path(__file__).resolve().parent; TMP = tempfile.gettempdir()
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(AQUI.parent),**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/'
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
FALSO=(AQUI/'ds4.py').read_text(encoding='utf-8').split("FALSO='''")[1].split("'''")[0]+'''
window.avisaHid=(k,d)=>LE[k]?.({device:d});
window.ada=i=>({id:'Twin USB Joystick (Vendor: 0810 Product: 0001)',index:i,mapping:'',connected:true,timestamp:1,axes:[-.004,-.004,-.004,0,0,-.004,0,0,0,3.286],buttons:Array.from({length:12},()=>({pressed:false,value:0})),vibrationActuator:null});
window.otro=(id,i)=>{const m=mando(0x9cc);m.id=id;m.index=i;return m};
window.toca=async(g,b)=>{g.buttons[b]={pressed:true,value:1};g.timestamp++;await new Promise(r=>setTimeout(r,60));g.buttons[b]={pressed:false,value:0};g.timestamp++;await new Promise(r=>setTimeout(r,60))};
'''
mal=0
def ver(c,n,d=''):
    global mal
    if c: print('ok  ',n,flush=True)
    else: mal+=1; print('MAL ',n,'|',d,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    def abrir(h='',antes='',ancho=1280):
        global pg,ev,w,txt
        c=b.new_context(viewport={'width':ancho,'height':900},user_agent=UA); pg=c.new_page(); pg.on('pageerror',lambda e:ver(False,'error en la página',str(e))); pg.add_init_script(FALSO+antes)
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith((U,'data:')) else r.abort()); pg.goto(U+h); ev=pg.evaluate; w=pg.wait_for_timeout; txt=pg.inner_text; w(400)
    vis=lambda:ev('__bc.vis'); marca=lambda k:ev("k=>!!document.querySelector(`#ini [data-c=${k}] i`)",k)
    n=lambda c:ev("c=>__bc.M.c[c].n",c)

    print('— Neutra'); abrir()
    ver(vis() is None and pg.is_visible('#ini') and not pg.is_visible('#stage') and not pg.is_visible('#dx') and not pg.is_visible('#pick'),'parte en el inicio, sin ningún control abierto'); ver('Conecta un control' in txt('#cx'),'invita a conectar cualquiera',txt('#cx'))
    si=ev("[...document.querySelectorAll('.ct:not(:disabled)')].map(e=>e.dataset.c)"); no=ev("document.querySelectorAll('.ct:disabled').length"); ver(si==['ds2','ds4'] and no==25,'dos disponibles y 25 por venir',(si,no)); ver(ev("document.querySelectorAll('.ct .sinf').length")==27,'sin red, cada tarjeta queda con el dibujo genérico'); pg.screenshot(path=os.path.join(TMP,'ini_vacio.png'),full_page=True)
    ver(pg.title()=='Universal Controller Tester','título sin control',pg.title())

    print('— Detección'); ev("()=>{pads=[ada(0),ada(1)]}"); w(400); ver(ev("document.querySelectorAll('#cx li').length")==1 and '2 puertos' in txt('#cx'),'el adaptador doble aparece una vez',txt('#cx')); ver(marca('ds2') and not marca('ds4'),'marca el DualShock 2 como conectado')
    ev("toca(pads[0],0)"); w(300); ver(vis() is None,'presionar un botón no abre nada por su cuenta'); ev("()=>{pads=[ada(0),ada(1),otro('Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)',2)]}"); w(400); ver('Xbox 360' in txt('#cx') and 'Probar igual' in txt('#cx') and marca('x360'),'reconoce uno sin pantalla propia',txt('#cx')); pg.screenshot(path=os.path.join(TMP,'ini_dos.png'))

    print('— Entrar y salir'); pg.click('#cx li:first-child button'); w(400); ver(vis()=='ds2' and ev('location.hash')=='#ds2' and txt('#idt')=='DualShock 2' and not pg.is_visible('#ini'),'entra al DualShock 2',(vis(),txt('#idt'))); ver(pg.title().startswith('DualShock 2'),'título con el control')
    ev("(async()=>{await toca(pads[1],0);await toca(pads[1],0);await toca(pads[1],1)})()"); w(200); ver('puerto 2' in ev("document.getElementById('pick').selectedOptions[0].textContent") and n('tri')==2 and n('cir')==1,'sigue al puerto que se usa',(ev("document.getElementById('pick').selectedOptions[0].textContent"),n('tri')))
    a=(n('tri'),n('cir')); pg.click('#volver'); w(400); ver(vis() is None and pg.is_visible('#ini') and ev('location.hash')=='','vuelve al inicio'); pg.click('#ini [data-c=ds2]'); w(400); ver((n('tri'),n('cir'))==a and 'como la dejaste' in txt('#msg') and 'puerto 2' in ev("document.getElementById('pick').selectedOptions[0].textContent"),'al volver a entrar conserva la medición y el puerto',(a,n('tri'),txt('#msg')))
    pg.go_back(); w(400); ver(vis() is None,'el botón Atrás del navegador vuelve al inicio'); pg.go_forward(); w(400); ver(vis()=='ds2','y Adelante entra de nuevo'); ver(n('cir')==a[1],'sin perder la medición')

    print('— Cambiar de control'); ev("()=>{window.D4P=mando(0x9cc);D4P.index=3;pads=[...pads,D4P]}"); w(300); ev("toca(D4P,0)"); w(900); ver(vis()=='ds2' and pg.is_visible('#det') and 'DualShock 4' in txt('#det'),'avisa que hay un DualShock 4, sin cambiar de pantalla',ev("document.getElementById('det').textContent")); pg.click('#det'); w(400); ver(vis()=='ds4' and txt('#idt')=='DualShock 4' and not pg.is_visible('#det'),'entra al DualShock 4'); ver(pg.is_visible('#cpa'),'el informe del anterior queda guardado')
    ev("toca(D4P,0)"); w(200); ver(n('cro')==1,'lee el DualShock 4'); ev("toca(pads[0],0)"); w(200); ver(vis()=='ds4' and n('tri')==0 and pg.is_visible('#det'),'lo que se presiona en otro control no ensucia la medición',n('tri'))
    pg.click('#go'); w(500); pg.click('#volver'); w(600); ver(vis() is None and ev("document.getElementById('acts').hidden")==False,'salir en medio de una prueba la cancela')
    ev("()=>{pads=[ada(0),ada(1)]}"); w(600); pg.click('#ini [data-c=ds4]'); w(400); ver(vis()=='ds4' and 'Hay otro tipo de control' in txt('#idn') and n('cro')==0,'explorar uno que no está conectado no toma el que sí está',(txt('#idn'),n('cro'))); pg.click('#d1'); w(900); ver(txt('#idt')=='Simulación','la simulación funciona sin control'); pg.click('#volver'); w(300); pg.click('#ini [data-c=ds2]'); w(500); ver(txt('#idt')=='DualShock 2' and '0810:0001' in txt('#idd'),'y termina al salir',txt('#idt'))

    print('— Desenchufar en el inicio'); ev("toca(pads[0],3)"); w(150); pg.click('#volver'); w(300); ev("()=>{pads=[]}"); w(600); ver('Conecta un control' in txt('#cx') and not marca('ds2'),'desaparece de los detectados'); pg.click('#ini [data-c=ds2]'); w(300); ver(n('squ')==0 and pg.is_visible('#cpa') and 'Esperando' in txt('#idn'),'la medición se cierra y su informe queda guardado',n('squ'))

    print('— Otros'); abrir(); ev("()=>{pads=[otro('Xbox 360 Controller (XInput STANDARD GAMEPAD)',0)]}"); w(400); ver('DS4Windows' in txt('#cx'),'si llega disfrazado de Xbox, lo explica',txt('#cx')); pg.click('#cx li button'); w(400); ver(vis()=='otro' and ev('__bc.mod')=='ds2' and 'compatible con Xbox' in txt('#idt') and not pg.is_visible('#ser'),'se prueba con el esquema prestado',(vis(),txt('#idt')))
    abrir(antes="window.permiso=true;"); ev("(async()=>{window.ds=await hazDS4({})})()"); w(300); ev("avisaHid('connect',ds)"); w(900); ver('DualShock 4' in txt('#cx') and 'Presiona un botón' in txt('#cx'),'con permiso previo aparece antes de la primera pulsación',txt('#cx')); pg.click('#cx li button'); w(300); ver(vis()=='ds4','y se puede entrar')
    abrir('#ds4'); ver(vis()=='ds4','el enlace directo abre su pantalla'); abrir('#cualquiera'); ver(vis() is None,'un enlace desconocido abre el inicio')
    abrir(antes="navigator.getGamepads=()=>{throw new DOMException('no','SecurityError')};"); ver('bloquea los controles' in txt('#cx'),'si la ventana bloquea los controles, lo dice',txt('#cx'))
    for a in (820,390): abrir(ancho=a); ev("()=>{pads=[ada(0),ada(1)]}"); w(400); ver(ev("document.documentElement.scrollWidth")==a,f'cabe en {a} de ancho',ev("document.documentElement.scrollWidth")); pg.screenshot(path=os.path.join(TMP,f'ini_{a}.png'),full_page=True)
    b.close()
print('TODO BIEN' if not mal else str(mal)+' FALLAS'); sys.exit(bool(mal))
