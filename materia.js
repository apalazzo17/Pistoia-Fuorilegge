// Superfici, ombre e luce piu' vere: tutto calcolato, nessuna immagine da scaricare.
const Materia=(()=>{
const N=`
uniform sampler2D rumore;
float nM(vec2 p){return texture2D(rumore,p/256.).r;}
float fM(vec2 p){return texture2D(rumore,p/64.).g;}
vec3 bM(vec3 p,vec3 n,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,n),q=cross(n,a);float d=dot(a,r);return normalize(abs(d)*n-sign(d)*(dFdx(h)*r+dFdy(h)*q));}
varying vec3 vWp;varying vec3 vOp;varying vec3 vNw;float gM=0.;vec3 gT=vec3(0.),gB=vec3(0.);vec2 gN=vec2(0.);
uniform sampler2D fInto,fBoz,fBozN,fPie,fPieN,fPra;
// assi della superficie: orizzontale lungo il muro e verticale, oppure pianta
vec2 assi(){vec3 n=normalize(vNw);if(abs(n.y)>.7){gT=vec3(1.,0.,0.);gB=vec3(0.,0.,-1.);return vec2(vWp.x,-vWp.z);}gT=normalize(vec3(n.z,0.,-n.x));gB=vec3(0.,1.,0.);return vec2(dot(vWp,gT),vWp.y);}
float hB=0.;
`;
// per tipo: [colore, ruvidita', rilievo, controluce]
const TIPI={
 asfalto:[`{vec2 p=vWp.xz;float a=fM(p*.11),b=fM(p*.9+31.);gM=smoothstep(.42,.66,fM(p*.23+9.));vec3 c=diffuseColor.rgb;c*=.7+.6*a;c*=.86+.28*b;c=mix(c,c*vec3(.72,.71,.7),smoothstep(.55,.68,fM(p*.33+71.))*.6);c=mix(c,c*.78,gM*.5);diffuseColor.rgb=c;}`,`roughnessFactor=clamp(mix(roughnessFactor*1.08,.42,gM*.75),.08,1.);`,0,0],
 pietra:[`{vec2 p=vWp.xz;float a=fM(p*.21),b=fM(p*1.3+3.);vec3 c=diffuseColor.rgb*(.62+.5*a+.26*b);c=mix(c,c*vec3(.66,.64,.58),smoothstep(.55,.75,fM(p*.6+40.))*.7);diffuseColor.rgb=c;}`,`roughnessFactor=clamp(roughnessFactor*(.7+.6*fM(vWp.xz*1.3)),.1,1.);`,0,0],
 interno:[`{vec3 q=abs(normalize(cross(dFdx(vWp),dFdy(vWp))));vec2 p=q.y>.7?vWp.xz:q.x>.7?vWp.zy:vWp.xy;diffuseColor.rgb*=.93+.12*fM(p*.5);hB=(nM(p*24.)+nM(p*55.)*.5)*.0016;}`,'',1,0],
 muro:[`{vec2 w=assi();float R=floor((1.-vMapUv.y)*12.),mk=texture2D(roughnessMap,vMapUv).r,K=smoothstep(.62,.92,mk),P=1.-smoothstep(.12,.36,mk);vec3 tx=texture2D(map,vMapUv).rgb,c=diffuseColor.rgb;
// colore di persiane e portoni scelto casa per casa
float rb=vColor.r/max(vColor.b,.01),gb=vColor.g/max(vColor.b,.01);vec3 ps=rb<1.22?vec3(.09,.15,.12):rb<1.45?vec3(.035,.105,.062):rb<1.62?(gb>1.33?vec3(.16,.075,.035):vec3(.05,.13,.075)):rb<2.?vec3(.028,.075,.05):vec3(.1,.045,.024);float om=clamp(.62+vWp.y*.16,.62,1.);
c=mix(tx*om,c,K);c=mix(c,tx*ps*1.5*om,P);if(R==11.){c=tx*vec3(.92,1.05,.8)*(.75+.5*fM(w*.4));K=0.;}
if(R==5.||R==7.){bool z=R==7.;vec2 q=w/(z?2.6:3.4);vec3 f=z?texture2D(fPie,q).rgb:texture2D(fBoz,q).rgb;gN=(z?texture2D(fPieN,q).rg:texture2D(fBozN,q).rg)*2.-1.;gN*=1.25;c=mix(vec3(dot(vColor,vec3(.33))),vColor,.7)*f*1.65;c*=.74+.46*fM(w*.13);}
else if(R!=6.){vec4 a=texture2D(fInto,w/4.3),b=texture2D(fInto,w.yx/9.7+.37);gN=((a.rg*2.-1.)*1.1+(b.rg*2.-1.)*.5)*K;float l=mix(1.,a.b*2.,.5)*mix(1.,b.b*2.,.32);c*=mix(1.,l,K);}
else{K=0.;}
// colature sotto i davanzali, umido al piede, scolorito dal sole
float s0=fM(vec2(w.x*2.6,w.y*.11)+77.),pi=smoothstep(2.1,.1,vWp.y-.1+(fM(w*.7+5.)-.5)*2.2);c=mix(c,c*vec3(.66,.61,.54),smoothstep(.54,.76,s0)*.3*K);c=mix(c,c*vec3(.46,.44,.4),pi*.5*K);c=mix(c,c*vec3(1.12,1.05,.92),smoothstep(.55,.75,fM(w*.17+63.))*.6*K);diffuseColor.rgb=c;}`,`roughnessFactor=clamp(roughnessFactor*(.86+.28*fM(vWp.xy*.8+vWp.z)),.04,1.);`,2,0],
 monumento:[`{vec2 w=assi();vec4 a=texture2D(fInto,w/3.1),b=texture2D(fInto,w.yx/7.9+.37);gN=(a.rg*2.-1.)*1.2+(b.rg*2.-1.)*.4;vec3 c=diffuseColor.rgb*mix(1.,a.b*2.,.6)*mix(1.,b.b*2.,.35);float s0=fM(vec2(w.x*2.2,w.y*.13)+77.);c=mix(c,c*vec3(.6,.57,.52),smoothstep(.5,.75,s0)*.38);c=mix(c,c*vec3(.5,.48,.44),smoothstep(1.8,.1,vWp.y+(fM(w)-.5)*2.)*.6);diffuseColor.rgb=c;}`,'',2,0],
 torre:[`{vec2 w=assi();vec2 q=w/3.;gN=(texture2D(fBozN,q).rg*2.-1.)*1.3;diffuseColor.rgb=vec3(.6,.54,.45)*texture2D(fBoz,q).rgb*1.6*(.72+.5*fM(w*.12))*mix(vec3(1.),vec3(.7,.66,.6),smoothstep(.5,.72,fM(vec2(w.x*2.,w.y*.12))));}`,'',2,0],
 tetto:[`{vec2 p=vWp.xz;float a=fM(p*.3),b=nM(floor(p*4.6)*1.7),z=length(vViewPosition);vec3 c=diffuseColor.rgb*(.72+.36*a+.26*b);c=mix(c,c*vec3(.55,.62,.42),smoothstep(.56,.78,fM(p*.7+21.))*.6);diffuseColor.rgb=c;}`,'',0,0],
 foglia:[`{float a=nM(vWp.xz*.6+vWp.y);diffuseColor.rgb*=mix(vec3(.72,.8,.6),vec3(1.2,1.14,.82),a);}`,'',0,1.15],
 erba:[`{float a=fM(vWp.xz*.16),b=fM(vWp.xz*.9+4.);diffuseColor.rgb*=mix(vec3(.82,.9,.7),vec3(1.22,1.1,.78),a)*(.82+.36*b);}`,'',0,.8],
 terra:[`{vec2 p=vWp.xz;float z=length(vViewPosition),n=1.-smoothstep(14.,55.,z),a=fM(p*.07),b=fM(p*.55+8.);vec3 c=diffuseColor.rgb;c*=.74+.3*a+.24*b;c=mix(c,c*vec3(1.16,1.02,.78),smoothstep(.5,.72,fM(p*.21+50.))*.55);c*=1.+(nM(p*9.)-.5)*.4*n+(nM(p*31.)-.5)*.4*n;vec4 e=texture2D(fPra,vec2(p.x,-p.y)/2.3),e2=texture2D(fPra,vec2(p.y,p.x)/7.1);c*=mix(1.,pow(e.b*2.,1.5),1.-smoothstep(25.,110.,z)*.6)*mix(1.,e2.b*2.,.6);gT=vec3(1.,0.,0.);gB=vec3(0.,0.,-1.);gN=(e.rg*2.-1.)*1.3;diffuseColor.rgb=c;}`,'',2,0],
 vernice:[`{float m=fM(vOp.zx*3.1+vOp.yy*2.3),f=fM(vOp.xz*11.+vOp.yy*9.);float y=vOp.y+(m-.5)*.75;gM=clamp(smoothstep(.72,.2,y)*.8+smoothstep(.95,.35,y)*.25+(f-.5)*.35*smoothstep(1.,.45,y),0.,.85)*sporco;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.1,.072)*(.7+.6*f),gM);}`,`roughnessFactor=mix(roughnessFactor,.88,gM);`,0,0]};
// rumore ripetibile: R = grana, G = macchie a tre ottave
const rumore=(()=>{const n=256,d=new Uint8Array(n*n*4),L=k=>{const a=new Float32Array(k*k).map(()=>Math.random());return(x,y)=>{x*=k/n;y*=k/n;let i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const A=(p,q)=>a[(q%k)*k+p%k];return(A(i,j)*(1-f)+A(i+1,j)*f)*(1-g)+(A(i,j+1)*(1-f)+A(i+1,j+1)*f)*g}},a=L(64),b=L(128),c=L(256);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;d[i]=Math.random()*255;d[i+1]=(a(x,y)*.55+b(x,y)*.28+c(x,y)*.17)*255;d[i+2]=0;d[i+3]=255}const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
const un={sporco:{value:.8},rumore:{value:rumore}};
const vuota=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);vuota.needsUpdate=true;
const foto={};for(const k of['fInto','fBoz','fBozN','fPie','fPieN','fPra'])foto[k]={value:vuota};const map={};
// materiali fotografati (Poly Haven, CC0), caricati prima di costruire la citta'
async function carica(){const L=new THREE.TextureLoader,T=(n,col)=>new Promise(r=>L.load('mat/'+n+'.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(col)t.colorSpace=THREE.SRGBColorSpace;r(t)},undefined,()=>{console.warn('manca',n);r(null)}));
 const q=await Promise.all([T('intonaco'),T('bozze',1),T('bozze_n'),T('pietre',1),T('pietre_n'),T('prato'),T('lastre',1),T('lastre_n'),T('coppi',1),T('coppi_n'),T('asfalto',1),T('asfalto_n'),T('cielo_g',1),T('cielo_t',1),T('facciate_a',1),T('facciate_n'),T('facciate_m'),T('facciate_e',1),T('vetrine',1)]);['fInto','fBoz','fBozN','fPie','fPieN','fPra'].forEach((k,i)=>{if(q[i])foto[k].value=q[i]});['lastre','lastreN','coppi','coppiN','asfalto','asfaltoN','cieloG','cieloT','facA','facN','facM','facE','vetrine'].forEach((k,i)=>map[k]=q[6+i]);for(const k of['facA','facN','facM','facE'])if(map[k])map[k].wrapT=THREE.ClampToEdgeWrapping;map.fac=map.facA&&map.facN&&map.facM&&map.facE;for(const k of['cieloG','cieloT'])if(map[k]){map[k].wrapT=THREE.ClampToEdgeWrapping;map[k].anisotropy=1}map.ok=q.every(Boolean)}
function vero(m,t){const T=TIPI[t],prima=m.onBeforeCompile,k0=m.customProgramCacheKey?m.customProgramCacheKey():'';m.onBeforeCompile=(s,r)=>{if(prima)prima.call(m,s,r);s.uniforms.sporco=un.sporco;s.uniforms.rumore=un.rumore;for(const k in foto)s.uniforms[k]=foto[k];
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vOp;varying vec3 vNw;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWp=(modelMatrix*q).xyz;vOp=position;vNw=mat3(modelMatrix)*normal;}');
 let f=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float sporco;'+N).replace('#include <color_fragment>','#include <color_fragment>\n'+T[0]).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+T[1]);
 if(T[2]==2)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 pn=normalize(normal+mat3(viewMatrix)*(gT*gN.x+gB*gN.y)*faceDirection);normal=pn;}');else if(T[2])f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=bM(-vViewPosition,normal,hB);');
 // controluce: la foglia sottile lascia passare il sole
 if(T[3])f=f.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction;float k=pow(clamp(dot(-normalize(vViewPosition),L),0.,1.),3.),sh=1.;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
#endif
reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.05,1.,.55)*(k*.62+.07)*(.25+.75*sh)*${T[3].toFixed(2)};}
#endif`);
 s.fragmentShader=f};m.customProgramCacheKey=()=>'v_'+t+k0;return m}
