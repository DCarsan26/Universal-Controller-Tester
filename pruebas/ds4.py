# Requiere: pip install playwright, y Chrome o Chromium instalado. Las capturas quedan en la carpeta temporal.
# DualShock 4 simulado byte a byte, por cable y por Bluetooth: detección, revisión, firma, panel táctil, sensores, luz, motores y sonido.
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
FALSO='''
const TT=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
window.crc=(...p)=>{let c=0xffffffff;for(const u of p)for(const b of u)c=TT[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0};
const LE={};window.salidas=[];window.efectos=[];window.elegir=true;window.dados=[];
// Estado físico del control: lo que se aprieta, se toca y se mueve
window.D={lx:128,ly:128,rx:128,ry:128,b:[8,0,0],l2:0,r2:0,gy:[0,0,0],ac:[0,8192,0],est:0x1b,tq:[],grande:0,chico:0,luz:null,vibra:true};
const cola=(o)=>{const i=o.items;return i};
const inf=(id,n)=>({reportId:id,items:[{reportSize:8,reportCount:n,isConstant:false,usages:[]}]});
window.hazDS4=async o=>{o=Object.assign({pid:0x9cc,bt:false,hw:0xb404,fw:0xa007,fecha:'Jul 18 2019',hora:'10:21:33',firma:'ok',r81:true,a3:true,mudo:false},o);
 const ca=await crypto.subtle.generateKey({name:'RSA-PSS',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']),dk=await crypto.subtle.generateKey({name:'RSA-PSS',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 window.CAJ=await crypto.subtle.exportKey('jwk',ca.publicKey);const j=await crypto.subtle.exportKey('jwk',dk.publicKey),de=(s,n)=>{const b=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),u=new Uint8Array(n);u.set(b,n-b.length);return u};
 const idn=new Uint8Array(528);idn.set(crypto.getRandomValues(new Uint8Array(16)));idn.set(de(j.n,256),16);idn.set(de(j.e,256),272);const S={name:'RSA-PSS',saltLength:32},cert=new Uint8Array(await crypto.subtle.sign(S,ca.privateKey,idn));
 const des=new Uint8Array(280);let seq=0,resp=null,pag=0;
 const con=(id,u)=>{const r=new Uint8Array(u.length+1);r[0]=id;r.set(u,1);return new DataView(r.buffer)};
 const firmado=(id,u)=>{const r=new Uint8Array(u.length+5);r[0]=id;r.set(u,1);const c=crc(o.bt?[0xa3]:[],r.subarray(0,r.length-4));new DataView(r.buffer).setUint32(r.length-4,c,true);return new DataView(r.buffer)};
 const d={vendorId:0x54c,productId:o.pid,productName:'Wireless Controller',opened:false,oninputreport:null,async open(){this.opened=true},async close(){this.opened=false},
  collections:[{usagePage:1,usage:5,children:[],inputReports:o.bt?[inf(1,9),inf(0x11,77)]:[inf(1,63)],outputReports:o.bt?[inf(0x11,77),inf(0x14,269),inf(0x17,461)]:[inf(5,31)],featureReports:[2,5,0x12,0x81,0xa3,0xe0,...(o.firma==='no'?[]:[0xf0,0xf1,0xf2])].map(i=>inf(i,8))}],
  async sendReport(i,u){if(!this.opened)throw new Error('cerrado');u=new Uint8Array(u.buffer||u,u.byteOffset||0,u.byteLength);salidas.push([performance.now(),i,[...u]]);const k=i===5?0:i===0x11?2:-1;if(k<0)return;
   if(o.bt&&crc([0xa2,i],u.subarray(0,u.length-4))!==new DataView(u.buffer,u.byteOffset).getUint32(u.length-4,true)){window.malos=(window.malos||0)+1;return}
   if(u[k]&1){D.chico=u[k+3];D.grande=u[k+4]}if(u[k]&2)D.luz=[u[k+5],u[k+6],u[k+7]];if(u[k]&4)D.parp=[u[k+8],u[k+9]];if(u[k]&0x80)D.vol=u[k+21-(k?0:0)]},
  async receiveFeatureReport(i){if(o.mudo)throw new DOMException('Failed to receive the feature report.','NotAllowedError');
   if(i===2||i===5){const u=new Int16Array([10,-5,3,...(i===5?[8850,8840,8860,-8830,-8850,-8842]:[8850,-8830,8840,-8850,8860,-8842]),540,540,8300,-8100,8250,-8150,8200,-8200]),b=new Uint8Array(i===5?40:36);b.set(new Uint8Array(u.buffer));return con(i,b)}
   if(i===0xa3){if(!o.a3)throw new Error('no');const b=new Uint8Array(48),t=s=>[...s].map(c=>c.charCodeAt(0));b.set(t(o.fecha));b.set(t(o.hora),16);b[33]=1;b[34]=o.hw&255;b[35]=o.hw>>8;b[40]=o.fw&255;b[41]=o.fw>>8;return con(i,b)}
   if(i===0x12)return con(i,new Uint8Array([0xf1,0xb5,0xca,0xd0,0x42,0x41,8,0x25,0,0,0,0,0,0,0]));if(i===0x81){if(!o.r81)throw new Error('no');return con(i,new Uint8Array(6))}if(i===0xe0)return con(i,new Uint8Array([0,1]));
   if(i===0xf2)return firmado(i,Uint8Array.from([seq,resp?0:16,...Array(8).fill(0)].concat([0]).slice(0,11)));
   if(i===0xf1){const u=new Uint8Array(59);u[0]=seq;u[1]=pag;u.set(resp.subarray(pag*56,pag*56+56),3);pag++;return firmado(i,u)}},
  async sendFeatureReport(i,u){dados.push([i,...u].slice(0,4));if(i!==0xf0)return;const c=crc(o.bt?[0x53]:[],[0xf0],u.subarray(0,59));if(c!==new DataView(u.buffer,u.byteOffset).getUint32(59,true)){window.malos=(window.malos||0)+1;return}
   if(u[1]===0){resp=null;pag=0}seq=u[0];des.set(u.subarray(3,59),u[1]*56);if(u[1]===4)setTimeout(async()=>{const r=new Uint8Array(1040);r.set(new Uint8Array(await crypto.subtle.sign(S,dk.privateKey,des.slice(0,256))));r.set(idn,256);r.set(cert,784);if(o.firma==='mala')r[5]^=1;resp=r},60)}};
 let ts=0,n=0;d.reloj=setInterval(()=>{if(!d.opened||!d.oninputreport||d.fuera)return;const u=new Uint8Array(o.bt?77:63),k=o.bt?2:0,v=new DataView(u.buffer),q=D.vibra?D.grande/255*1400+D.chico/255*700:0,r=()=>(Math.random()-.5);
   u.set([D.lx,D.ly,D.rx,D.ry,D.b[0]|0,D.b[1],D.b[2]|(n++&63)<<2,D.l2,D.r2],k);v.setUint16(k+9,ts+=750,true);D.gy.forEach((x,i)=>v.setInt16(k+12+i*2,x+[10,-5,3][i]+r()*8+r()*q*.3,true));D.ac.forEach((x,i)=>v.setInt16(k+18+i*2,x+r()*40+r()*q,true));u[k+29]=D.est;u[k+32]=1;
   for(let i=0;i<2;i++){const p=D.tq[i],a=k+34+i*4;u[a]=p?p[0]:0x80;if(p){u[a+1]=p[1]&255;u[a+2]=p[1]>>8|(p[2]&15)<<4;u[a+3]=p[2]>>4}}
   if(o.bt){u[0]=0xc0;v.setUint32(73,crc([0xa1,0x11],u.subarray(0,73)),true)}d.oninputreport({reportId:o.bt?0x11:1,data:v})},4);
 return d};
window.mando=pid=>({id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: '+pid.toString(16).padStart(4,'0')+')',index:0,mapping:'standard',connected:true,timestamp:1,axes:[0,0,0,0].map(()=>.004),buttons:Array.from({length:18},()=>({pressed:false,value:0})),vibrationActuator:{effects:['dual-rumble'],async playEffect(t,o){efectos.push([o.strongMagnitude,o.weakMagnitude]);return'complete'}}});
window.pads=[];navigator.getGamepads=()=>pads;
Object.defineProperty(Navigator.prototype,'hid',{get:()=>({addEventListener(k,f){LE[k]=f},async getDevices(){return window.permiso&&window.ds?[ds]:[]},async requestDevice(o){window.filt=o;if(!elegir)return[];window.permiso=true;return[ds]}}),configurable:true});
window.saca=()=>{pads=[];ds.fuera=true;ds.opened=false;clearInterval(ds.reloj);LE.disconnect?.({device:ds})};
window.enchufa=async o=>{window.permiso=!!o?.permiso;window.ds=await hazDS4(o);pads=[mando(o?.pid||0x9cc)];pads[0].timestamp=performance.now();return 1};
'''
mal=0
def ver(c,n,d=''):
    global mal
    if c: print('ok  ',n,flush=True)
    else:
        mal+=1; print('MAL ',n,'|',d,flush=True)
        if mal>40: os._exit(1)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--autoplay-policy=no-user-gesture-required'])
    def abrir(**o):
        global pg,ev,w,txt
        c=b.new_context(viewport={'width':1280,'height':900},user_agent=UA); pg=c.new_page(); pg.on('pageerror',lambda e:ver(False,'error en la página',str(e))); pg.add_init_script(FALSO)
        # Sin red: la foto no carga y debe quedar la silueta
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith((U,'data:')) else r.abort()); pg.goto(U); ev=pg.evaluate; w=pg.wait_for_timeout; txt=pg.inner_text
        ev("async o=>{await enchufa(o)}",o); ev("__bc.D4.CA=CAJ"); w(400)
    fila=lambda n:ev("n=>[...document.querySelectorAll('#idd div')].find(d=>d.firstChild.textContent===n)?.lastChild.textContent||''",n)
    on=lambda:sorted(ev("[...document.querySelectorAll('#pad .on')].map(e=>e.dataset.c)"))
    hall=lambda:ev("__bc.all().map(x=>x.v+': '+x.t)")
    def hasta(js,ms=8000):
        try: pg.wait_for_function(js,timeout=ms); return True
        except Exception: return False
    listo="__bc.D4.info()?.estado==='listo'"

    print('— Sin permiso de WebHID'); abrir(pid=0x9cc)
    ver(ev('__bc.mod')=='ds4','cambia solo al esquema del DualShock 4'); ver(txt('#idt')=='DualShock 4','lo reconoce por su nombre',txt('#idt'))
    ver('CUH-ZCT2' in fila('Revisión'),'la generación se sabe sin permiso',fila('Revisión')); ver(txt('#cot').startswith('0 de 18'),'cuenta 18 botones',txt('#cot'))
    ev("pads[0].buttons[17]={pressed:true,value:1};pads[0].buttons[16]={pressed:true,value:1}"); w(60); ver(on()==['ps','tou'],'PS y clic del panel desde la lectura del navegador',on()); ev("pads[0].buttons[17]=pads[0].buttons[16]={pressed:false,value:0}")
    pg.click('#vS'); w(200); ver(ev('efectos.length>0&&efectos[0][1]===1'),'los motores funcionan sin permiso',ev('efectos.slice(0,3)')); ver(pg.is_visible('#hidc') and 'DualShock 4' in txt('#hidc'),'ofrece conectar las funciones propias')
    ev('elegir=false'); pg.click('[data-t=tactil]'); w(300); ver('Falta un permiso' in txt('#msg'),'si se cierra la lista, lo explica',txt('#msg')); ev('elegir=true')

    print('— Por cable, CUH-ZCT2 original'); pg.click('#hidc'); ver(hasta(listo),'lee la ficha del control'); w(800)
    ver('JDM-055' in fila('Revisión'),'placa por la versión de hardware',fila('Revisión')); ver('firma de Sony verificada' in fila('Autenticidad'),'verifica la firma',fila('Autenticidad')); ver(fila('Dirección Bluetooth')=='41:42:D0:CA:B5:F1','dirección Bluetooth',fila('Dirección Bluetooth'))
    ver(fila('Conexión')=='Cable USB' and fila('Batería')=='100 %, carga completa','conexión y batería',fila('Batería')); ver(ev('!window.malos'),'las consultas llevan su control de integridad correcto')
    B={'squ':(0,0x18),'cro':(0,0x28),'cir':(0,0x48),'tri':(0,0x88),'L1':(1,1),'R1':(1,2),'sel':(1,16),'sta':(1,32),'L3':(1,64),'R3':(1,128),'ps':(2,1),'tou':(2,2),'up':(0,0),'right':(0,2),'down':(0,4),'left':(0,6)}
    m=[]
    for c,(i,v) in B.items():
        ev("([i,v])=>{D.b=[8,0,0];D.b[i]=v}",[i,v]); w(60)
        if on()!=[c]: m.append((c,on()))
        ev("D.b=[8,0,0]"); w(40)
    ver(not m,'los 16 botones digitales marcan su zona',m); ev("D.l2=130"); w(60); ver(on()==['L2'] and txt('#gL2 span')=='130','L2 entrega su valor intermedio',(on(),txt('#gL2 span'))); ev("D.l2=0")
    ev("D.lx=255;D.ry=0"); w(60); ver('X 255' in txt('#tl') and 'Y 0' in txt('#tr'),'sticks desde el control'); ev("D.lx=D.ry=128"); w(60)
    ev("D.tq=[[3,960,470],[4,200,900]]"); w(100); ver(ev("__bc.D4.S.tq[0].length===2&&__bc.D4.S.tq[0][1].x===200&&__bc.D4.S.tq[0][1].y===900"),'dos dedos con sus coordenadas',ev('__bc.D4.S.tq')); ver(ev("[...document.querySelectorAll('#tq .td')].every(e=>e.style.visibility==='visible')"),'los dedos se ven sobre la foto'); ev("D.tq=[]")
    ev("D.est=0x7b"); w(250); ver('Conectado' in txt('#sod') and ev("document.getElementById('zau').classList.contains('on')"),'detecta audífonos y micrófono',txt('#sod')); ev("D.est=0x1b")
    for n,a in (('yn',[0,-8192,0]),('xp',[8192,0,0]),('xn',[-8192,0,0]),('zn',[0,0,-8192]),('zp',[0,0,8192])): ev("a=>{D.ac=a}",a); w(260); ver(ev(f"!!__bc.D4.V.pos.{n}"),'reconoce la posición '+n)
    ev("D.ac=[0,8192,0]")
    ev("salidas.length=0"); pg.click('[data-l="#00ff00"]'); w(200); ver(ev("D.luz?.join()")=='0,255,0' and ev("salidas[0][1]===5&&salidas[0][2].length===31"),'la barra de luz recibe el verde',ev('salidas.slice(0,2)'))
    pg.check('#par'); w(200); ver(ev("D.parp?.join()")=='25,25','parpadeo'); pg.uncheck('#par'); w(200); ver(ev("D.parp?.join()")=='0,0','deja de parpadear')
    ev("salidas.length=0"); pg.click('#vS'); w(300); ver(ev("D.chico===255&&D.grande===0&&D.luz.join()==='0,255,0'"),'motor pequeño a fondo, sin perder el color',ev('[D.chico,D.grande,D.luz]')); w(1300); ver(ev("D.chico===0&&D.grande===0"),'los motores se detienen')

    print('— Diagnóstico automático'); pg.click('#reset'); pg.click('#go'); hasta("!document.getElementById('acts').hidden",30000); h=hall()
    ver('ok: Motor grande funciona' in h and 'ok: Motor pequeño funciona' in h,'el acelerómetro confirma los dos motores sin preguntar',h); ver('ok: Sensores de movimiento estables' in h and 'ok: Panel táctil quieto en reposo' in h and 'ok: DualShock 4 original' in h,'sensores, panel y autenticidad',h); ver(not [x for x in h if x.startswith('falla')],'sin fallas falsas',h)
    ev("D.vibra=false;D.tq=[[9,100,100]];D.gy=[900,0,0];D.r2=40;D.est=0x1f"); pg.click('#go'); ver(hasta("document.getElementById('msg').textContent.includes('¿Vibró')",20000),'si no lo siente, pregunta'); pg.click('#b1'); w(200); hasta("document.getElementById('msg').textContent.includes('pequeño?')",20000); pg.click('#b2'); hasta("!document.getElementById('acts').hidden",20000); h=hall()
    ver('falla: Motor pequeño no gira' in h and 'falla: Contactos fantasma en el panel táctil' in h and 'falla: R2 no descansa en cero' in h and 'falla: El giroscopio deriva en reposo' in h and 'falla: Problema de carga' in h,'detecta motor, panel, gatillo, giroscopio y carga con fallas',h)
    ev("D.vibra=true;D.tq=[];D.gy=[0,0,0];D.r2=0;D.est=0x1b")

    print('— Pruebas propias'); pg.click('#reset'); w(100)
    ev("window.barre=(sin=()=>false)=>new Promise(r=>{let f=0,x=0;const t=setInterval(()=>{D.tq=sin(x,f)?[]:[[10+f,Math.min(1919,x),Math.round((f+.5)*188)]];x+=60;if(x>1930){x=0;D.tq=[];if(++f>4){clearInterval(t);D.tq=[];r()}}},12)});0")
    pg.click('[data-t=tactil]'); w(200); ver(ev("document.getElementById('bar').classList.contains('fija')"),'la barra de instrucciones acompaña al panel'); ev("barre()"); ver(hasta("document.getElementById('msg').textContent.includes('dos dedos')",9000),'recorrido completo',txt('#msg')); ev("D.tq=[[90,300,300],[91,1500,300]]"); hasta("document.getElementById('msg').textContent.includes('clic')"); ev("D.tq=[];D.b=[8,0,2]"); w(120); ev("D.b=[8,0,0]"); hasta("!document.getElementById('acts').hidden"); h=hall(); ver('ok: Panel táctil completo' in h and 'ok: Detecta dos dedos a la vez' in h,'panel sano',h); ver(not ev("document.getElementById('bar').classList.contains('fija')"),'la barra vuelve a su lugar')
    pg.click('[data-t=tactil]'); w(150); ev("barre((x,f)=>x>1330&&f>2)"); w(9000); pg.click('#b1'); w(150); pg.screenshot(path=os.path.join(TMP,'ds4_panel.png')); pg.click('#b1'); hasta("!document.getElementById('acts').hidden"); h=ev("__bc.all().filter(x=>x.v==='falla').map(x=>x.t+'. '+x.d)"); ver(any('zonas sin respuesta' in x and 'abajo y a la derecha' in x for x in h) and any('dos dedos' in x for x in h),'ubica la zona muerta',h)
    pg.click('[data-t=mov]'); w(200)
    for a in ([0,8192,0],[0,-8192,0],[8192,0,0],[-8192,0,0],[0,0,8192],[0,0,-8192]): ev("a=>{D.ac=a}",a); w(180)
    for i in range(3):
        for s in (1,-1): ev("([i,s])=>{D.gy=[0,0,0];D.gy[i]=s*2500}",[i,s]); w(60)
    ev("D.gy=[0,0,0];D.ac=[0,8192,0]"); hasta("!document.getElementById('acts').hidden"); h=hall(); ver('ok: Acelerómetro correcto' in h and 'ok: Giroscopio correcto' in h,'movimiento completo',h)
    ev("window.rampa=(k,m=255)=>new Promise(r=>{let i=0;const t=setInterval(()=>{const v=i<90?i/90:Math.max(0,2-i/90);D[k]=Math.round(v*m);if(++i>182){clearInterval(t);D[k]=0;r()}},10)});0")
    pg.click('[data-t=gat]'); w(150); ev("rampa('l2')"); w(500); ev("rampa('r2',190)"); w(400); pg.click('#b1'); hasta("!document.getElementById('acts').hidden"); h=hall(); ver('ok: L2 con recorrido completo' in h and 'falla: R2 no llega al fondo' in h,'gatillos: uno sano y uno corto',h)
    pg.click('[data-t=luz]'); w(250); ver(ev("D.luz.join()")=='255,0,0','pide el rojo'); ev("D.b=[0x28,0,0]"); w(80); ev("D.b=[8,0,0]"); w(250); ver(ev("D.luz.join()")=='0,255,0','✕ en el control vale por sí',ev('D.luz')); ev("D.b=[0x48,0,0]"); w(80); ev("D.b=[8,0,0]"); w(250); pg.click('#b1'); hasta("!document.getElementById('acts').hidden"); h=hall(); ver('falla: La barra de luz pierde el verde' in h,'○ vale por no',h)
    r=pg.input_value('#rep'); ver('placa JDM-055' in r and 'Panel táctil:' in r and 'Gatillos:' in r,'el informe trae revisión y medidas',r[:900])
    ev("saca()"); w(500); ver('Esperando' in txt('#idn') and pg.is_visible('#cpa'),'al desenchufar limpia y guarda el informe'); pg.context.grant_permissions(['clipboard-read','clipboard-write']); pg.click('#cpa'); w(150); r=ev('navigator.clipboard.readText()')
    ver('JDM-055' in r and 'La barra de luz pierde el verde' in r,'el informe anterior conserva placa y fallas',r[:500])

    print('— Otras unidades')
    for n,o,rev,ori in (('CUH-ZCT1 con placa JDM-001',dict(pid=0x5c4,hw=0x3100,fw=0x0349,fecha='Aug  3 2013'),'CUH-ZCT1, primera generación (2013), placa JDM-001','verificada'),('JDM-030',dict(pid=0x5c4,hw=0x543c),'placa JDM-030','verificada'),('JDM-040',dict(hw=0x6404),'placa JDM-040','verificada'),('JDM-050',dict(hw=0xa40c),'placa JDM-050','verificada'),
        ('firma alterada',dict(firma='mala'),'JDM-055','No original'),('sin canal de firma',dict(firma='no'),'JDM-055','Probablemente original'),('clon que no contesta 0x81',dict(firma='no',r81=False),'JDM-055','Probable clon'),('clon sin versión',dict(firma='no',a3=False,r81=False),'no informa la placa','Probable clon'),('control mudo',dict(mudo=True),'no informa la placa','Sin confirmar')):
        abrir(permiso=True,**o); ok=hasta(listo,12000); w(750); ver(ok and rev in fila('Revisión') and ori in fila('Autenticidad'),n,(ok,fila('Revisión'),fila('Autenticidad')))
    abrir(permiso=True,pid=0x9cc,hw=0x3100); hasta(listo); w(300); ver('aviso: La placa no corresponde a la generación' in hall(),'avisa si la placa no calza con la generación',hall())

    print('— Por Bluetooth'); abrir(permiso=True,pid=0x9cc,bt=True,hw=0x6404); ver(hasta(listo),'lee la ficha'); w(800); ver(fila('Conexión')=='Bluetooth' and 'verificada' in fila('Autenticidad') and 'JDM-040' in fila('Revisión'),'conexión, firma y placa',(fila('Conexión'),fila('Autenticidad')))
    pg.click('[data-l="#ff0000"]'); w(200); ver(ev("D.luz?.join()")=='255,0,0' and ev('!window.malos'),'luz con el paquete Bluetooth',ev('[D.luz,window.malos]')); ev("D.tq=[[1,1919,942]]"); w(80); ver(ev("__bc.D4.S.tq[0][0]?.x===1919"),'panel táctil'); ev("D.tq=[]")
    ev("salidas.length=0"); pg.click('[data-t=par]'); w(2000); q=ev("salidas.filter(s=>s[1]===0x17).map(s=>[s[0],s[2].length,s[2][4],s[2][5],s[2][2]|s[2][3]<<8,crc([0xa2,0x17],s[2].slice(0,457))===new DataView(new Uint8Array(s[2]).buffer).getUint32(457,true)])")
    ver(len(q)>80 and all(x[1]==461 and x[2]==2 and x[3]==0x9c and x[5] for x in q) and [x[4] for x in q[:4]]==[0,4,8,12],'sonido en paquetes válidos',q[:3]); t=(q[-1][0]-q[0][0])/(len(q)-1) if len(q)>1 else 0; ver(15<t<17.5,'al ritmo del sonido: 16 ms por paquete',t); ver(ev("D.vol")==0x50,'abre el volumen del parlante',ev('D.vol')); pg.click('#b1'); hasta("!document.getElementById('acts').hidden"); ver('ok: El parlante suena' in hall(),'parlante confirmado',hall()); w(200); n=ev("salidas.filter(s=>s[1]===0x17).length"); w(300); ver(ev("salidas.filter(s=>s[1]===0x17).length")==n,'el sonido se detiene')
    abrir(permiso=True,pid=0x5c4,hw=0x4302); hasta(listo); pg.click('[data-t=par]'); hasta("!document.getElementById('acts').hidden"); ver('info: Por cable, el modelo CUH-ZCT1 no recibe sonido' in hall(),'el CUH-ZCT1 por cable explica por qué no hay sonido',hall())

    print('— Juego con DualShock 4'); abrir(permiso=True); hasta(listo); pg.click('#jug'); ver(hasta("window.__juego&&document.querySelector('#jg .op button')",30000),'abre el juego'); w(400); ev("[...document.querySelectorAll('#jg .op button')].find(b=>b.textContent==='Controles').click()"); w(300); t=txt('#jg .caja')
    ver('Share' in t and 'Options vuelve' in t and 'Select' not in t and ev("!!document.querySelector('#jg .cf svg')&&!document.querySelector('#jg .cf img')"),'los controles se muestran con los nombres y el esquema del DualShock 4',t[-300:]); pg.screenshot(path=os.path.join(TMP,'ds4_juego.png'))

    print('— Revisión del DualShock 2'); abrir(); ev("()=>{pads=[]}"); w(200); ev("()=>{const g={id:'Twin USB Joystick (Vendor: 0810 Product: 0001)',index:0,mapping:'',connected:true,timestamp:1,axes:[-.004,-.004,-.004,0,0,-.004,0,0,0,3.286],buttons:Array.from({length:12},()=>({pressed:false,value:0})),vibrationActuator:null};pads=[g]}"); w(500)
    ver(ev('__bc.mod')=='ds2' and txt('#cot').startswith('0 de 16'),'vuelve al esquema del DualShock 2'); ver(fila('Revisión')=='El adaptador no la informa','dice que el adaptador no la informa',fila('Revisión'))
    pg.click('#ser summary'); pg.select_option('#serie','H'); w(250); ver('Serie H' in fila('Revisión') and 'soldada' in txt('#serx') and 'Serie H' in pg.input_value('#rep'),'la serie leída en la etiqueta queda en el informe',fila('Revisión')); pg.screenshot(path=os.path.join(TMP,'ds2_serie.png'))
    pg.click('#mod [data-m=ds4]'); w(100); ver(ev('__bc.mod')=='ds2' and 'sigue al control' in txt('#msg'),'el esquema sigue al control conectado'); ev("pads=[]"); w(2000); pg.click('#mod [data-m=ds4]'); ver(ev('__bc.mod')=='ds4','sin control se elige a mano')
    ev("()=>{const m=mando(0x9cc);m.id='Xbox 360 Controller (XInput STANDARD GAMEPAD)';pads=[m]}"); w(400); ver('DS4Windows' in txt('#idn'),'si llega disfrazado de Xbox, explica cómo verlo',txt('#idn'))

    print('— Simulación completa'); c=b.new_context(viewport={'width':1280,'height':900},user_agent=UA); pg=c.new_page(); pg.on('pageerror',lambda e:ver(False,'error en la página',str(e))); pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith((U,'data:')) else r.abort()); pg.goto(U); ev=pg.evaluate; w=pg.wait_for_timeout; txt=pg.inner_text; pg.click('#mod [data-m=ds4]')
    for q,n in (('#d1','sano'),('#d2','con fallas')):
        pg.click(q); w(500); pg.click('#reset'); pg.click('#go'); hasta("!document.getElementById('acts').hidden",40000); pg.click('#gui')
        for _ in range(900):
            w(150)
            if pg.is_visible('#acts'): break
            t=txt('#msg')
            if q=='#d2' and pg.is_visible('#b1') and (('Arriba' in t and _>8) or 'fondo' in t and ev("__bc.D4.S.g2[1]")<1 and ev("(window._r=(window._r||0)+1)>25") or 'dos dedos' in t or ('panel táctil, hasta' in t and ev("(window._p=(window._p||0)+1)>45")) or ('todas las direcciones' in t and ev("(window._m=(window._m||0)+1)>45"))): pg.click('#b1')
        h=ev("__bc.all().map(x=>x.v+': '+x.t)"); f=[x for x in h if x.startswith('falla')]; print('    ',txt('#msg').split(chr(10))[0])
        ver((not f and len(h)>10) if q=='#d1' else len(f)>5,'simulación '+n,f if q=='#d1' else h); pg.screenshot(path=os.path.join(TMP,'ds4_sim_'+n[:4]+'.png'),full_page=True)
    b.close()
print('TODO BIEN' if not mal else str(mal)+' FALLAS'); sys.exit(bool(mal))
