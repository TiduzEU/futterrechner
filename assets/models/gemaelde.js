/* 3D-Modell „Andere“, nach einem eigenen Gemälde des Nutzers.
   Der Hund besteht aus weich verschmolzenen Grundkörpern. Das Netz entsteht erst beim Anzeigen im Browser.
   Maße in Bildpunkten des Gemäldefotos (Kopf links), P() rechnet um: x vorn, y oben, z Seite. */
if(typeof HUND3D==='undefined')window.HUND3D={};
HUND3D.andere={cm:60,len:0,gemalt:1,bauen(){
const U=1025,P=(X,Y,z=0)=>[-(X-650)/U,(1960-Y)/U,z],R=(a,b,c)=>[a/U,b/U,c],M=Math;
let x=0,y=0,z=0; // aktueller Punkt
// Ellipsoid, wahlweise in der Seitenansicht gedreht
const ell=(c,r,grad=0)=>{const a=grad*M.PI/180,C=M.cos(a),S=M.sin(a);return()=>{const X=x-c[0],Y=y-c[1],u=(X*C+Y*S)/r[0],v=(Y*C-X*S)/r[1],w=(z-c[2])/r[2],k=M.sqrt(u*u+v*v+w*w),g=M.sqrt(u*u/r[0]/r[0]+v*v/r[1]/r[1]+w*w/r[2]/r[2]);return k*(k-1)/M.max(g,1e-6)}};
// Kapsel mit zwei Radien
const kap=(a,b,ra,rb)=>{const d=b.map((q,i)=>q-a[i]),l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];return()=>{const X=x-a[0],Y=y-a[1],Z=z-a[2],t=M.max(0,M.min(1,(X*d[0]+Y*d[1]+Z*d[2])/l));return M.hypot(X-t*d[0],Y-t*d[1],Z-t*d[2])-(ra+(rb-ra)*t)}};
// Weiche Vereinigung
const weich=(a,b,k)=>{const h=M.max(0,M.min(1,.5+.5*(b-a)/k));return b*(1-h)+a*h-k*h*(1-h)};
const aus=(k,...f)=>()=>{let d=f[0]();for(let i=1;i<f.length;i++)d=weich(d,f[i](),k);return d};
const maehne=aus(.10,ell(P(505,1300),R(325,262,.262)),ell(P(560,1090),R(268,300,.215)),kap(P(560,900),P(480,560),.190,.150));
const krone=aus(.05,ell(P(365,510),R(172,152,.158),-12),ell(P(455,480),R(150,150,.150)));
const fang=aus(.02,kap(P(385,735),P(212,803),.072,.036),kap(P(400,765),P(232,822),.050,.024));
const gesicht=aus(.03,fang,ell(P(420,715),R(95,85,.098)),kap(P(440,790),P(430,960),.085,.11));
const kopf=aus(.022,aus(.07,maehne,krone),gesicht);
const ohr=aus(.05,kap(P(500,665,.150),P(525,950,.226),.046,.098),ell(P(530,1030,.242),R(146,134,.058),8));
const lende=aus(.05,kap(P(760,1385),P(985,1392),.100,.088),ell(P(1000,1400,.03),R(92,112,.092)));
const hinten=aus(.045,lende,kap(P(1005,1430,.070),P(1015,1610,.098),.074,.055),kap(P(1015,1610,.098),P(1165,1765,.105),.055,.050));
const vorn=kap(P(345,1480,.098),P(342,1760,.102),.052,.046);
const pomponH=ell(P(1205,1800,.106),R(108,92,.090),-20),pomponV=ell(P(338,1795,.103),R(82,108,.082));
const fussH=aus(.02,kap(P(1170,1890,.106),P(1160,1935,.106),.044,.040),ell(P(1140,1942,.106),R(62,24,.044)));
const fussV=aus(.02,kap(P(338,1890,.103),P(335,1930,.103),.042,.038),ell(P(312,1942,.103),R(62,24,.043)));
const stiel=kap(P(1000,1345),P(1062,1235),.036,.030);
// Spitzes Rutenblatt entlang einer Achse
const A=P(1050,1262),B=P(1330,850),L=M.hypot(B[0]-A[0],B[1]-A[1]),ex=(B[0]-A[0])/L,ey=(B[1]-A[1])/L;
const blatt=()=>{const X=x-A[0],Y=y-A[1],t=(X*ex+Y*ey)/L,T=M.max(0,M.min(1,t)),s=Y*ex-X*ey+.030*M.sin(M.PI*T),r=.142*M.pow(M.sin(M.PI*M.pow(T,.66)),.72)*(1-.25*T)+.004,q=M.hypot(s,z*1.55)-r,o=t<0?-t*L:t>1?(t-1)*L:0;return .72*(M.hypot(M.max(q,0),o)+(o?0:M.min(q,0)))};
const teile=[kopf,ohr,hinten,vorn,pomponH,pomponV,fussH,fussV,blatt,stiel],d=new Float64Array(10);
const feld=(X,Y,Z)=>{x=X;y=Y;z=M.sqrt(Z*Z+1e-5);for(let i=0;i<10;i++)d[i]=teile[i]();
  let f=weich(d[0],d[1],.012);f=weich(f,d[2],.012);f=weich(f,d[3],.012);f=weich(f,weich(d[2],d[9],.03),.004);for(const[i,k]of[[4,.012],[5,.012],[6,.010],[7,.010],[8,.010]])f=weich(f,d[i],k);
  return f+.0015*(M.sin(17*X+9*Y+1)+M.sin(15*Y-8*z+2)+M.sin(12*z+13*X+4))};
// Netz nach dem Verfahren „Surface Nets“: ein Punkt je Zelle, durch die die Oberfläche läuft
const n=.0175,lo=[-.72,-.05,0],N=[72,97,42],id=(i,j,k)=>(i*N[1]+j)*N[2]+k,F=new Float32Array(N[0]*N[1]*N[2]).fill(1),H=N[2]-1;
lo[2]=-n*H/2; // Raster spiegelgleich zur Mitte
for(let i=0;i<N[0];i++)for(let j=0;j<N[1];j++)for(let k=0;k<=H>>1;){const f=feld(lo[0]+i*n,lo[1]+j*n,lo[2]+k*n);let w=M.max(1,M.floor(M.abs(f)*.45/n));for(;w--&&k<=H>>1;k++)F[id(i,j,k)]=F[id(i,j,H-k)]=f}
const V=[],Zelle=[],T=[],nr=new Int32Array(F.length).fill(-1),EK=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))EK.push([a,a|b]);
for(let i=0;i<N[0]-1;i++)for(let j=0;j<N[1]-1;j++)for(let k=0;k<H;k++){const c=[];let m=0;for(let a=0;a<8;a++){c[a]=F[id(i+(a>>2),j+(a>>1&1),k+(a&1))];if(c[a]<0)m++}if(!m||m===8)continue;
  let p=[0,0,0],q=0;for(const[a,b]of EK)if(c[a]<0!==c[b]<0){const t=c[a]/(c[a]-c[b]),e=(a,b,s)=>(a>>s&1)+((b>>s&1)-(a>>s&1))*t;p[0]+=e(a,b,2);p[1]+=e(a,b,1);p[2]+=e(a,b,0);q++}
  nr[id(i,j,k)]=V.length;Zelle.push([i,j,k]);V.push([lo[0]+(i+p[0]/q)*n,lo[1]+(j+p[1]/q)*n,lo[2]+(k+p[2]/q)*n])}