// ombre: nette vicino all'oggetto, sfumate quando chi le fa e' lontano
function ombre(tele){const C=THREE.ShaderChunk;const a='shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );';if(!C.shadowmap_pars_fragment.includes(a))return false;const nB=tele?5:9,nP=tele?9:14;
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace(a,`{float r0=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,sb=0.,nb=0.;for(int i=0;i<${nB};i++){float q=sqrt((float(i)+.5)/${nB}.)*OMR,g=float(i)*2.4;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(g),sin(g))*q));if(d<shadowCoord.z-.0004-q*OMB){sb+=d;nb+=1.;}}
if(nb>0.){float w=clamp((shadowCoord.z-sb/nb)*OMK,OMN,OMR);shadow=0.;for(int i=0;i<${nP};i++){float q=sqrt((float(i)+.5)/${nP}.)*w,g=r0+float(i)*2.4;shadow+=ombraL(shadowMap,shadowMapSize,shadowCoord.xy+vec2(cos(g),sin(g))*q,shadowCoord.z-q*OMB);}shadow/=${nP}.;}}`);
 const L=tele?104:150;const TESTA=`#define OMR ${(.55/L).toFixed(6)}\n#define OMN ${(.09/L).toFixed(6)}\n#define OMK ${(420*.02/L).toFixed(6)}\n#define OMB ${(L*2.6/419).toFixed(4)}\n`;C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace('float getShadow(',`float ombraL(sampler2D m,vec2 z,vec2 p,float c){vec2 t=p*z-.5,f=fract(t),b=(floor(t)+.5)/z,o=1./z;return mix(mix(texture2DCompare(m,b,c),texture2DCompare(m,b+vec2(o.x,0.),c),f.x),mix(texture2DCompare(m,b+vec2(0.,o.y),c),texture2DCompare(m,b+o,c),f.x),f.y);}
float getShadow(`);C.shadowmap_pars_fragment=TESTA+C.shadowmap_pars_fragment;return true}
// nuvola di particelle morbide: spruzzi, polvere, pulviscolo. Un solo disegno.
function polvere(max){const g=new THREE.BufferGeometry,p=new Float32Array(max*3).fill(-999),c=new Float32Array(max*4),z=new Float32Array(max);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('tinta',new THREE.BufferAttribute(c,4));g.setAttribute('misura',new THREE.BufferAttribute(z,1));
 const m=new THREE.ShaderMaterial({uniforms:{sc:{value:400}},vertexShader:'attribute vec4 tinta;attribute float misura;varying vec4 k;uniform float sc;void main(){k=tinta;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(misura*sc/max(.3,-q.z),0.,220.);k.a*=smoothstep(1.6,4.,-q.z);}',fragmentShader:'precision highp float;varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);gl_FragColor=vec4(k.rgb,k.a*a*a);}',transparent:true,depthWrite:false});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=5;const v=new Float32Array(max*3),t=new Float32Array(max),T0=new Float32Array(max),al=new Float32Array(max),gr=new Float32Array(max),gx=new Float32Array(max);let i=0;
 return{o,m,emetti(x,y,zz,vx,vy,vz,vita,dim,cresce,col,alfa,grav){const j=i;i=(i+1)%max;p[j*3]=x;p[j*3+1]=y;p[j*3+2]=zz;v[j*3]=vx;v[j*3+1]=vy;v[j*3+2]=vz;t[j]=T0[j]=vita;z[j]=dim;gr[j]=cresce;gx[j]=grav;al[j]=alfa;c[j*4]=col[0];c[j*4+1]=col[1];c[j*4+2]=col[2];c[j*4+3]=alfa},
 muovi(dt){for(let j=0;j<max;j++){if(t[j]<=0)continue;t[j]-=dt;if(t[j]<=0){p[j*3+1]=-999;c[j*4+3]=0;continue}const k=t[j]/T0[j],d=Math.exp(-1.6*dt);v[j*3]*=d;v[j*3+2]*=d;v[j*3+1]-=gx[j]*dt;p[j*3]+=v[j*3]*dt;p[j*3+1]=Math.max(.12,p[j*3+1]+v[j*3+1]*dt);p[j*3+2]+=v[j*3+2]*dt;z[j]+=gr[j]*dt;c[j*4+3]=al[j]*Math.min(1,k*1.6)*Math.min(1,(1-k)*9+.15)}for(const n of['position','tinta','misura'])g.attributes[n].needsUpdate=true}}}
