/* Zeigt ein Pudelmodell mit Fell-Schichten in WebGL. Ohne WebGL bleibt die Fläche leer. */
const Hund3D=(()=>{
const VS=`attribute vec3 p;attribute vec3 n;attribute vec3 a;uniform mat4 M;uniform vec3 lo,band;uniform float s,t,len,lang;varying vec3 B,N,W;varying vec2 A;varying float Hl;
void main(){B=lo+p*s;N=normalize(n);A=vec2(a.x,a.y*127./60.);float c=clamp(A.y,0.,1.)*step(A.y,1.1);Hl=a.z*lang;vec3 d=normalize(N+vec3(0.,-.30,0.)*t);if(Hl>0.)d=mix(d,normalize(N*.55+(normalize(B-band)+vec3(0.,-.35,0.))*t*1.5),Hl);W=B+d*t*len*c*(1.+.15*Hl);gl_Position=M*vec4(W,1.);}`;
const FS=`precision highp float;varying vec3 B,N,W;varying vec2 A;varying float Hl;uniform vec3 eye,C,D,hd,NC,EC,band;uniform vec2 kk;uniform float t,lack,mode,lang,locke;
float H(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
float V(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Anteil der zweiten Farbe. 1 = Loh-Abzeichen, 2 = gescheckt, 3 = gestromt, 4 = gemalter Verlauf
float mask(){vec3 q=vec3((B.xy-hd.xy)/hd.z,abs(B.z)/hd.z);float e=(V(B*26.)-.5)*.05;
 if(mode<.5)return 0.;
 if(mode<1.5){vec3 b=vec3(q.x,q.y,q.z);float m=lack>.5?smoothstep(.060,.085,q.x+e*.3)*smoothstep(.012,-.012,q.y+.45*(q.x-.03))*smoothstep(-.20,-.17,q.y):smoothstep(.085,.115,q.x+e*.3)*smoothstep(.0,-.022,q.y+.16*(q.x-.1)+e*.2);
  vec3 br=lack>.5?vec3(.055,.060,.095):vec3(.098,.052,.040);m=max(m,smoothstep(.024,.017,length(q-br)));
  float leg=.30;m=max(m,smoothstep(leg+.02,leg-.02,B.y+e));
  if(lack<.5){m=max(m,smoothstep(.075,.055,length((vec3(B.x,B.y,abs(B.z))-vec3(.50,.70,.075))*vec3(.5,1.,1.))+e));m=max(m,smoothstep(.10,.07,length((B-vec3(-.55,.86,0.))*vec3(.6,1.,1.))+e));}
  return m;}
 if(mode<2.5){float m=smoothstep(.50,.53,V(B*5.2+vec3(3.1,1.7,8.2))+.35*(V(B*13.)-.5)+e);m*=smoothstep(.42,.50,B.y+e);
  float hm=smoothstep(-.30,-.26,q.y+e)*smoothstep(-.42,-.36,q.x);float bl=smoothstep(.055,.040,q.z+e*.3)*smoothstep(.02,.06,q.x)+smoothstep(.10,.13,q.x+e*.3);
  return hm>.5?1.-clamp(bl,0.,1.):m;}
 if(mode>3.5)return clamp(smoothstep(.30,-.42,B.x+(V(B*6.)-.5)*.45-.22*smoothstep(1.15,1.5,B.y))*.85+(V(B*vec3(5.,3.,5.)+9.)-.5)*.5,0.,1.);
 return smoothstep(.40,.95,.5+.5*sin(B.x*105.+B.y*30.+6.*V(B*8.)+5.*V(B*30.)))*(.45+.5*V(B*14.+4.));}
void main(){vec3 E=normalize(eye-W),n=normalize(N);float mk=A.y>1.15?0.:mask(),k=mix(kk.x,kk.y,mk);vec3 X=mix(C,D,mk);float ao=mix(mix(.30,.52,k),1.,A.x*A.x);
vec3 K=normalize(vec3(.45,.95,.75)),R=normalize(vec3(-.7,.35,-.6)),F=normalize(vec3(.8,.15,-.7));
if(A.y>1.15){if(t>0.)discard;float sp=pow(max(dot(n,normalize(K+E)),0.),90.);bool nose=A.y>1.7;vec3 c=nose?NC:EC;
 gl_FragColor=vec4(pow(c*(.6+.6*max(dot(n,K),0.))+sp*(nose?.16:.95),vec3(.4545)),1.);return;}
if(lack>.5){float s1=V(vec3((B.x+B.y*.35)*34.,B.y*9.,B.z*30.)+V(B*6.)*3.),s2=V(B*vec3(120.,30.,110.)),s3=V(B*230.);
 vec3 m=normalize(n+(vec3(s1,V(B*31.+5.),s2)-.5)*.30);float d=max(dot(m,K),0.),h=.5+.5*m.y,e=1.-max(dot(n,E),0.),cr=smoothstep(.80,.42,A.x);
 vec3 L=X*(.50+.35*k+1.35*d+.45*h+.35*max(dot(m,F),0.))*(.80+.22*s1+.12*s2+.08*s3);
 L+=X*vec3(.30,.22,.05)*smoothstep(.55,.85,s1)*d;L+=vec3(.5,.52,.6)*.022*(1.-min(1.,k*4.))*(d+pow(e,3.));
 vec3 dk=mix(vec3(.30,.16,.20),vec3(.42,.36,.36),k);L=mix(L,L*dk,clamp(max(cr*.92,smoothstep(.52,.95,e)*.80),0.,1.));
 gl_FragColor=vec4(pow(L*mix(.62,1.,A.x),vec3(.4545)),1.);return;}
float c=smoothstep(.35,.65,A.y);
// Langhaar: Strähnen laufen vom Haarband nach außen
vec3 hv=B-band;float hr=length(hv);vec3 hu=hv/max(hr,.001);float lh=smoothstep(.35,.65,Hl);
if(t>0.&&lh>.5){if(c<.5)discard;vec3 g=vec3(hu*105.);g+=.6*(V(B*22.)-.5);float h=H(floor(g)+floor(hr*7.+H(floor(g))*5.)*17.);if(h<t*.90+.05)discard;}
else if(t>0.){if(c<.5)discard;vec3 q=B+.0035*vec3(sin(B.y*95.+t*2.6),cos(B.z*90.+t*2.2),sin(B.x*98.+t*2.4));vec3 g=q*150.;float h=H(floor(g));if(h<t*.93+.04)discard;vec3 r=fract(g)-.5;if(dot(r,r)>.62-.44*t)discard;}
float w=V(B*34.),w2=V(B*85.);
vec3 m=normalize(n+(c*(1.-lh))*(vec3(V(B*38.+7.),V(B*38.+17.),V(B*38.+27.))-.5)*.95+(1.-c)*(vec3(V(B*190.),V(B*190.+9.),V(B*190.+19.))-.5)*.16);
m=normalize(m+lh*(vec3(V(hu*75.),V(hu*75.+9.),V(hu*75.+19.))-.5)*1.1);
// Locken: gebogene helle und dunkle Strähnen
if(locke>.5){float cl=smoothstep(.62,.95,c);vec3 wp=B+.085*(vec3(V(B*15.),V(B*15.+5.),V(B*15.+11.))-.5)+.022*(vec3(V(B*45.+2.),V(B*45.+9.),V(B*45.+17.))-.5);
 float lo=(.5+.5*sin((wp.x+wp.y*.6+wp.z*.5)*150.+4.*V(B*30.)))*(.35+.65*V(B*60.+t));lo*=.45+.55*smoothstep(.3,.6,V(B*18.+31.));
 w=mix(w,.25+1.1*lo,.6*cl);w2=mix(w2,.3+lo,.4*cl);m=normalize(m+cl*(lo-.3)*vec3(.35,.7,.35));}
float d=max(dot(m,K),0.),hem=.5+.5*m.y,rim=pow(1.-max(dot(n,E),0.),3.);
float st=V(hu*70.+hr*3.)*.6+V(hu*150.+hr*5.)*.4;w=mix(w,st,lh);w2=mix(w2,V(hu*210.+hr*6.),lh);
if(lang>.5&&c<.5){float gr=smoothstep(.50,.56,B.x)*smoothstep(1.10,1.16,B.y);X+=gr*(1.-min(1.,k*4.))*vec3(.040,.039,.037)*(.25+.75*V(B*vec3(150.,330.,330.))*V(B*45.+3.));
 // Maullinie
 float mx=clamp((B.x-.50)/.15,0.,1.),my=1.262-.012*sin(mx*3.1416)+.010*(1.-mx)*(1.-mx);X*=1.-.8*smoothstep(.0050,.0015,abs(B.y-my))*smoothstep(.495,.52,B.x);}
float root=pow(mix(.30,1.,t)*mix(.62,1.12,w)*mix(.8,1.1,w2),1.-.62*k);
vec3 base=mix(X,X*mix(1.32,1.05,k)*mix(1.,root*mix(1.35,1.12,k),step(.001,t)),c);
vec3 L=base*(.35+.35*k+(1.7-.45*k)*d+.55*hem+.8*max(dot(m,R),0.)+.5*max(dot(m,F),0.));
float sh=pow(max(dot(m,normalize(K+E)),0.),c>.5?9.:26.);
L+=mix(vec3(.52,.56,.66),vec3(.6,.57,.5),min(1.,k*4.))*mix(1.,.45,k)*(sh*(c>.5?.072*root*(1.+1.3*lh*st*st):.085)+rim*(c>.5?.050*root:.045));
gl_FragColor=vec4(pow(L*ao,vec3(.4545)),1.);}`;
const SV=`attribute vec2 p;uniform mat4 M;varying vec2 q;void main(){q=p;gl_Position=M*vec4(p.x*.78+.0,.0,p.y*.36,1.);}`,SF=`precision mediump float;varying vec2 q;void main(){float d=max(0.,1.-dot(q,q));gl_FragColor=vec4(.16,.08,.0,.42*d*d);}`;
// Fellfarben: Hauptfarbe, optional zweite Farbe und Muster. leber = brauner Nasenspiegel und hellere Augen
const FARBEN={gemalt:{c:'ea5f2a',d:'ae2f39',m:4},schwarz:{c:'k'},weiss:{c:'f7f3ea'},creme:{c:'ecd7ae'},apricot:{c:'dc9a5e'},rot:{c:'96502c'},braun:{c:'573220',leber:1},cafe:{c:'a88866',leber:1},silber:{c:'b9babf'},grau:{c:'65676c'},
  schwarzloh:{c:'k',d:'b87538',m:1},braunloh:{c:'573220',d:'c08a55',m:1,leber:1},schwarzweiss:{c:'f7f3ea',d:'k',m:2},braunweiss:{c:'f7f3ea',d:'573220',m:2,leber:1},gestromt:{c:'a8703c',d:'2c1c14',m:3}};
const KOPF={koenigspudel:[.565,1.355,1],leni:[.50,1.345,1],cashel:[.35,1.22,1],kleinpudel:[.545,1.315,1.13],andere:[.235,1.20,1]}; // Kopfmitte und Kopfgröße für die Abzeichen
const lin=h=>h==='k'?[[.0125,.0125,.015],0]:(()=>{const c=[0,2,4].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2)),l=.3*c[0]+.6*c[1]+.1*c[2];return[c.map(x=>x/2.35),Math.min(1,l*1.25)]})();
const dec=(b,T)=>{if(typeof b!=="string")return b;const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=a[k*4+r]*b[c*4+k];o[c*4+r]=v}return o};
function view(cv){
  const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);return p};
  let P,Q,quad,cur=null,fa=FARBEN.schwarz,gr=1;const bufs={};
  const init=()=>{P=prog(VS,FS);Q=prog(SV,SF);quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);for(const k in bufs)delete bufs[k]};init();
  const load=k=>{if(bufs[k])return bufs[k];const d=HUND3D[k],b=(t,a)=>{const x=gl.createBuffer();gl.bindBuffer(t,x);gl.bufferData(t,a,gl.STATIC_DRAW);return x};
    if(d.bauen&&!d.v)Object.assign(d,d.bauen()); // Netz erst beim ersten Anzeigen berechnen
    // Attribute mit Füllbytes, weil WebGL auf 4 Byte ausgerichtete Daten bevorzugt
    const v=dec(d.v,Uint16Array),a=dec(d.a,Int8Array),V=new Uint16Array(d.n*4),A=new Int8Array(d.n*8);const h=d.h&&dec(d.h,Int8Array);for(let i=0;i<d.n;i++){if(h)A[i*8+6]=h[i];V.set(v.subarray(i*3,i*3+3),i*4);A.set(a.subarray(i*5,i*5+3),i*8);A[i*8+4]=a[i*5+3];A[i*8+5]=a[i*5+4]}
    return bufs[k]={d,v:b(gl.ARRAY_BUFFER,V),a:b(gl.ARRAY_BUFFER,A),i:b(gl.ELEMENT_ARRAY_BUFFER,dec(d.i,Uint16Array))}};
  let yaw=-.6,pitch=.10,auto=!matchMedia('(prefers-reduced-motion:reduce)').matches,t0=0,seen=true,raf=0,phase=0;
  function draw(){
    const dpr=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h||!cur)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    const m=load(cur),ka=Math.pow(m.d.cm/60,.6),k=ka*gr,asp=w/h,f=1/Math.tan(.21),dist=4.55*Math.max(1,1.02/asp),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),T=[.06,.80*ka+.02*(1-ka),0]; // Blickpunkt bleibt beim erwachsenen Hund, Welpen stehen auf demselben Boden
    // Drehung um die Hochachse, dann Neigung, dann Abstand; k = Größenverhältnis der Rasse
    const R=[cy,sp*sy,-cp*sy*-1,0, 0,cp,sp,0, sy,-sp*cy,cp*cy,0, 0,0,0,1];R[2]=-cp*sy;
    const c=[T[0]*0,T[1],0],Vw=new Float32Array([R[0]*k,R[1]*k,R[2]*k,0,R[4]*k,R[5]*k,R[6]*k,0,R[8]*k,R[9]*k,R[10]*k,0,-(R[0]*c[0]+R[4]*c[1]),-(R[1]*c[0]+R[5]*c[1]),-(R[2]*c[0]+R[6]*c[1])-dist,1]);
    const n=.5,fr=20,Pr=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]),MV=mul(Pr,Vw);
    // Kameraposition in Modellkoordinaten
    const tr=[Vw[12],Vw[13],Vw[14]],e=[0,1,2].map(i=>-(R[i*4]*tr[0]+R[i*4+1]*tr[1]+R[i*4+2]*tr[2])/k);
    gl.useProgram(Q);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,quad);const qp=gl.getAttribLocation(Q,'p');for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(qp);gl.vertexAttribPointer(qp,2,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(gl.getUniformLocation(Q,'M'),false,MV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);gl.disable(gl.BLEND);
    gl.useProgram(P);const u=x=>gl.getUniformLocation(P,x),at=x=>gl.getAttribLocation(P,x);gl.uniformMatrix4fv(u('M'),false,MV);gl.uniform3fv(u('lo'),m.d.lo);gl.uniform1f(u('s'),m.d.s);gl.uniform3fv(u('eye'),e);gl.uniform1f(u('len'),m.d.len);gl.uniform1f(u('lang'),m.d.band?1:0);gl.uniform1f(u('locke'),m.d.locke?1:0);gl.uniform3fv(u('band'),m.d.band||[0,0,0]);
    {const[a,ka]=lin(fa.c),[b,kb]=lin(fa.d||fa.c);gl.uniform3fv(u('C'),a);gl.uniform3fv(u('D'),b);gl.uniform2f(u('kk'),ka,kb);gl.uniform1f(u('mode'),fa.m||0);gl.uniform3fv(u('hd'),KOPF[cur]||KOPF.andere);gl.uniform3fv(u('NC'),fa.leber?[.075,.032,.020]:[.012,.012,.012]);gl.uniform3fv(u('EC'),fa.leber?[.075,.030,.008]:[.022,.009,.004])}
    gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.enableVertexAttribArray(at('p'));gl.vertexAttribPointer(at('p'),3,gl.UNSIGNED_SHORT,true,8,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.a);gl.enableVertexAttribArray(at('n'));gl.vertexAttribPointer(at('n'),3,gl.BYTE,true,8,0);gl.enableVertexAttribArray(at('a'));gl.vertexAttribPointer(at('a'),3,gl.BYTE,true,8,4);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);
    gl.uniform1f(u('lack'),m.d.gemalt?1:0);const S=m.d.gemalt?0:16;for(let i=0;i<=S;i++){gl.uniform1f(u('t'),S?i/S:0);gl.drawElements(gl.TRIANGLES,m.d.t,gl.UNSIGNED_SHORT,0)}
  }
  const loop=t=>{raf=0;if(!seen||!cur||document.hidden)return;if(t-t0>32){const dt=Math.min(.1,(t-t0)/1000);t0=t;if(auto){phase+=dt;yaw=-.6+Math.sin(phase*.45)*.6}draw()}if(auto)raf=requestAnimationFrame(loop)};
  const kick=()=>{if(!raf&&!document.hidden){t0=0;raf=requestAnimationFrame(loop)}};
  let drag=null;cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];auto=false;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.011;pitch=Math.max(-.12,Math.min(.8,pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];kick()});
  for(const x of['pointerup','pointercancel'])cv.addEventListener(x,()=>drag=null);
  cv.addEventListener('keydown',e=>{const d={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(d){auto=false;yaw+=d;kick();e.preventDefault()}});
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{init();kick()});
  const io=new IntersectionObserver(x=>{seen=x[x.length-1].isIntersecting;if(seen)kick()});io.observe(cv);const ro=new ResizeObserver(()=>kick());ro.observe(cv);document.addEventListener('visibilitychange',kick);
  return{show(k,f,g=1){gr=Math.max(.2,Math.min(1,g||1));cur=HUND3D[k]?k:null;fa=FARBEN[f]||FARBEN.schwarz;kick()},pose(y,p){auto=false;yaw=y;pitch=p??pitch;draw()}};
}
return{view};
})();