const eck=(a,b,c,e,um)=>um?T.push(a,c,b,b,c,e):T.push(a,b,c,b,e,c);
for(let i=1;i<N[0]-1;i++)for(let j=1;j<N[1]-1;j++)for(let k=1;k<H;k++){const f=F[id(i,j,k)]<0,g=(a,b,c)=>nr[id(i-a,j-b,k-c)];
  if(f!==F[id(i+1,j,k)]<0)eck(g(0,1,1),g(0,0,1),g(0,1,0),g(0,0,0),!f);if(f!==F[id(i,j+1,k)]<0)eck(g(1,0,1),g(1,0,0),g(0,0,1),g(0,0,0),!f);if(f!==F[id(i,j,k+1)]<0)eck(g(1,1,0),g(0,1,0),g(1,0,0),g(0,0,0),!f)}
const grad=p=>{const e=.004,g=[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return feld(...a)-feld(...b)}),l=M.hypot(...g)||1;return g.map(q=>q/l)};
// Dunkle Malkonturen dort, wo zwei Teile aneinanderstoßen
const KON=[[1,0,1],[2,0,.9],[3,0,.7],[5,3,.75],[4,2,.75],[7,5,.6],[6,4,.6],[8,9,.5]],pkt=[];V.forEach((p,nummer)=>{
  // Zweite Körperhälfte spiegeln statt neu rechnen
  const[ci,cj,ck]=Zelle[nummer],sp=ck>H-1-ck?pkt[nr[id(ci,cj,H-1-ck)]]:null;if(sp)return pkt.push({...sp,p:[sp.p[0],sp.p[1],-sp.p[2]],g:[sp.g[0],sp.g[1],-sp.g[2]]});
  let g=grad(p);const f=feld(...p);p=p.map((q,i)=>q-g[i]*f*.8);g=grad(p);feld(...p);
  let kon=0;for(const[a,b,s]of KON)kon=M.max(kon,s*M.exp(-(((M.abs(d[a])+M.abs(d[b]))/.022)**2)));let ao=0;for(const[r,w]of[[.02,1.2],[.045,1.2],[.09,.9],[.18,.5]])ao+=w*M.max(0,M.min(1,feld(...p.map((q,i)=>q+g[i]*r))/r));pkt.push({p,g,ao:ao/3.8*(1-.72*kon),m:0})});
