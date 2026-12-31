# Requiere: pip install playwright, y Chrome o Chromium instalado.
# La vibración con adaptadores que tardan, que se quedan pegados o que rechazan órdenes, y la conexión con el menor número de clics posible.
import os, pathlib, threading, http.server
AQUI = pathlib.Path(__file__).resolve().parent
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(AQUI.parent),**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/'
FAKE=(AQUI/'vibracion_por_puerto.py').read_text(encoding='utf-8').split("FAKE='''")[1].split("'''")[0]
# modo(): 'ok', 'lento' (ms), 'pegado' (nunca contesta hasta que se cierra), 'rechaza'. real: lo que el motor recibe, con su hora.
LENTO='''
window.real=[];window.ms=0;window.modo='ok';window.pend=0;window.maxpend=0;window.abre=0;
for(const d of [T1,T2]){let cola=Promise.resolve();const op=d.open;d.open=async function(){abre++;return op.call(this)};
 d.sendReport=function(i,x){const v=[...x];if(!this.opened)return Promise.reject(new Error('cerrado'));if(modo==='rechaza')return Promise.reject(new DOMException('Failed to write the report.','NotAllowedError'));if(modo==='pegado'||window.muerto===i)return new Promise(()=>{});
  pend++;maxpend=Math.max(maxpend,pend);cola=cola.then(()=>new Promise(r=>setTimeout(()=>{pend--;real.push([performance.now(),i,v[2],v[3]]);r()},ms)));return cola}}
window.btn=(i,b,on)=>{const q=pads[i];q.buttons[b]={pressed:on,value:+on};q.timestamp=performance.now()};
window.limpio=()=>{real.length=0;maxpend=0};
'''
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
mal=0
def ver(c,n,d=''):
    global mal
    if c: print('ok  ',n)
    else: mal+=1; print('MAL ',n,'|',d)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=None
    def abrir(extra='',conecta=True):
        global pg,ev,w
        if pg: pg.close()
        pg=b.new_context(viewport={'width':1280,'height':900},user_agent=UA).new_page(); pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.add_init_script(FAKE+LENTO+extra); pg.goto(U+'#ds2'); ev=pg.evaluate; w=pg.wait_for_timeout; w(300)
        ev("pads=[pad(TW,0),pad(TW,1)]"); w(500)
        if conecta: pg.click('#hidb'); w(900); ev("limpio()")
    act="input(T1,1,[128,128,128,128,15,0]);input(T1,1,[128,128,128,128,31,0]);input(T1,1,[128,128,128,128,15,0])"
    # ── conexión ──
    abrir(conecta=False)
    ver(pg.is_visible('#hidb') and 'Falta conectar su vibración' in pg.inner_text('#msg'),'al detectar el control, avisa y ofrece conectar la vibración',pg.inner_text('#msg'))
    pg.click('#hidb'); w(900); r=ev("real"); ver({x[1] for x in r}=={1,2} and max(x[2] for x in r)>90 and all(any(x[1]==i and x[2:]==[0,0] for x in r) for i in(1,2)),'al conectar da un golpe, en los dos puertos mientras no se sepa cuál es',r)
    ver(not pg.is_visible('#hidb') and 'Vibración conectada' in pg.inner_text('#msg'),'y lo dice',pg.inner_text('#msg'))
    ev(act+";limpio()"); pg.click('#vB'); w(1700); r=ev("real"); ver({x[1] for x in r}=={1} and r[0][2]==127 and r[-1][2:]==[0,0],'tras presionar un botón, solo vibra ese puerto',r)
    ver('aceptada en' in pg.inner_text('#mev') and 'puerto 1' in pg.inner_text('#mev'),'el panel muestra la última orden aceptada',pg.inner_text('#mev'))
    # permiso ya dado: sin clics
    abrir("granted=[T1,T2];",conecta=False); ver(ev("T1.opened&&T2.opened") and not pg.is_visible('#hidb') and 'diagnóstico' in pg.inner_text('#msg'),'con el permiso ya dado se conecta sola, sin clics',pg.inner_text('#msg'))
    # un botón de motor conecta y hace vibrar con el mismo clic
    abrir(conecta=False); pg.click('#vA'); w(400); ver(ev("T1.opened&&real.some(x=>x[2]===127&&x[3]===127)"),'un botón de motor conecta y vibra con el mismo clic',ev("real")); w(1500)
    # Jugar pide el permiso antes de entrar
    abrir(conecta=False); pg.click('#jug'); pg.wait_for_selector('#jg .caja',timeout=60000); ver(ev("T1.opened"),'Jugar conecta la vibración antes de entrar'); ver('Conectar vibración' not in pg.inner_text('#jg'),'y el menú del juego ya no la ofrece')
    pg.click('#jg button:has-text("Empezar")'); w(1500); ver(ev("real.some(x=>x[2]>80)"),'al empezar la partida, el control da un golpe',ev("real.slice(0,6)"))
    # si cierra la lista, entra igual y puede conectar desde el juego
    abrir("window.pickList=[];",conecta=False); pg.click('#jug'); pg.wait_for_selector('#jg .caja',timeout=60000); ver('Conectar vibración' in pg.inner_text('#jg'),'si cierra la lista, el juego abre y ofrece conectar')
    ev("window.pickList=[T1,T2]"); pg.click('#jg button:has-text("Conectar vibración")'); w(700); t=pg.inner_text('#jg'); ver(ev("T1.opened&&real.some(x=>x[2]>90)") and 'Conectar vibración' not in t and 'debería dar un golpe' in t,'y conecta desde el menú del juego, con un golpe',t[-200:])
    abrir("window.pickList=[];",conecta=False); pg.click('#jug'); pg.wait_for_selector('#jg .caja',timeout=60000); ev("()=>{const h=Object.getOwnPropertyDescriptor(Navigator.prototype,'hid').get();Object.defineProperty(Navigator.prototype,'hid',{get:()=>({...h,requestDevice:async()=>{throw new DOMException('Must be handling a user gesture','SecurityError')}}),configurable:true})}")
    pg.click('#jg button:has-text("Conectar vibración")'); w(200); ver('con el mouse' in pg.inner_text('#jg .ayu'),'si se elige con el control, explica que hace falta el mouse',pg.inner_text('#jg .ayu'))
    # ── adaptador lento ──
    for ms in (40,120,300):
        abrir(); ev(act+f";ms={ms};limpio()")
        r=ev("""async()=>{const O=__bc.Out,z=n=>new Promise(r=>setTimeout(r,n)),t0=performance.now();let i=0;while(performance.now()-t0<4000){O.set(60+(i++*37)%190,i%3?1:0);await z(16)}O.set(0,0);const fin=performance.now();while(!(real.length&&!real.at(-1)[2]&&!real.at(-1)[3]&&!pend)&&performance.now()-fin<9000)await z(5);return{n:real.length,atraso:real.at(-1)[0]-fin,maxpend}}""")
        ver(r['maxpend']==1 and r['atraso']<ms*2+80,f'{ms} ms por orden, 250 cambios en 4 s: se detiene en {r["atraso"]:.0f} ms, sin fila',r)
        ev("limpio()"); ev("()=>{__bc.Out.set(60,0);__bc.Out.set(255,1);__bc.Out.set(0,0)}"); w(ms*4+500); r=ev("real"); ver(any(x[2]==127 and x[3]==127 for x in r) and r[-1][2:]==[0,0],f'{ms} ms por orden: un golpe brevísimo igual llega entero',r)
    # ── adaptador que se queda pegado ──
    abrir(); ev(act+";limpio();abre=0;modo='pegado'"); ev("__bc.Out.set(255,1)"); w(700); ev("modo='ok'"); w(1500); r=ev("real"); ver(len(r)>0 and r[0][2]==127 and ev("abre")>=2,'una orden que nunca contesta: reabre el canal y vibra',[r,ev("abre")]); ev("__bc.Out.set(0,0)"); w(300); ver(ev("real.at(-1).slice(2)")==[0,0],'y se detiene')
    ev("modo='pegado';__bc.Out.set(255,1)"); w(5200); ver('Sin respuesta' in pg.inner_text('#mev') and 'no responde' in pg.inner_text('#msg'),'si sigue sin contestar, lo dice',[pg.inner_text('#mev'),pg.inner_text('#msg')])
    ev("pads=[];granted=[];fire('disconnect',T1);fire('disconnect',T2);modo='ok'"); w(900); ev("pads=[pad(TW,0),pad(TW,1)]"); w(900); pg.click('#hidb'); w(900); ver(ev("real.length>0&&__bc.Sal.err===''"),'reconectar el USB funciona aunque haya quedado una orden colgada',ev("[real.length,__bc.Sal.err]"))
    # ── adaptador que rechaza ──
    abrir(); ev(act+";limpio();modo='rechaza';__bc.Out.set(255,1)"); w(300); ev("modo='ok'"); w(2600); ver(ev("real.some(x=>x[2]===127)"),'una orden rechazada se reintenta',ev("real")); ev("__bc.Out.set(0,0)"); w(300)
    x=[l for l in pg.input_value('#rep').split('\n') if l.startswith('Órdenes')]; ver(x and 'rechazadas' in x[0],'el informe trae las cifras del canal',x); print('     ',x[0] if x else '')
    # ── el segundo puerto, vacío, se queda pegado: el primero sigue ──
    abrir(); ev("limpio();window.muerto=2;__bc.Out.set(200,0)"); w(2600); ev("limpio()"); ev("__bc.Out.set(255,0)"); w(200); r=ev("real"); ver(r and r[0][1:3]==[1,127],'un puerto vacío que no contesta no frena al otro',r); ev("__bc.Out.set(0,0)")
    # ── «No la siento» ──
    abrir(); ev(act+";limpio()"); pg.click('#vN'); w(500); ver('Intento 1 de 3' in pg.inner_text('#msg') and ev("real.every(x=>x[1]===1||!x[2])"),'No la siento: prueba primero el puerto en uso',pg.inner_text('#msg')); pg.click('#b2'); w(900)
    ver('Intento 2 de 3' in pg.inner_text('#msg'),'luego el otro',pg.inner_text('#msg')); ev("btn(0,3,true)"); w(100); ev("btn(0,3,false)"); w(500); ver('encontrada en el puerto 2' in pg.inner_text('#msg') and pg.input_value('#por')=='1','un botón del control lo confirma y queda elegido',[pg.inner_text('#msg'),pg.input_value('#por')])
    ev("limpio()"); pg.click('#vB'); w(1600); ver({x[1] for x in ev("real") if x[2]}=={2},'y los motores usan ese puerto'); pg.eval_on_selector('#hopt','e=>e.open=true'); pg.select_option('#por','')
    pg.click('#vN'); w(300)
    for i in range(3): pg.click('#b2'); w(1000)
    ver('acepta las órdenes, pero no se siente' in pg.inner_text('#msg') and 'Búsqueda de vibración: no se sintió' in pg.input_value('#rep'),'si nada funciona, dice qué hacer y queda en el informe',pg.inner_text('#msg')); ver(ev("real.at(-1).slice(2)")==[0,0],'y los motores quedan detenidos')
    b.close(); print('TODO BIEN' if not mal else f'{mal} FALLAS')
