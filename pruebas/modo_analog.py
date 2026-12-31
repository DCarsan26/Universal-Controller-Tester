# Requiere: pip install playwright, y Chrome o Chromium instalado.
# Con Analog apagado, el adaptador envía la cruceta por los ejes del stick izquierdo, sin valores intermedios. Con Analog encendido, por el eje 9.
import os, pathlib
AQUI = pathlib.Path(__file__).resolve().parent
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
FAKE=(AQUI/'general.py').read_text(encoding='utf-8').split("FAKE='''")[1].split("'''")[0]
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
v=lambda n:2*n/255-1
mal=0
def igual(a,b,n):
    global mal
    if a==b: print('ok  ',n)
    else: mal+=1; print('MAL ',n,'| salió',a,'| se esperaba',b)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME); pg=b.new_context(viewport={'width':1280,'height':900},user_agent=UA).new_page()
    pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.add_init_script(FAKE); pg.goto((AQUI.parent/'index.html').as_uri()+'#ds2'); w=pg.wait_for_timeout; ev=pg.evaluate
    def ejes(lx,ly,rx,ry,hat=3.286): ev("([a,b,c,d,h])=>{const x=__gp.axes;x[0]=a;x[1]=b;x[5]=c;x[2]=d;x[9]=h;__gp.timestamp++}",[v(lx),v(ly),v(rx),v(ry),hat]); w(30)
    luz=lambda:ev("document.getElementById('led').classList.contains('l')")
    on=lambda:sorted(ev("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)"))
    quieto=lambda:ev("['capl','capr'].every(i=>/translate\\((-?0(\\.0\\d*)?|-?\\d\\.\\d+e-\\d+) (-?0(\\.\\d*)?)\\)/.test(document.getElementById(i).getAttribute('transform')))")
    D=(127,127,127,127); R=(131,124,129,126)
    ev("__gp=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10);[0,1,2,5].forEach(i=>__gp.axes[i]=-1/255);__gp.axes[9]=3.286"); w(300)
    igual(luz(),False,'recién conectado con Analog apagado, la luz no se enciende')
    for n,a,c in [('arriba',(127,0),['up']),('derecha',(255,127),['right']),('abajo',(127,255),['down']),('izquierda',(0,127),['left']),('arriba y derecha',(255,0),['right','up'])]:
        ejes(*a,127,127); igual((on(),quieto(),luz()),(c,True,False),f'Analog apagado: {n} marca la cruceta y no mueve los sticks'); ejes(*D); w(60)
    igual(ev("[__bc.M.s.l.hi[0]<200,__bc.M.s.l.rests.length]"),[True,0],'la cruceta no ensucia la medición del stick')
    ejes(*R); igual(luz(),True,'al encender Analog, la luz se enciende sola')
    ejes(*R,hat=5/7); igual((on(),luz()),(['left'],True),'Analog encendido: la cruceta sigue marcando la cruceta'); ejes(*R)
    for x in (150,190,230,255): ejes(x,124,129,126)
    igual((on(),quieto()),([],False),'Analog encendido: el stick mueve el stick y no la cruceta')
    for x in (220,170,140): ejes(x,124,129,126)
    ejes(*R); w(400); igual(luz(),True,'la luz sigue encendida con el stick en reposo')
    ejes(*D); w(500); igual(luz(),False,'al apagar Analog, la luz se apaga')
    ejes(0,127,127,127); igual((on(),quieto()),(['left'],True),'y la cruceta vuelve a llegar bien'); ejes(*D)
    # control muy bien centrado, con ruido de un paso: la luz no debe parpadear
    ejes(150,128,128,127); vis=[]
    for i in range(24): ejes(*[(128,127,128,127),(128,127,129,127),(127,127,128,127),(128,126,128,127)][i%4]); vis.append(luz())
    igual(all(vis),True,'el ruido alrededor del centro no apaga la luz')
    # sin soltar el stick izquierdo: apagar Analog en pleno movimiento se corrige con la primera pulsación de la cruceta
    ejes(200,127,127,127); ejes(*D); w(100); ejes(127,0,127,127); igual((on(),luz()),(['up'],False),'apagado en pleno movimiento: se corrige al tocar la cruceta'); ejes(*D)
    # ── cambio inmediato, sin tocar cruceta ni sticks ──
    HID='''
const it=(p,u,z,n)=>({reportSize:z,reportCount:n,isConstant:false,usages:[p*65536+u]});
window.dv={vendorId:0x810,productId:1,productName:'Twin USB Joystick',opened:false,oninputreport:null,async open(){this.opened=true},async close(){this.opened=false},async sendReport(){},
 collections:[{usagePage:1,usage:4,children:[],inputReports:[{reportId:1,items:[it(1,50,8,4),it(1,57,4,1),it(9,1,1,12),it(0xff00,1,1,8)]}],outputReports:[{reportId:1,items:[it(0xff00,2,8,4)]}]}]};
Object.defineProperty(Navigator.prototype,'hid',{get:()=>({addEventListener(){},async getDevices(){return window.libre?[dv]:[]},async requestDevice(){window.libre=1;return[dv]}}),configurable:true});
window.est=(ejes,hat,botones,estado)=>{const x=__gp.axes;[x[0],x[1],x[5],x[2]]=ejes.map(n=>2*n/255-1);x[9]=hat<0?3.286:hat*2/7-1;__gp.buttons=Array.from({length:12},(_,i)=>({pressed:!!(botones>>i&1),value:botones>>i&1}));
 dv.oninputreport?.({reportId:1,data:new DataView(new Uint8Array([ejes[3],ejes[2],ejes[0],ejes[1],(hat<0?15:hat)|(botones&15)<<4,botones>>4,estado]).buffer)})};
'''
    ctx=b.new_context(viewport={'width':1280,'height':900},user_agent=UA)
    def abrir(canal=True):
        global pg,w,ev
        pg=ctx.new_page(); pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.add_init_script(FAKE+HID); pg.goto((AQUI.parent/'index.html').as_uri()+'#ds2'); w=pg.wait_for_timeout; ev=pg.evaluate
        ev("__gp=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10);est([127,127,127,127],-1,0,0)"); w(300)
        if canal: pg.click('#hidc'); w(200)
    def est(e,hat=-1,bot=0,st=0,ms=30): ev("a=>est(...a)",[list(e),hat,bot,st]); w(ms)
    def stick(st,rep):
        for x in (150,190,230,255,220,170,140): est((x,rep[1],rep[2],rep[3]),st=st)
        est(rep,st=st,ms=1100)
    def cruz(st): est((0,127,127,127),st=st,ms=150); est(D,st=st,ms=150)
    # 1) el byte de estado cambia y los ejes en reposo son idénticos en ambos modos
    abrir(); cruz(0x10); igual(luz(),False,'byte de estado: parte apagado')
    est(D,st=0x50,ms=130); igual(luz(),True,'byte de estado: enciende al instante, sin mover nada')
    est(D,st=0x10,ms=130); igual(luz(),False,'byte de estado: se apaga al instante')
    est(D,st=0x50,ms=130); stick(0x50,D); est(D,st=0x10,ms=130); igual(luz(),False,'byte de estado: también tras usar los sticks')
    est(D,bot=4,st=0x10,ms=130); igual((luz(),on()),(False,['cro']),'un botón no altera la luz'); est(D,st=0x50,ms=130); igual(luz(),True,'y vuelve a encender')
    pg.reload(); w(300); ev("window.libre=1;__gp=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10);est([127,127,127,127],-1,0,0)"); w(900); est(D,st=0x50,ms=150)
    igual(luz(),True,'lo aprendido se recuerda al recargar la página')
    pg.close(); ctx.close(); ctx=b.new_context(viewport={'width':1280,'height':900},user_agent=UA)
    # 2) sin canal: en reposo los ejes difieren en un solo paso
    abrir(False); R1=(128,127,128,128); cruz(0); est(R1,ms=130); igual(luz(),True,'reposo distinto en un paso: enciende al instante'); stick(0,R1)
    est(D,ms=250); igual(luz(),False,'reposo distinto en un paso: se apaga al instante'); est(R1,ms=130); igual(luz(),True,'y vuelve a encender'); print('     ',[l for l in pg.input_value('#rep').split('\n') if 'reposo:' in l][0][:260])
    pg.close(); ctx.close(); ctx=b.new_context(viewport={'width':1280,'height':900},user_agent=UA)
    # 3) nada cambia en reposo: la luz no debe inventar cambios y se corrige al primer uso
    abrir(); cruz(0); stick(0,D); igual(luz(),True,'sin diferencias en reposo: conserva el último estado conocido'); cruz(0); igual(luz(),False,'y se corrige con la cruceta')
    # 4) byte que no tiene relación con Analog (cambia con los botones o sin parar)
    abrir(); cruz(0); stick(0,D); vis=[]
    for i in range(30): est(D,st=i%7,ms=12); vis.append(luz())
    igual(all(vis),True,'un byte que cambia sin parar no hace parpadear la luz')
    b.close(); print('TODO BIEN' if not mal else f'{mal} FALLAS')
