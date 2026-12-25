/* Zeigt ein Pudelmodell mit Fell-Schichten in WebGL. Ohne WebGL bleibt die Fläche leer. */
const Hund3D=(()=>{
const VS=`attribute vec3 p;attribute vec3 n;attribute vec2 a;uniform mat4 M;uniform vec3 lo;uniform float s,t,len;varying vec3 B,N,W;varying vec2 A;
void main(){B=lo+p*s;N=normalize(n);A=vec2(a.x,a.y*127./60.);float c=clamp(A.y,0.,1.)*step(A.y,1.1);vec3 d=normalize(N+vec3(0.,-.30,0.)*t);W=B+d*t*len*c;gl_Position=M*vec4(W,1.);}`;
const FS=`precision highp float;varying vec3 B,N,W;varying vec2 A;uniform vec3 eye,C,D,hd,NC,EC;uniform vec2 kk;uniform float t,lack,mode;
float H(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
float V(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Anteil der zweiten Farbe. 1 = Loh-Abzeichen, 2 = gescheckt, 3 = gestromt
float mask(){vec3 q=vec3((B.xy-hd.xy)/hd.z,abs(B.z)/hd.z);float e=(V(B*26.)-.5)*.05;
 if(mode<.5)return 0.;
 if(mode<1.5){vec3 b=vec3(q.x,q.y,q.z);float m=lack>.5?smoothstep(.075,.095,q.x+e*.3)*smoothstep(.02,-.005,q.y-.42*q.x)*smoothstep(-.12,-.09,q.y):smoothstep(.085,.115,q.x+e*.3)*smoothstep(.0,-.022,q.y+.16*(q.x-.1)+e*.2);
  vec3 br=lack>.5?vec3(.066,.052,.030):vec3(.098,.052,.040);m=max(m,smoothstep(.024,.017,length(q-br)));
  float leg=lack>.5?.20:.30;m=max(m,smoothstep(leg+.02,leg-.02,B.y+e));
  if(lack<.5){m=max(m,smoothstep(.075,.055,length((vec3(B.x,B.y,abs(B.z))-vec3(.50,.70,.075))*vec3(.5,1.,1.))+e));m=max(m,smoothstep(.10,.07,length((B-vec3(-.55,.86,0.))*vec3(.6,1.,1.))+e));}
  return m;}
 if(mode<2.5){float m=smoothstep(.50,.53,V(B*5.2+vec3(3.1,1.7,8.2))+.35*(V(B*13.)-.5)+e);m*=smoothstep(.42,.50,B.y+e);
  float hm=smoothstep(-.30,-.26,q.y+e)*smoothstep(-.42,-.36,q.x);float bl=smoothstep(.055,.040,q.z+e*.3)*smoothstep(.02,.06,q.x)+smoothstep(.10,.13,q.x+e*.3);
  return hm>.5?1.-clamp(bl,0.,1.):m;}
 return smoothstep(.40,.95,.5+.5*sin(B.x*105.+B.y*30.+6.*V(B*8.)+5.*V(B*30.)))*(.45+.5*V(B*14.+4.));}
void main(){vec3 E=normalize(eye-W),n=normalize(N);float mk=A.y>1.15?0.:mask(),k=mix(kk.x,kk.y,mk);vec3 X=mix(C,D,mk);float ao=mix(mix(.30,.52,k),1.,A.x*A.x);
vec3 K=normalize(vec3(.45,.95,.75)),R=normalize(vec3(-.7,.35,-.6)),F=normalize(vec3(.8,.15,-.7));
if(A.y>1.15){if(t>0.)discard;float sp=pow(max(dot(n,normalize(K+E)),0.),90.);bool nose=A.y>1.7;vec3 c=nose?NC:EC;
 gl_FragColor=vec4(pow(c*(.6+.6*max(dot(n,K),0.))+sp*(nose?.16:.95),vec3(.4545)),1.);return;}
if(lack>.5){if(A.y>.6){gl_FragColor=vec4(vec3(.07),1.);return;}vec3 r=reflect(-E,n);float d=max(dot(n,K),0.),f=pow(1.-max(dot(n,E),0.),4.);
 float win=smoothstep(.945,.965,dot(r,normalize(vec3(.55,.75,.6))))*.75+smoothstep(.975,.985,dot(r,normalize(vec3(-.5,.6,.65))))*.5+pow(max(dot(r,normalize(vec3(.55,.75,.6))),0.),12.)*.05,sky=smoothstep(-.1,.9,r.y)*.016+smoothstep(.1,-.6,r.y)*.010;
 gl_FragColor=vec4(pow((X*mix(vec3(.215),vec3(.9),k)+X*mix(.5,1.5,min(1.,k*3.))*d+vec3(1.,.96,.9)*(win*mix(1.,.6,k)+sky+.16*f))*mix(.35,1.,ao),vec3(.4545)),1.);return;}
float c=smoothstep(.35,.65,A.y);
if(t>0.){if(c<.5)discard;vec3 q=B+.0035*vec3(sin(B.y*95.+t*2.6),cos(B.z*90.+t*2.2),sin(B.x*98.+t*2.4));vec3 g=q*150.;float h=H(floor(g));if(h<t*.93+.04)discard;vec3 r=fract(g)-.5;if(dot(r,r)>.62-.44*t)discard;}
float w=V(B*34.),w2=V(B*85.);
vec3 m=normalize(n+c*(vec3(V(B*38.+7.),V(B*38.+17.),V(B*38.+27.))-.5)*.95+(1.-c)*(vec3(V(B*190.),V(B*190.+9.),V(B*190.+19.))-.5)*.16);
float d=max(dot(m,K),0.),hem=.5+.5*m.y,rim=pow(1.-max(dot(n,E),0.),3.);
float root=pow(mix(.30,1.,t)*mix(.62,1.12,w)*mix(.8,1.1,w2),1.-.62*k);
vec3 base=mix(X,X*mix(1.32,1.05,k)*mix(1.,root*mix(1.35,1.12,k),step(.001,t)),c);
vec3 L=base*(.35+.35*k+(1.7-.45*k)*d+.55*hem+.8*max(dot(m,R),0.)+.5*max(dot(m,F),0.));
float sh=pow(max(dot(m,normalize(K+E)),0.),c>.5?9.:26.);
L+=mix(vec3(.52,.56,.66),vec3(.6,.57,.5),min(1.,k*4.))*mix(1.,.45,k)*(sh*(c>.5?.072*root:.085)+rim*(c>.5?.050*root:.045));
gl_FragColor=vec4(pow(L*ao,vec3(.4545)),1.);}`;
// Filzkugeln
const BV=`attribute vec3 p;attribute vec3 c;attribute vec4 o;attribute vec3 f;uniform mat4 M;varying vec3 N,W,F,O;varying float S;void main(){N=p;F=f;O=o.xyz;S=c.x*91.+c.y*57.;W=c+p*o.w;gl_Position=M*vec4(W,1.);}`;
const BF=`precision highp float;varying vec3 N,W,F,O;varying float S;uniform vec3 eye;
float H(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}float V(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 n=normalize(N),E=normalize(eye-W),q=n*9.+S;n=normalize(n+(vec3(V(q),V(q+9.),V(q+19.))-.5)*.35);float g=.5*V(n*26.+S)+.5*V(n*60.+S);
float d=max(dot(n,normalize(vec3(.45,.95,.75))),0.),h=.5+.5*n.y,rim=pow(1.-max(dot(normalize(N),E),0.),2.),ao=smoothstep(-.35,.75,dot(normalize(N),normalize(O)));
vec3 L=F*F*(.20+.85*d+.35*h)*(.78+.34*g)+mix(F*F,vec3(1.),.35)*rim*.16;gl_FragColor=vec4(pow(L*mix(.22,1.,ao),vec3(.4545)),1.);}`;
const PAL=['e0285f','f08fa8','d42233','f2a033','f0d640','f2ea9a','bcc75e','2f8a55','7fd0b4','62bfe0','27478f','7f63b5','9b9bb8','26262b','f7f3f0'].map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)));
const SV=`attribute vec2 p;uniform mat4 M;varying vec2 q;void main(){q=p;gl_Position=M*vec4(p.x*.78+.0,.0,p.y*.36,1.);}`,SF=`precision mediump float;varying vec2 q;void main(){float d=max(0.,1.-dot(q,q));gl_FragColor=vec4(.16,.08,.0,.42*d*d);}`;
// Fellfarben: Hauptfarbe, optional zweite Farbe und Muster. leber = brauner Nasenspiegel und hellere Augen
const FARBEN={schwarz:{c:'k'},weiss:{c:'f7f3ea'},creme:{c:'ecd7ae'},apricot:{c:'dc9a5e'},rot:{c:'96502c'},braun:{c:'573220',leber:1},cafe:{c:'a88866',leber:1},silber:{c:'b9babf'},grau:{c:'65676c'},
  schwarzloh:{c:'k',d:'b87538',m:1},braunloh:{c:'573220',d:'c08a55',m:1,leber:1},schwarzweiss:{c:'f7f3ea',d:'k',m:2},braunweiss:{c:'f7f3ea',d:'573220',m:2,leber:1},gestromt:{c:'a8703c',d:'2c1c14',m:3}};
