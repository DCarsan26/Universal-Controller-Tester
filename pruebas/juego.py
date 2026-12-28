# Requiere: pip install playwright, y Chrome o Chromium instalado.
# Prueba cada acción del juego con un adaptador simulado y luego deja que un jugador automático complete una partida.
import os, pathlib, sys, threading, http.server
AQUI = pathlib.Path(__file__).resolve().parent; PAGINA = AQUI.parent
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=str(PAGINA),**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
FAKE=(AQUI/'vibracion_por_puerto.py').read_text(encoding='utf-8').split("FAKE='''")[1].split("'''")[0]
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'
AYUDA='''
const BI={tri:0,cir:1,cro:2,squ:3,L2:4,R2:5,L1:6,R1:7,sel:8,sta:9,L3:10,R3:11},HA={up:0,right:2,down:4,left:6};
window.zz=m=>new Promise(r=>setTimeout(r,m));window.P=()=>pads[0];
window.ej=(lx,ly,rx,ry)=>{const a=P().axes;a[0]=lx;a[1]=ly;a[5]=rx;a[2]=ry};
window.bt=(k,v)=>{if(k in HA)P().axes[9]=v?HA[k]*2/7-1:3.286;else P().buttons[BI[k]]={pressed:!!v,value:v?1:0}};
window.av=async(n,d=.033)=>{for(let i=0;i<n;i++){await zz(9);__juego.paso(d)}};
window.toca=async(k,n=2)=>{bt(k,1);await av(n);bt(k,0);await av(2)};
window.RE=[.05,-.03,.02,-.05];
window.bot=async seg=>{const j=__juego;let n=0,ult=0;for(let t=0;t<seg&&j.modo==='juego';t+=.033,n++){const J=j.J,o=j.cercana(9),g=(a,m)=>Math.max(-1,Math.min(1,a*m));let rx=0,ry=0,lx=Math.sin(t*.7)*.8,ly=-.1;
   if(o){let dy=o.y-J.cy;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;const f=(a,k)=>Math.abs(a)<.012?0:Math.sign(a)*Math.min(1,.2+Math.abs(a)*k);rx=-f(dy,2.2);ry=-f(o.p-J.cp,2.2);ly=o.d>14?-.9:o.d<7?.9:0;bt('R2',Math.abs(dy)<.12&&(J.arma!==2||n%30<24)&&(J.arma!==1||n%4<2));if(o.d<5&&n-ult>30){bt('cir',1);ult=n}else bt('cir',0);if(n%260===200)bt('R1',1);else bt('R1',0)}else{bt('R2',0);ly=-.6;rx=.5}
   bt('cro',n%90<3&&j.fs.some(f=>f.k==='corto'));if(n%600===300)bt('tri',1);else bt('tri',0);P().axes[9]=J.vida<45&&J.rep>0&&n%20<4?4*2/7-1:3.286;ej(lx,ly,rx||.02,ry||-.05);await zz(5);j.paso(.033)}
 return{modo:j.modo,gano:j.G.gano,ronda:j.G.ronda,vida:j.J.vida|0,t:j.G.t|0,bajas:j.G.bajas,punteria:(j.G.dados/j.G.tiros*100)|0}};
'''
mal=0
def ver(c,n,x=''):
    global mal
    if c: print('ok  ',n)
    else: mal+=1; print('MAL ',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_context(viewport={'width':960,'height':540},user_agent=UA).new_page(); pg.on('pageerror',lambda e:print('PAGEERR',e)); ev=pg.evaluate; w=pg.wait_for_timeout
    pg.add_init_script(FAKE+AYUDA); pg.goto(f'http://127.0.0.1:{srv.server_port}/')
    pg.click('#jug'); ver('Primero conecta' in pg.inner_text('#msg'),'sin control, pide conectarlo')
    ev("pads=[pad(TW,0),pad(TW,1)];ej(...RE)"); w(900); pg.click('#hidc'); w(300); pg.click('#jug'); pg.wait_for_selector('#jg .caja',timeout=20000); ev("__juego.parar()")
    ev("toca('cro')"); w(150); ver(ev("__juego.modo")=='juego','✕ empieza la partida'); ev("av(3)"); w(80)
    J=lambda k:ev(f"__juego.J.{k}")
    # sin fallas, para medir cada acción
    paz="__juego.G.pausaR=99;__juego.fs.forEach(f=>f.muere=true);__juego.J.vida=100;__juego.J.inv=0"
    ev(paz); z=J('z'); ev("async()=>{ej(.05,-1,.02,-.05);await av(20);ej(...RE);await av(6)}"); ver(J('z')<z-2,'stick izquierdo arriba avanza',(z,J('z')))
    c=J('cy'); ev("async()=>{ej(.05,-.03,.9,-.05);await av(10);ej(...RE);await av(2)}"); ver(J('cy')<c-.3,'stick derecho gira la cámara'); c=J('cy'); ev("av(20)"); w(300); ver(J('cy')==c,'con los sticks sueltos, la cámara queda quieta')
    ev("async()=>{bt('cro',1);await av(6)}"); ver(J('y')>.8,'✕ salta',J('y')); ev("async()=>{bt('cro',0);await av(30)}"); ver(J('suelo'),'y vuelve al suelo')
    ev("async()=>{bt('cir',1);await av(2)}"); ver(J('rueda')>0,'○ esquiva'); ev("async()=>{bt('cir',0);await av(30)}")
    ev("async()=>{sent.length=0;bt('R2',1);await av(12);bt('R2',0);await av(12)}"); m=ev("__juego.J.mun[0]"); s=ev("sent"); ver(m<30,'R2 dispara',m); ver(any(x[6]==127 for x in s) and s[-1][5:]==[0,0],'el disparo mueve el motor pequeño y luego se detiene',s)
    ev("async()=>{await toca('squ');await av(45)}"); ver(ev("__juego.J.mun[0]")==30,'□ recarga')
    ev("toca('tri')"); w(80); ver(J('arma')==1,'△ cambia de arma'); ev("async()=>{await toca('left');await toca('up');await toca('right')}"); w(80); ver(J('arma')==2,'cruceta elige arma')
    ev("async()=>{sent.length=0;bt('R2',1);await av(26)}"); f=[x[5] for x in ev("sent")]; ver(len(set(f))>=4 and f==sorted(f),'la carga sube la fuerza del motor grande de a poco',f); ev("async()=>{bt('R2',0);await av(25)}"); ver(ev("__juego.J.mun[2]")==3,'al soltar, dispara la carga')
    ev("async()=>{bt('L1',1);await av(4)}"); e=J('esc'); ev("av(10)"); w(150); ver(J('esc')<e,'L1 mantiene el escudo'); ev("async()=>{bt('L1',0);await av(4)}")
    ev("async()=>{sent.length=0;await toca('R1');await av(60)}"); ver(J('gran')<3 and any(x[5]>60 for x in ev("sent")),'R1 lanza una granada y la explosión mueve el motor grande')
    ev("async()=>{ej(.05,-1,.02,-.05);await av(8);await toca('L3')}"); ver(J('corre'),'L3 corre'); ev("async()=>{ej(...RE);await av(8)}")
    ev("()=>{__juego.J.vida=40}"); ev("toca('down')"); w(80); ver(J('vida')==90 and J('rep')==1,'↓ usa un repuesto',J('vida'))
    ev("async()=>{__juego.J.x=0;__juego.J.z=6;__juego.J.cy=2;__juego.nacer('deriva');const f=__juego.fs.at(-1);f.p.x=7;f.p.z=6;await av(26);await toca('R3');await av(9)}"); ver(ev("(()=>{const o=__juego.cercana(9);return!!o&&o.e<.5})()"),'R3 mira a la falla más cercana'); ev(paz)
    ev("async()=>{bt('L2',1);await av(12)}"); ver(J('apunta')>.8,'L2 apunta'); ev("async()=>{bt('L2',0);await av(12)}")
    ev("toca('sel')"); w(80); ver(ev("__juego.G.mapa"),'Select agranda el mapa'); ev("toca('sel')"); w(80)
    ev("toca('sta')"); w(80); ver(ev("__juego.modo")=='pausa' and pg.is_visible('#jg .caja'),'Start pausa'); ev("async()=>{await toca('down');await toca('right')}"); w(120); ver(ev("__juego.OPC.dz")==14,'la pausa se maneja con el control',pg.inner_text('#jg .caja')); ev("async()=>{await toca('left');await toca('cir')}"); w(150); ver(ev("__juego.modo")=='juego','○ sigue jugando')
    n=ev("Object.keys(__juego.usos).length"); ver(n==16,'los 16 botones quedaron registrados',ev("__juego.usos"))
    # Analog apagado: la cruceta mueve
    ev(paz+";__juego.J.z=16;__juego.J.x=0;__juego.J.cy=0;[0,1,2,5].forEach(i=>P().axes[i]=-1/255)"); w(60); ev("async()=>{P().axes[1]=-1;await av(20)}"); ver(J('z')<13.5 and ev("__juego.I.dig"),'con Analog apagado, la cruceta mueve al personaje',J('z')); ev("async()=>{P().axes[1]=-1/255;await av(3);ej(...RE);await av(3)}")
    # desconexión
    ev("async()=>{const q=pads;pads=[];await zz(40);await av(2);window.q=q}"); ver(ev("__juego.modo")=='pausa' and 'conexión' in pg.inner_text('#jg .caja'),'al desconectar, pausa'); ev("async()=>{pads=q;await zz(60);await av(3);await toca('cro')}"); w(200); ver(ev("__juego.modo")=='juego','al volver, sigue')
    # salir deja todo detenido
    ev("async()=>{bt('R2',1);await av(3);bt('R2',0);__juego.salir()}"); w(200); ver(not pg.query_selector('#jg') and ev("sent.at(-1).slice(5)")==[0,0],'al salir, los motores quedan detenidos'); ver(pg.is_visible('#go') and int(pg.inner_text('#cot').split()[0])==16,'el tester conserva las pulsaciones del juego',pg.inner_text('#cot'))
    # partidas completas
    N=int(os.environ.get('PARTIDAS','1')); g=0
    for i in range(N):
        pg.click('#jug'); pg.wait_for_selector('#jg .caja'); ev("__juego.parar();__juego.empezar()"); r=ev("bot(420)"); print('     partida',r); g+=bool(r['gano'])
        ver(r['modo']=='fin','la partida termina con un resumen',r); ev("__juego.pinta()")
        if i==N-1 and os.environ.get('FOTO'): w(200); pg.screenshot(path=os.environ['FOTO'])
        ev("__juego.salir()"); w(150)
    b.close(); print('TODO BIEN' if not mal else f'{mal} FALLAS')