// fascio dei fari nell'aria
const fascioM=new THREE.ShaderMaterial({uniforms:{k:{value:0}},vertexShader:'varying vec3 p;varying float f;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-q.xyz)));gl_Position=projectionMatrix*q;}',fragmentShader:'precision highp float;uniform float k;varying vec3 p;varying float f;void main(){float d=clamp(p.z/11.,0.,1.);float a=pow(f,1.6)*pow(1.-d,2.2)*smoothstep(0.,.05,d)*k;gl_FragColor=vec4(vec3(1.,.92,.76)*a,a);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const fascioG=new THREE.CylinderGeometry(1.75,.09,11,18,6,true).rotateX(Math.PI/2).translate(0,0,5.5);
// luce dei fari a terra, morbida
const fariT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const v=1-y/127,L=.12+v*.36;let a=0;for(const s of[-1,1]){const u=((x/127-.5)-s*(.05+v*.09))/L;a+=Math.exp(-u*u*5)}a*=Math.min(1,v*7)*Math.pow(1-v,1.5);const i=(y*128+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=Math.min(255,a*235);d.data[i+3]=255}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);return t})();
const fariG=new THREE.PlaneGeometry(9,17).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,0,8.4);
return{fariT,fariG,carica,map,vero,ombre,polvere,fascioM,fascioG,un}})();