const KOPF={koenigspudel:[.565,1.355,1],kleinpudel:[.545,1.315,1.13],andere:[-.03,1.285,1]}; // Kopfmitte und Kopfgröße für die Abzeichen
const lin=h=>h==='k'?[[.0125,.0125,.015],0]:(()=>{const c=[0,2,4].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2)),l=.3*c[0]+.6*c[1]+.1*c[2];return[c.map(x=>x/2.35),Math.min(1,l*1.25)]})();
const dec=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=a[k*4+r]*b[c*4+k];o[c*4+r]=v}return o};
function view(cv){
  const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);return p};
  let P,Q,B,quad,cur=null,fa=FARBEN.schwarz,gr=1;const bufs={};
  const init=()=>{P=prog(VS,FS);Q=prog(SV,SF);B=prog(BV,BF);quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);for(const k in bufs)delete bufs[k]};init();
  const load=k=>{if(bufs[k])return bufs[k];const d=HUND3D[k],b=(t,a)=>{const x=gl.createBuffer();gl.bindBuffer(t,x);gl.bufferData(t,a,gl.STATIC_DRAW);return x};
    // Attribute mit Füllbytes, weil WebGL auf 4 Byte ausgerichtete Daten bevorzugt
    const v=dec(d.v,Uint16Array),a=dec(d.a,Int8Array),V=new Uint16Array(d.n*4),A=new Int8Array(d.n*8);for(let i=0;i<d.n;i++){V.set(v.subarray(i*3,i*3+3),i*4);A.set(a.subarray(i*5,i*5+3),i*8);A[i*8+4]=a[i*5+3];A[i*8+5]=a[i*5+4]}
    let k3=null;if(d.b)k3=balls(d,b);
    return bufs[k]={d,k3,v:b(gl.ARRAY_BUFFER,V),a:b(gl.ARRAY_BUFFER,A),i:b(gl.ELEMENT_ARRAY_BUFFER,dec(d.i,Uint16Array))}};
  // Eine Kugel mit 42 Punkten, je Eintrag vervielfacht. Aufgeteilt, weil WebGL hier höchstens 65536 Punkte je Zeichenaufruf adressiert
  const balls=(d,b)=>{const g=(1+Math.sqrt(5))/2,V=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)}),mid={},T=[];
    const mm=(a,c)=>mid[a<c?a+'_'+c:c+'_'+a]??=(()=>{const v=V[a].map((x,i)=>x+V[c][i]),l=Math.hypot(...v);return V.push(v.map(x=>x/l))-1})();
    for(const[a,c,e]of[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]){const x=mm(a,c),y=mm(c,e),z=mm(e,a);T.push(a,x,z,c,y,x,e,z,y,x,y,z)}
    const raw=dec(d.b,Uint8Array),dv=new DataView(raw.buffer),nv=V.length,per=Math.floor(65000/nv),out=[];
    for(let s=0;s<d.k;s+=per){const m=Math.min(per,d.k-s),F=new Float32Array(m*nv*13),I=new Uint16Array(m*T.length);let o=0;for(let j=0;j<m;j++){const q=(s+j)*20,c=[0,4,8].map(x=>dv.getFloat32(q+x,true)),r=dv.getFloat32(q+12,true),n=[16,17,18].map(x=>dv.getInt8(q+x)/127),f=PAL[dv.getUint8(q+19)].map(x=>x/255);for(const v of V){F.set([...v,...c,...n,r,...f],o);o+=13}for(let t=0;t<T.length;t++)I[j*T.length+t]=T[t]+j*nv}
      out.push({v:b(gl.ARRAY_BUFFER,F),i:b(gl.ELEMENT_ARRAY_BUFFER,I),n:I.length})}return out};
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
    gl.useProgram(P);const u=x=>gl.getUniformLocation(P,x),at=x=>gl.getAttribLocation(P,x);gl.uniformMatrix4fv(u('M'),false,MV);gl.uniform3fv(u('lo'),m.d.lo);gl.uniform1f(u('s'),m.d.s);gl.uniform3fv(u('eye'),e);gl.uniform1f(u('len'),m.d.len);
    {const[a,ka]=lin(fa.c),[b,kb]=lin(fa.d||fa.c);gl.uniform3fv(u('C'),a);gl.uniform3fv(u('D'),b);gl.uniform2f(u('kk'),ka,kb);gl.uniform1f(u('mode'),fa.m||0);gl.uniform3fv(u('hd'),KOPF[cur]||KOPF.andere);gl.uniform3fv(u('NC'),fa.leber?[.075,.032,.020]:[.012,.012,.012]);gl.uniform3fv(u('EC'),fa.leber?[.075,.030,.008]:[.022,.009,.004])}
    gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.enableVertexAttribArray(at('p'));gl.vertexAttribPointer(at('p'),3,gl.UNSIGNED_SHORT,true,8,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.a);gl.enableVertexAttribArray(at('n'));gl.vertexAttribPointer(at('n'),3,gl.BYTE,true,8,0);gl.enableVertexAttribArray(at('a'));gl.vertexAttribPointer(at('a'),2,gl.BYTE,true,8,4);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);
    gl.uniform1f(u('lack'),m.k3?1:0);const S=m.k3?0:16;for(let i=0;i<=S;i++){gl.uniform1f(u('t'),S?i/S:0);gl.drawElements(gl.TRIANGLES,m.d.t,gl.UNSIGNED_SHORT,0)}
    if(m.k3){gl.useProgram(B);for(let i=0;i<8;i++)gl.disableVertexAttribArray(i);gl.uniformMatrix4fv(gl.getUniformLocation(B,'M'),false,MV);gl.uniform3fv(gl.getUniformLocation(B,'eye'),e);for(const x of m.k3){gl.bindBuffer(gl.ARRAY_BUFFER,x.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,x.i);for(const[n,z,o]of[['p',3,0],['c',3,3],['o',4,6],['f',3,10]]){const l=gl.getAttribLocation(B,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,52,o*4)}gl.drawElements(gl.TRIANGLES,x.n,gl.UNSIGNED_SHORT,0)}}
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
