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
window.bot=async(seg,torpe=0)=>{const j=__juego;let n=0,ult=0,des=0;for(let t=0;t<seg&&j.modo==='juego';t+=.033,n++){const J=j.J,o=j.cercana(9);let rx=0,ry=0,lx=Math.sin(t*.7)*.8,ly=-.1;if(n%20===0)des=(Math.random()-.5)*torpe;
   if(o){let dy=o.y-J.cy+des;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;const f=(a,k)=>Math.abs(a)<.012?0:Math.sign(a)*Math.min(1,.2+Math.abs(a)*k);rx=-f(dy,2.2);ry=-f(o.p-J.cp,2.2);ly=o.d>13?-.8:o.d<7?.95:.2;const q=o.f.k==='reina'?2:o.d<7&&o.f.k!=='garrapata'?1:0;bt('tri',J.arma!==q&&J.cambia<=0&&n%4<2);bt('R2',Math.abs(dy)<.14&&(J.arma!==2||n%34<26)&&(J.arma!==1||n%6<3));if(o.d<4&&n-ult>30){bt('cir',1);ult=n}else bt('cir',0);bt('R1',n%240===200);bt('L1',0)}else{bt('R2',0);bt('tri',0);ly=-.6;rx=.5}
   bt('cro',n%70<3&&j.fs.some(f=>f.k==='reina'));P().axes[9]=J.vida<48&&J.kit>0&&n%20<4?4*2/7-1:3.286;ej(lx,ly,rx||.02,ry||-.05);await zz(5);j.paso(.033)}
 return{modo:j.modo,gano:j.G.gano,ronda:j.G.ronda+1,vida:j.J.vida|0,t:j.G.t|0,bajas:j.G.bajas,puntos:j.G.puntos,punteria:(j.G.dados/j.G.tiros*100)|0,quedan:j.fs.length}};