// Augen und Nase
const kugel=(c,r,m,w)=>{const s=pkt.length,k=9,C=M.cos(w),S=M.sin(w);for(let i=0;i<k;i++)for(let j=0;j<18;j++){const u=M.PI*i/8,v=M.PI*j/9,e=[M.sin(u)*M.cos(v),M.cos(u),M.sin(u)*M.sin(v)],q=e.map((a,b)=>a*r[b]),g=e.map((a,b)=>a/r[b]),l=M.hypot(...g),dr=a=>[a[0]*C-a[1]*S,a[0]*S+a[1]*C,a[2]];pkt.push({p:dr(q).map((a,b)=>a+c[b]),g:dr(g).map(a=>a/l),ao:1,m});if(i<k-1){const a=s+i*18+j,b=s+i*18+(j+1)%18;T.push(a,b,a+18,b,b+18,a+18)}}};
for(const s of[1,-1]){const o=P(376,690),r=[.0995,0,.995*s];let t=.25;for(let i=0;i<80;i++)t-=feld(o[0]+r[0]*t,o[1],r[2]*t)*.6;kugel(o.map((q,i)=>q+r[i]*(t-.004)),[.036,.0145,.013],80,-.42)}
kugel(P(197,803),[.030,.030,.030],120,0);
const u=[0,1,2].map(i=>M.min(...pkt.map(q=>q.p[i]))),s=M.max(...[0,1,2].map(i=>M.max(...pkt.map(q=>q.p[i]))-u[i])),v=new Uint16Array(pkt.length*3),a=new Int8Array(pkt.length*5);
pkt.forEach((q,i)=>{for(let c=0;c<3;c++){v[i*3+c]=M.round((q.p[c]-u[c])/s*65535);a[i*5+c]=M.round(q.g[c]*127)}a[i*5+3]=M.round(M.max(0,M.min(1,q.ao))*127);a[i*5+4]=q.m});
return{lo:u,s,n:pkt.length,t:T.length,v,a,i:new Uint16Array(T)}}};
