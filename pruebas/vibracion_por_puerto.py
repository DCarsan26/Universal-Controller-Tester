# Requiere: pip install playwright, y Chrome o Chromium instalado.
# Imita un adaptador doble que llega como dos HIDDevice (un puerto en cada uno), como puede ocurrir en Windows.
import os, pathlib, threading, http.server
PAGINA = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(PAGINA),**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/'
FAKE='''
window.sent=[];window.granted=[];const L={};
const inp=id=>({reportId:id,items:[{reportSize:8,reportCount:4,isConstant:false},{reportSize:4,reportCount:1,isConstant:false},{reportSize:1,reportCount:12,isConstant:false}]});
const out=id=>({reportId:id,items:[{reportSize:8,reportCount:4,isConstant:false}]});
window.mkd=(v,p,name,id,fail)=>({vendorId:v,productId:p,productName:name,opened:false,oninputreport:null,async open(){if(fail)throw new Error('ocupado');this.opened=true},async close(){this.opened=false},
  async sendReport(i,d){if(!this.opened)throw new Error('cerrado');sent.push([name,id,i,...d])},collections:[{usagePage:1,usage:4,inputReports:[inp(id)],outputReports:[out(id)],children:[]}]});
window.T1=mkd(0x810,1,'Twin',1);window.T2=mkd(0x810,1,'Twin',2);window.pickList=[T1,T2];
Object.defineProperty(Navigator.prototype,'hid',{get:()=>({addEventListener(k,f){L[k]=f},async getDevices(){return granted},async requestDevice(o){window.filt=o;for(const d of pickList)if(!granted.includes(d))granted.push(d);return pickList}}),configurable:true});
window.fire=(k,d)=>L[k]({device:d});
window.input=(d,id,b)=>d.oninputreport?.({reportId:id,data:new DataView(new Uint8Array(b).buffer)});
const pad=(id,i)=>({id,index:i,mapping:'',connected:true,timestamp:0,axes:[-.004,-.004,-.004,0,0,-.004,0,0,0,3.286],buttons:Array.from({length:12},()=>({pressed:false,value:0})),vibrationActuator:null});
window.pads=[];window.pad=pad;navigator.getGamepads=()=>pads;
window.TW='Twin USB Joystick (Vendor: 0810 Product: 0001)';
'''
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
def igual(a,b,n):
    assert a==b,(n,a,b); print('ok  ',n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    c=b.new_context(viewport={'width':1280,'height':900},user_agent=UA)
    def nueva(init=FAKE):
        pg=c.new_page(); pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.add_init_script(init); pg.goto(U+'#ds2'); pg.wait_for_timeout(300); return pg
    pg=nueva(); w=pg.wait_for_timeout; ev=pg.evaluate
    def motor(btn):
        # las órdenes se repiten mientras el motor gira y la de detener se confirma: aquí interesan los cambios de cada puerto
        w(400); ev('sent.length=0'); pg.click(btn); w(1750); u={}; r=[]
        for x in ev('sent'):
            if u.get(x[2])!=x: r.append(x)
            u[x[2]]=x
        return r
    ev("pads=[pad(TW,0),pad(TW,1)]"); w(900)
    assert 'Twin USB Joystick' in pg.inner_text('#mst'); pg.click('#hidc'); w(250)
    igual(ev("filt.filters"),[{'vendorId':0x810,'productId':1}],'pide solo el adaptador en uso')
    igual(ev("[T1.opened,T2.opened]"),[True,True],'abre los dos dispositivos')
    igual(pg.eval_on_selector_all('#por option','e=>e.map(x=>x.textContent)'),['Automático','Puerto 1 (informe 1)','Puerto 2 (informe 2)','Los dos'],'ofrece los dos puertos')
    igual(motor('#vB'),[['Twin',1,1,0,0,127,0],['Twin',2,2,0,0,127,0],['Twin',1,1,0,0,0,0],['Twin',2,2,0,0,0,0]],'sin saber cuál es el puerto, vibran los dos, y se detienen')
    ev("input(T1,1,[128,128,128,128,15,0]);input(T1,1,[128,128,128,128,31,0]);input(T1,1,[128,128,128,128,15,0])")
    igual(motor('#vB'),[['Twin',1,1,0,0,127,0],['Twin',1,1,0,0,0,0]],'tras un botón en el puerto 1, solo vibra ese, y se detiene')
    igual(motor('#vS'),[['Twin',1,1,0,0,0,127],['Twin',1,1,0,0,0,0]],'motor pequeño en el puerto 1, y se detiene')
    ev("pads[1].buttons[2]={pressed:true,value:1};input(T2,2,[128,128,128,128,15,0]);input(T2,2,[128,128,128,128,79,0])"); w(80); ev("pads[1].buttons[2]={pressed:false,value:0};input(T2,2,[128,128,128,128,15,0])"); w(80)
    igual(motor('#vA'),[['Twin',2,2,0,0,127,127],['Twin',2,2,0,0,0,0]],'al presionar en el puerto 2, vibra el 2')
    # el informe con botones manda; el ruido de sticks del otro puerto no
    ev("input(T1,1,[128,128,128,128,15,0]);input(T2,2,[128,128,128,128,15,0]);input(T1,1,[128,128,128,128,31,0]);input(T2,2,[129,127,128,128,15,0])")
    igual(motor('#vB')[0][:3],['Twin',1,1],'el ruido de un stick no cambia de puerto')
    pg.click('#hopt summary'); pg.select_option('#por','1'); igual(motor('#vB')[0][:3],['Twin',2,2],'el puerto elegido a mano tiene prioridad'); pg.select_option('#por','')
    # otro adaptador: suelta el canal anterior y pide permiso para el nuevo
    ev("pads=[pad('SmartJoy PLUS Adapter (Vendor: 0925 Product: 0005)',0)]"); w(900)
    igual(ev("[T1.opened,T2.opened]"),[False,False],'suelta el adaptador que ya no se usa'); assert pg.is_visible('#hidc')
    ev("window.S=mkd(0x925,5,'SmartJoy',0);granted.push(S);fire('connect',S)"); w(700)
    igual(motor('#vA'),[['SmartJoy',0,0,1,1,255,0],['SmartJoy',0,0,1,0,0,0]],'SmartJoy usa su propio protocolo')
    # volver al primero con permiso vigente, y desenchufar
    ev("pads=[pad(TW,0),pad(TW,1)]"); w(900); igual(ev("[T1.opened,S.opened]"),[True,False],'reabre solo el adaptador ya autorizado')
    ev("pads=[];granted=[];fire('disconnect',T1);fire('disconnect',T2)"); w(900); igual(ev("__bc.Hid.dev"),None,'al desenchufar, cierra el canal')
    # una de las partes ocupada
    pg.close(); pg=nueva(FAKE+"T1=mkd(0x810,1,'Twin',1,true);pickList=[T1,T2];"); w=pg.wait_for_timeout; ev=pg.evaluate
    ev("pads=[pad(TW,0),pad(TW,1)]"); w(900); pg.click('#hidc'); w(250); igual(motor('#vB')[0][:3],['Twin',2,2],'si una parte falla, usa la que sí abre')
    assert 'WebHID: disponible' in pg.input_value('#rep'), pg.input_value('#rep')
    # dentro de un marco que bloquea el canal
    pg.close(); pg=c.new_page(); pg.goto(U+'ds2.jpg'); pg.evaluate("u=>{const f=document.createElement('iframe');f.src=u;f.allow=\"hid 'none'; gamepad 'none'\";f.style='width:1200px;height:800px';document.body.append(f)}",U); pg.wait_for_timeout(1500)
    f=pg.frames[1]; igual(f.eval_on_selector('#msg a','e=>e.href'),U,'si la ventana bloquea, enlaza a su propia dirección')
    b.close(); print('TODO BIEN')