'''
mal=0
def ver(c,n,x=''):
    global mal
    if c: print('ok  ',n)
    else: mal+=1; print('MAL ',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_context(viewport={'width':960,'height':540},user_agent=UA).new_page(); pg.on('pageerror',lambda e:print('PAGEERR',e)); ev=pg.evaluate; w=pg.wait_for_timeout
    pg.add_init_script(FAKE+AYUDA); pg.goto(f'http://127.0.0.1:{srv.server_port}/#ds2')
    pg.click('#jug'); ver('Primero conecta' in pg.inner_text('#msg'),'sin control, pide conectarlo')
    ev("pads=[pad(TW,0),pad(TW,1)];ej(...RE)"); w(900); pg.click('#hidc'); w(300); pg.click('#jug'); pg.wait_for_selector('#jg .caja',timeout=20000); ev("__juego.parar()")
    ver(pg.eval_on_selector('#jg .logo','e=>e.complete&&e.naturalWidth>0'),'el logo carga')
    ev("toca('cro')"); w(150); ver(ev("__juego.modo")=='juego','✕ empieza la partida'); ev("av(3)"); w(80)
    J=lambda k:ev(f"__juego.J.{k}")
    paz="__juego.G.pausaR=99;__juego.G.cola.length=0;__juego.fs.length=0;__juego.J.vida=100;__juego.J.inv=0"
    ev(paz); z=J('z'); ev("async()=>{ej(.05,-1,.02,-.05);await av(20);ej(...RE);await av(6)}"); ver(J('z')<z-2,'stick izquierdo arriba avanza',(z,J('z')))
    c=J('cy'); ev("async()=>{ej(.05,-.03,.9,-.05);await av(10);ej(...RE);await av(2)}"); ver(J('cy')<c-.3,'stick derecho gira la cámara'); c=J('cy'); ev("av(20)"); w(300); ver(J('cy')==c,'con los sticks sueltos, la cámara queda quieta')
    ev("async()=>{bt('cro',1);await av(6)}"); ver(J('y')>.8,'✕ salta',J('y')); ev("async()=>{bt('cro',0);await av(34)}"); ver(J('suelo'),'y vuelve al suelo')
    ev("async()=>{bt('cir',1);await av(2)}"); ver(J('rueda')>0,'○ esquiva'); ev("async()=>{bt('cir',0);await av(34)}")
    # subfusil: ráfaga continua mientras se mantiene, con vibración pareja
    ev(paz+";__juego.J.x=0;__juego.J.z=15;__juego.J.cy=0"); ev("async()=>{sent.length=0;bt('R2',1);await av(30)}"); m=ev("__juego.J.mun[0]"); s=ev("sent"); ev("async()=>{bt('R2',0);await av(14)}")
    ver(48-m>=11,'subfusil: ráfaga continua con R2 mantenido',m); ver(sum(x[6]==127 for x in s)/max(1,len(s))>.8 and len({x[5] for x in s})>=2 and max(x[5] for x in s)<90,'subfusil: motor chico parejo y grande suave, alternado',s[:8]); ver(ev("sent.at(-1).slice(5)")==[0,0],'al soltar, los motores se detienen')
    ev("async()=>{await toca('squ');await av(50)}"); ver(ev("__juego.J.mun[0]")==48,'□ recarga')
    # cada arma se elige con un botón y apunta por separado; la distancia no cambia nada
    ap=[]
    for i,k in enumerate(['left','up','right']):
        ev(f"async()=>{{await toca('{k}');await av(14)}}"); ver(J('arma')==i,f'la cruceta elige el arma {i+1}',J('arma')); ev("async()=>{bt('L2',1);await av(26)}"); ap.append(round(ev("__juego.cam.fov"))); ver(J('arma')==i and J('apunta')>.9,f'L2 apunta con el arma {i+1}'); ev("async()=>{bt('L2',0);await av(26)}")
    ver(len(set(ap))==3,'cada arma tiene su propio acercamiento',ap)
    ev("async()=>{await toca('tri');await av(14)}"); ver(J('arma')==0,'△ pasa a la siguiente arma'); ev("async()=>{await toca('tri');await av(14)}"); ver(J('arma')==1,'△ otra vez, y sigue la escopeta')
    ev("()=>{const j=__juego;for(const[x,z]of[[0,11],[0,2]]){const f=j.nace('cucaracha',x,z);f.est='anda';f.y=0;f.vel=0;f.cd=99}}"); ev("av(20)"); w(300); ver(J('arma')==1,'el arma no cambia sola con bichos cerca o lejos'); ev("async()=>{ej(.05,.9,.02,-.05);await av(12);ej(...RE);await av(3)}"); ver(J('arma')==1,'tampoco al alejarse')
    # escopeta: patada y corredera
    ev(paz+";__juego.J.x=0;__juego.J.z=15;__juego.J.cy=0"); ev("async()=>{await av(10);sent.length=0;bt('R2',1);await av(3)}"); s1=ev("sent.slice()"); ev("av(24)"); w(300); s2=ev("sent.slice()"); ver(max(x[5] for x in s1)>=120 and any(x[6]==127 for x in s1),'escopeta: patada a fondo de los dos motores',s1)
    pul=0; ant=0
    for x in s2[len(s1):]:
        if x[5]>ant and x[5]>30: pul+=1
        ant=x[5]
    ver(pul>=2,'escopeta: dos golpecitos de la corredera',s2); ver(ev("__juego.J.mun[1]")==7,'mantener R2 no gasta más de un cartucho'); ev("async()=>{bt('R2',0);await av(3);await toca('squ');await av(18)}"); ver(ev("__juego.J.mun[1]")==8,'recarga cartucho por cartucho')
    ev("()=>{const j=__juego,f=j.nace('cucaracha',0,11);f.est='anda';f.y=0;f.vel=0;f.cd=99;const c=j.cercana(9);if(c){j.J.cy=c.y;j.J.cp=c.p}}"); ev("async()=>{await toca('R2');await av(6)}"); ver(ev("__juego.fs.length")==0 and ev("__juego.G.bajas")>=1,'un escopetazo de cerca deshace a la cucaracha')
    ev("async()=>{await av(30);await toca('right');await av(14);sent.length=0;bt('R2',1);await av(28)}"); f=[x[5] for x in ev("sent")]; ver(len(set(f))>=4 and f==sorted(f),'cautín: la carga sube la fuerza del motor grande de a poco',f); ev("async()=>{bt('R2',0);await av(25)}"); ver(ev("__juego.J.mun[2]")==3,'y al soltar, descarga')
    ev("async()=>{bt('L1',1);await av(4)}"); e=J('esc'); ev("av(10)"); w(150); ver(J('esc')<e,'L1 mantiene el escudo'); ev("async()=>{bt('L1',0);await av(4)}")
    ev("async()=>{sent.length=0;await toca('R1');await av(60)}"); ver(J('gran')<3 and any(x[5]>60 for x in ev("sent")),'R1 lanza una granada y la explosión mueve el motor grande')
    ev("async()=>{ej(.05,-1,.02,-.05);await av(8);await toca('L3')}"); ver(J('corre'),'L3 corre'); ev("async()=>{ej(...RE);await av(8)}")
    ev("()=>{__juego.J.vida=40;__juego.J.kit=2}"); ev("toca('down')"); w(80); ver(J('vida')==90 and J('kit')==1,'↓ usa alcohol',J('vida'))
    ev(paz+";__juego.J.x=0;__juego.J.z=6;__juego.J.cy=2;(()=>{const f=__juego.nace('cucaracha',6,5);f.est='anda';f.y=0;f.vel=0;f.cd=99})()"); ev("async()=>{await toca('R3');await av(10)}"); ver(ev("(()=>{const o=__juego.cercana(9);return!!o&&o.e<.6})()"),'R3 mira al bicho más cercano'); ev(paz)
    ev("toca('sel')"); w(80); ver(ev("__juego.G.mapa"),'Select agranda el mapa'); ev("toca('sel')"); w(80)
    # pausa, con acceso a los controles
    ev("toca('sta')"); w(80); ver(ev("__juego.modo")=='pausa' and 'Controles' in pg.inner_text('#jg .caja'),'Start pausa y ofrece Controles')
    ev("async()=>{await toca('down');await toca('cro')}"); w(150); t=pg.inner_text('#jg .caja'); ver('Escudo' in t and 'Recargar' in t and 'Granada' in t,'desde la pausa se ve qué hace cada botón'); ev("async()=>{bt('L1',1);await av(2)}"); ver(pg.eval_on_selector_all('#jg .li.o','e=>e.map(x=>x.textContent)')==['L1Escudo, mantenido'],'al presionar un botón se ilumina su función'); ev("async()=>{bt('L1',0);await av(2);await toca('sta');await av(12)}"); w(120); ver(ev("__juego.modo")=='pausa' and 'Continuar' in pg.inner_text('#jg .caja'),'Start vuelve a la pausa')
    ev("async()=>{await toca('down');await toca('down');await toca('cro');await toca('right')}"); w(120); ver(ev("__juego.OPC.dz")==14,'las opciones se manejan con el control',pg.inner_text('#jg .caja')); ev("async()=>{await toca('left');await toca('cir');await toca('cir')}"); w(150); ver(ev("__juego.modo")=='juego','○ vuelve atrás hasta el juego',ev("__juego.modo"))
    n=ev("Object.keys(__juego.usos).length"); ver(n==16,'los 16 botones quedaron registrados',ev("__juego.usos"))
    # Analog apagado: la cruceta mueve
    ev(paz+";__juego.J.z=15;__juego.J.x=0;__juego.J.cy=0;[0,1,2,5].forEach(i=>P().axes[i]=-1/255)"); w(60); ev("async()=>{P().axes[1]=-1;await av(20)}"); ver(J('z')<12.5 and ev("__juego.I.dig"),'con Analog apagado, la cruceta mueve a Chispa',J('z')); ev("async()=>{P().axes[1]=-1/255;await av(3);ej(...RE);await av(3)}")
    # desconexión
    ev("async()=>{const q=pads;pads=[];await zz(40);await av(2);window.q=q}"); ver(ev("__juego.modo")=='pausa' and 'conexión' in pg.inner_text('#jg .caja'),'al desconectar, pausa'); ev("async()=>{pads=q;await zz(60);await av(3);await toca('cro')}"); w(200); ver(ev("__juego.modo")=='juego','al volver, sigue')
    # salir deja todo detenido
    ev("async()=>{bt('R2',1);await av(3);bt('R2',0);__juego.salir()}"); w(200); ver(not pg.query_selector('#jg') and ev("sent.at(-1).slice(5)")==[0,0],'al salir, los motores quedan detenidos'); ver(pg.is_visible('#go'),'y vuelve el tester')
    # partidas completas
    N=int(os.environ.get('PARTIDAS','1'))
    for i in range(N):
        pg.click('#jug'); pg.wait_for_selector('#jg .caja',timeout=60000); pg.wait_for_function('window.__juego'); ev("__juego.parar();__juego.empezar()"); r=ev(f"bot(700,{os.environ.get('TORPE','0')})"); print('     partida',r)
        ver(r['modo']=='fin','la partida termina con un resumen',r); ev("__juego.pinta()")
        if i==N-1 and os.environ.get('FOTO'): w(200); pg.screenshot(path=os.environ['FOTO'])
        ev("__juego.salir()"); w(150)
    b.close(); print('TODO BIEN' if not mal else f'{mal} FALLAS')
