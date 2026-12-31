# Genera los cuadros de sonido que ds4.js envía al parlante del DualShock 4 por Bluetooth.
# Formato SBC que usa el control, según DS4AudioStreamer: 32 kHz, 16 bloques, 8 subbandas, joint stereo, asignación SNR, bitpool 48. Cada cuadro mide 109 bytes y dura 4 ms.
# Un tono múltiplo de 250 Hz se repite exacto cada 128 muestras, así que un solo cuadro basta para sostenerlo.
import base64, math
MEDIO=[0,1.56575398e-04,3.43256425e-04,5.54620202e-04,8.23919506e-04,1.13992507e-03,1.47640169e-03,1.78371725e-03,2.01182542e-03,2.10371989e-03,1.99454554e-03,1.61656283e-03,9.02154502e-04,-1.78805361e-04,-1.64973098e-03,-3.49717454e-03,-5.65949473e-03,-8.02941163e-03,-1.04584443e-02,-1.27472335e-02,-1.46525263e-02,-1.59045603e-02,-1.62208471e-02,-1.53184106e-02,-1.29371806e-02,-8.85757540e-03,-2.92408442e-03,4.91578024e-03,1.46404076e-02,2.61098752e-02,3.90751381e-02,5.31873032e-02,6.79989431e-02,8.29847578e-02,9.75753918e-02,1.11196689e-01,1.23264548e-01,1.33264415e-01,1.40753505e-01,1.45389847e-01,1.46955068e-01]
H=MEDIO+MEDIO[39:0:-1]
BP=48
def reparto(sf):
    # Asignación de bits con criterio SNR, los dos canales juntos
    mx=max(max(f) for f in sf); corte=mx+1; n=0; s=0
    while True:
        corte-=1; n+=s; s=0
        for f in sf:
            for v in f:
                if corte+1<=v<corte+16: s+=1
                elif v==corte+1-1+1: s+=0
                if v==corte+1: s+=1
        if n+s>=BP: break
    if n+s==BP: n+=s; corte-=1
    b=[[0 if v<corte+2 else min(v-corte,16) for v in f] for f in sf]
    for paso in (0,1):
        for i in range(8):
            for c in (0,1):
                if n>=BP: break
                if paso==0:
                    if 2<=b[c][i]<16: b[c][i]+=1; n+=1
                    elif sf[c][i]==corte+1 and BP>n+1: b[c][i]=2; n+=2
                elif b[c][i]<16: b[c][i]+=1; n+=1
    return b
def cuadro(muestras):
    """muestras: función n -> valor de 16 bits; se codifica desde n=0 con el pasado ya sonando"""
    S=[[sum(H[k]*muestras(b*8+7-k)*math.cos((i+.5)*(k-4)*math.pi/8) for k in range(80)) for i in range(8)] for b in range(16)]
    sf=[]
    for i in range(8):
        m=max(abs(S[b][i]) for b in range(16)); f=0
        while 2**(f+1)<=m: f+=1
        sf.append(f)
    sf=[sf,sf]; bits=reparto(sf); w=[]
    pon=lambda v,n:w.extend((v>>(n-1-j))&1 for j in range(n))
    cab=[0x7f,BP]; pon(0,8)
    for f in sf:
        for v in f: pon(v,4)
    crc=0x0f
    for bit in [(x>>(7-j))&1 for x in cab for j in range(8)]+w:
        crc=((crc<<1)^(0x1d if (crc>>7)^bit else 0))&0xff
    for b in range(16):
        for c in (0,1):
            for i in range(8):
                if bits[c][i]:
                    n=2**bits[c][i]-1; pon(max(0,min(n,int((S[b][i]/2**(sf[c][i]+1)+1)*n/2))),bits[c][i])
    w+=[0]*(-len(w)%8)
    return bytes([0x9c]+cab+[crc]+[int(''.join(map(str,w[j:j+8])),2) for j in range(0,len(w),8)])
def tono(f,vol=.6): return cuadro(lambda n:vol*32767*math.sin(2*math.pi*f*n/32000))
if __name__=='__main__':
    for f in (750,1000,1500):
        q=tono(f); assert len(q)==109,len(q); print(f,base64.b64encode(q).decode())
