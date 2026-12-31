# Requiere: pip install playwright, y Chrome o Chromium instalado.
# Cambio de control: el esquema debe quedar limpio al desenchufar, y el informe anterior a salvo. También el golpecito al encender Analog.
import os, pathlib
AQUI = pathlib.Path(__file__).resolve().parent
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
FAKE=(AQUI/'general.py').read_text(encoding='utf-8').split("FAKE='''")[1].split("'''")[0]
HID=(AQUI/'modo_analog.py').read_text(encoding='utf-8').split("HID='''")[1].split("'''")[0].replace('async sendReport(){}','async sendReport(i,d){sent.push([i,...d])}')
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
D=[127,127,127,127]; mal=0
def ver(c,n,x=''):
    global mal
    if c: print('ok  ',n)
    else: mal+=1; print('MAL ',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    def abrir(canal=True):
        global pg,ev,w
        c=b.new_context(viewport={'width':1280,'height':900},user_agent=UA); pg=c.new_page(); pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.add_init_script(FAKE+HID); pg.goto((AQUI.parent/'index.html').as_uri()+'#ds2'); ev=pg.evaluate; w=pg.wait_for_timeout
        ev("window.nuevo=()=>{__gp=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10)};nuevo();est([127,127,127,127],-1,0,16)"); w(300)
        if canal: pg.click('#hidc'); w(200)
    def est(e=D,hat=-1,bot=0,st=16,ms=60): ev("a=>{est(...a);__gp.timestamp++}",[list(e),hat,bot,st]); w(ms)
    vistos=lambda:ev("document.querySelectorAll('#pad .seen').length")
    def presiona(st=16):
        for i in range(4): est(bot=1<<i,st=st); est(st=st)
        w(200)
    abrir(); presiona(); ver(vistos()==4,'cuatro botones marcados')
    ev("window.vi=__gp;__gp=null"); w(300); ver(vistos()==0,'al desenchufar el adaptador, el esquema queda limpio al instante',vistos()); ver('limpio' in pg.inner_text('#msg'),'y lo avisa',pg.inner_text('#msg'))
    ver(pg.is_visible('#cpa'),'el informe anterior se puede copiar'); w(1500); ev("nuevo()"); est(); w(300); ver(vistos()==0 and ev("__bc.all().every(x=>!x.t.includes('cortó'))"),'el control siguiente parte de cero')
    presiona(); ev("window.vi=__gp;__gp=null"); w(250); ev("__gp=vi"); w(300); ver(vistos()==4 and ev("__bc.all().some(x=>x.t.includes('cortó'))"),'un falso contacto breve no borra la medición y queda anotado',vistos())
    pg.click('#reset'); w(200); ver(vistos()==0,'Reiniciar medición sigue funcionando')
    # solo el control, con el adaptador puesto: estado desconocido del adaptador
    est([0,127,127,127],ms=150); est(ms=150); est(st=80); est([200,127,127,127],st=80,ms=150); est(st=80,ms=1100); presiona(80); ver(vistos()>=4,'segundo control con botones marcados')
    est(st=0,ms=1100); ver(vistos()==0 and 'Sin control' in pg.inner_text('#idt'),'al sacar el control del adaptador, queda limpio',(vistos(),pg.inner_text('#idt'))); est(st=16,ms=900); ver('DualShock' in pg.inner_text('#idt'),'y reconoce al siguiente'); presiona(); ver(vistos()==4,'que se marca desde cero')
    # flujo continuo de lecturas que se corta
    abrir(False); presiona(); ev("window.fl=setInterval(()=>__gp.timestamp++,8)"); w(2600); ver(vistos()==4,'con lecturas continuas no se borra nada'); ev("clearInterval(fl)"); w(1300); ver(vistos()==0,'si el flujo se corta de golpe, el esquema queda limpio')
    abrir(False); presiona(); w(2500); ver(vistos()==4,'un adaptador que solo avisa cambios no se confunde con uno vacío')
    # un botón que el adaptador deja marcado sin que haya control (visto con R3 en el 0810:0001)
    marca=lambda:ev("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)"); R3=1<<11
    def reloj(e=D,bot=0,ms=60): ev("a=>{est(a[0],-1,a[1],16);__gp.timestamp=performance.now()}",[list(e),bot]); w(ms)
    for canal in (False,True):
        abrir(False); ev("__gp=null"); w(1700); ev("b=>{nuevo();est([127,127,127,127],-1,b,16);__gp.timestamp=performance.now()}",R3); w(60)
        if canal: pg.click('#hidc')
        w(1500); ver(marca()==[] and vistos()==0 and 'Esperando' in pg.inner_text('#idt'),f'R3 marcado sin control: no se ve presionado ni queda contado (canal {canal})',(marca(),vistos(),pg.inner_text('#idt')))
        ver('R3' in pg.inner_text('#msg'),'y lo explica',pg.inner_text('#msg'))
        pg.click('#go'); w(300); ver('Primero conecta' in pg.inner_text('#msg'),'el diagnóstico no parte sin control',pg.inner_text('#msg'))
        reloj(bot=1); ver(marca()==['tri'],'al presionar un botón de un control sano, se marca ese',marca()); reloj(); ver(marca()==[],'y se suelta')
    # R3 marcado en el puerto 1, vacío, y un control sano en el puerto 2
    abrir(False); ev("window.B=null;navigator.getGamepads=()=>[__gp,B];__gp=null"); w(1700); ev("()=>{nuevo();B=__gp;nuevo();B.index=1;__gp.index=0;__gp.buttons[11]={pressed:true,value:1};__gp.timestamp=B.timestamp=performance.now()}"); w(1500)
    ev("()=>{B.buttons[2]={pressed:true,value:1};B.timestamp=performance.now()}"); w(150); ver(marca()==['cro'] and 'puerto 2' in ev("document.getElementById('pick').selectedOptions[0].textContent"),'R3 marcado en un puerto vacío no impide usar el otro',marca())
    # el control averiado de verdad: R3 pegado y stick izquierdo temblando
    abrir(False); reloj()
    for i in range(130): reloj([128+(i*37)%23,127,127,127],R3,ms=40)
    ver(marca()==['R3'],'con el control conectado y enviando lecturas, un R3 pegado sí se ve',marca()); reloj(bot=R3); w(4500); ver(marca()==[] and vistos()==1,'al sacarlo se apaga y la medición se conserva',(marca(),vistos()))
    reloj([140,127,127,127],R3); ver(marca()==['R3'],'si vuelve la señal, vuelve a verse',marca()); ver(ev("__bc.M.c.R3.n")==1,'sin contar una pulsación de más',ev("__bc.M.c.R3.n"))
    abrir(False); reloj(); reloj(bot=1,ms=2500); ver(marca()==['tri'],'mantener un botón un par de segundos no lo apaga',marca()); reloj()
    # lecturas continuas con un stick que tiembla: el corte también se nota
    abrir(False); presiona(); ev("window.fl=setInterval(()=>{window.i=(window.i||0)+1;if(i%4==0)__gp.axes[0]=.02*(i%5);__gp.timestamp++},8)"); w(3500); ver(vistos()==4,'temblor con lecturas continuas: no se borra nada',vistos()); ev("clearInterval(fl)"); w(1300); ver(vistos()==0,'y al cortarse, queda limpio',vistos())
    # gesto Select + Start
    abrir(); presiona(); est(bot=(1<<8)|(1<<9),ms=2200); ver('Medición nueva' in pg.inner_text('#msg') and vistos()==0,'Select + Start por dos segundos limpia el esquema',(vistos(),pg.inner_text('#msg'))); est(ms=200); ver(vistos()==0,'y soltarlos no los marca')
    # golpecito al encender Analog
    abrir(); est([0,127,127,127],ms=150); est(ms=900); ev("sent.length=0"); est([131,124,129,126],st=80,ms=900); s=ev("sent"); ver(sum(any(x[3:]) for x in s)==1 and s[0][3]>40 and s[0][4]==127 and s[1][3:]==[0,0]==s[-1][3:],'al encender Analog, un golpecito y se detiene',s)
    ev("sent.length=0"); est(ms=700); ver(ev("sent.length")==0,'al apagarlo, nada',ev("sent")); est([200,127,127,127],st=80,ms=200); est([131,124,129,126],st=80,ms=900); ev("sent.length=0"); est([220,127,127,127],st=80,ms=200); est([131,124,129,126],st=80,ms=300); ver(ev("sent.length")==0,'mover los sticks no lo repite')
    b.close(); print('TODO BIEN' if not mal else f'{mal} FALLAS')
