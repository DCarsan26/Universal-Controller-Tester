# Requiere: pip install playwright, y Chrome o Chromium instalado. Las capturas quedan en la carpeta temporal.
import os, pathlib, tempfile
AQUI = pathlib.Path(__file__).resolve().parent
PAGINA = AQUI.parent
TMP = tempfile.gettempdir()
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
U=PAGINA.joinpath('index.html').as_uri()+'#ds2'
FAKE='''
window.__gp=null; const real=navigator.getGamepads;
navigator.getGamepads=()=>[window.__gp,null,null,null];
window.mk=(id,nb,na)=>{const g={id,index:0,mapping:'',connected:true,timestamp:0,axes:Array(na).fill(0),buttons:Array.from({length:nb},()=>({pressed:false,value:0})),vibrationActuator:null};if(na>9)g.axes[9]=1.2857;return g};
window.sent=[];
const dev={vendorId:0x810,productId:1,productName:'Twin USB Joystick',opened:false,async open(){this.opened=true},async sendReport(i,d){sent.push([i,...d])},
 collections:[{usagePage:1,usage:4,outputReports:[{reportId:1,items:[{reportSize:8,reportCount:4,isConstant:false}]},{reportId:2,items:[{reportSize:8,reportCount:4,isConstant:false}]}]}]};
window.dev=dev;
Object.defineProperty(Navigator.prototype,'hid',{get:()=>({addEventListener(){},async getDevices(){return[]},async requestDevice(o){window.filt=o;return[dev]}}),configurable:true});
'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    def page(w=1280,h=900,init=None,scheme='light'):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=scheme,user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'); pg=c.new_page()
        pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and print('CONS',m.text))
        if init: pg.add_init_script(init)
        pg.goto(U); pg.wait_for_timeout(500); return pg
    pg=page(); pg.screenshot(path=os.path.join(TMP,'s0.png'))
    # sim sano
    for which in ['d1','d2']:
        pg.click('#'+which); pg.wait_for_timeout(1500)
        if which=='d2': pg.screenshot(path=os.path.join(TMP,'s1.png'))
        pg.click('#reset'); pg.click('#go'); pg.wait_for_timeout(4000)
        if which=='d2': pg.screenshot(path=os.path.join(TMP,'s2.png'))
        pg.wait_for_selector('#acts:not([hidden])',timeout=30000)
        print(which,'AUTO',pg.inner_text('#msg')); 
        for x in pg.evaluate("__bc.all().map(x=>x.v+' | '+x.t+' | '+x.d)"): print('  ',x)
        pg.click('#gui')
        for _ in range(400):
            pg.wait_for_timeout(150)
            if pg.is_visible('#acts'): break
            if which=='d2' and 'Arriba' in pg.inner_text('#msg') and pg.is_visible('#b1') and _>8:
                pg.click('#b1')
        print(which,'GUIDED',pg.inner_text('#msg'))
        for x in pg.evaluate("__bc.all().map(x=>x.v+' | '+x.t+' | '+x.d)"): print('  ',x)
        if which=='d2':
            pg.wait_for_timeout(400); pg.screenshot(path=os.path.join(TMP,'s3.png'),full_page=True); print(pg.input_value('#rep'))
    # adaptador falso
    pg=page(init=FAKE)
    pg.evaluate("__gp=mk('Twin USB Joystick (Vendor: 0810 Product: 0001)',12,10)"); pg.wait_for_timeout(300)
    print(pg.inner_text('#idt'),'|',pg.inner_text('#idd').replace('\n',' '),'|',pg.inner_text('#mst'))
    m={0:'tri',1:'cir',2:'cro',3:'squ',4:'L2',5:'R2',6:'L1',7:'R1',8:'sel',9:'sta',10:'L3',11:'R3'}
    for i,c in m.items():
        pg.evaluate(f"__gp.buttons[{i}]={{pressed:true,value:1}};__gp.timestamp++"); pg.wait_for_timeout(60)
        on=pg.evaluate("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)"); assert on==[c],(i,c,on)
        pg.evaluate(f"__gp.buttons[{i}]={{pressed:false,value:0}}"); pg.wait_for_timeout(60)
    for n,exp in enumerate([['up'],['up','right'],['right'],['right','down'],['down'],['down','left'],['left'],['up','left']]):
        pg.evaluate(f"__gp.axes[9]={-1+n*2/7}"); pg.wait_for_timeout(60)
        on=pg.evaluate("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)"); assert sorted(on)==sorted(exp),(n,on)
    pg.evaluate("__gp.axes[9]=1.2857;__gp.axes[5]=1;__gp.axes[2]=-1"); pg.wait_for_timeout(100); print('stick R:',pg.inner_text('#tr'))
    pg.evaluate("__gp.axes[5]=0.004;__gp.axes[2]=0.004")
    pg.click('#hidc'); pg.wait_for_timeout(200); print(pg.evaluate("[JSON.stringify(filt),]"),pg.inner_text('#mst'))
    pg.click('#vB'); pg.wait_for_timeout(1500); pg.click('#vS'); pg.wait_for_timeout(1500); print('sent',pg.evaluate('sent'))
    pg.evaluate("sent.length=0;dev.oninputreport({reportId:2,data:new DataView(new Uint8Array([1,2]).buffer)});dev.oninputreport({reportId:2,data:new DataView(new Uint8Array([1,3]).buffer)})")
    pg.click('#vA'); pg.wait_for_timeout(1500); print('port2',pg.evaluate('sent'))
    for k in ['sjoy','dr','gaff','ems','zpff']: print(k,pg.evaluate(f"[__bc.PR['{k}'].f(200,1,''),__bc.PR['{k}'].f(0,0,'')]"))
    print('pack16',pg.evaluate("[...__bc.pack([{z:16,n:4,k:false}],[0,0,127,5])]"),pg.evaluate("[...__bc.pack([{z:4,n:1,k:true},{z:4,n:1},{z:8,n:1}],[3,255])]"))
    # rebote, y modo digital
    pg.click('#reset'); pg.evaluate("""async()=>{const s=v=>{__gp.buttons[0]={pressed:!!v,value:v}},w=m=>new Promise(r=>setTimeout(r,m));for(let i=0;i<2;i++){s(1);await w(80);s(0);await w(20);s(1);await w(80);s(0);await w(300)}__gp.axes[5]=__gp.axes[2]=0.0039;__gp.axes[0]=__gp.axes[1]=0.0039}"""); 
    pg.click('#go'); pg.wait_for_timeout(9000); print(pg.inner_text('#msg')); pg.screenshot(path=os.path.join(TMP,'s4.png'))
    for _ in range(2):
        pg.wait_for_selector('#b2:not([hidden])',timeout=15000); pg.click('#b1' if _==0 else '#b2'); pg.wait_for_timeout(600)
    pg.wait_for_selector('#acts:not([hidden])',timeout=30000)
    for x in pg.evaluate("__bc.all().map(x=>x.v+' | '+x.t+' | '+x.d)"): print('  ',x)
    # desconexion
    pg.evaluate("__gp=null"); pg.wait_for_timeout(500); print(pg.inner_text('#idn'), pg.evaluate("__bc.all()[0]?.t"))
    # movil y oscuro
    pg=page(390,844); pg.click('#d2'); pg.wait_for_timeout(1500); pg.screenshot(path=os.path.join(TMP,'m1.png'),full_page=True); print('overflow',pg.evaluate("document.documentElement.scrollWidth"))
    pg=page(1280,900,scheme='dark'); pg.click('#d1'); pg.wait_for_timeout(2500); pg.screenshot(path=os.path.join(TMP,'k1.png'),full_page=True)
    pg=page(720,900); pg.click('#d1'); pg.wait_for_timeout(900); pg.screenshot(path=os.path.join(TMP,'p1.png'))
    b.close()
