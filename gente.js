// Persone realistiche: personaggi e movimenti della "Rocketbox Avatar Library" (© 2020 Microsoft, licenza MIT),
// ridotti a 25 ossa. Le mosse del gioco (pugni, mira, sedersi in auto) si sovrappongono ai movimenti registrati.
const Gente=(()=>{
let D=null,B=null;const NB=25,Q4=THREE.Quaternion,V3=THREE.Vector3,geo=[],mat=[];
async function carica(){const d=await(await fetch('gente/gente.json')).json(),q=atob(d.dati);B=Uint8Array.from(q,c=>c.charCodeAt(0)).buffer;d.dati=null;for(const k in d.mosse){const m=d.mosse[k];m.Q=new Int16Array(B,m.q,m.fr*NB*4);m.T=new Float32Array(B,m.t,m.fr*3)}
 const L=new THREE.TextureLoader;for(const[i,c]of d.chi.entries()){const g=new THREE.BufferGeometry,P=new Int16Array(B,c.p,c.nv*3),p=new Float32Array(c.nv*3);for(let k=0;k<p.length;k++)p[k]=P[k]/32767*c.sc;const at=(n,A,o,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(A,s,z));g.setAttribute('position',new THREE.BufferAttribute(p,3));at('normal',new Int8Array(B,c.no,c.nv*4),0,4,true);at('uv',new Uint16Array(B,c.uv,c.nv*2),0,2,true);at('skinIndex',new Uint8Array(B,c.j,c.nv*4),0,4,false);at('skinWeight',new Uint8Array(B,c.w,c.nv*4),0,4,true);
  geo.push(c.i.map(([o,n])=>{const h=new THREE.BufferGeometry;for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(new THREE.BufferAttribute(new Uint16Array(B,o,n),1));return h}));
  const t=L.load('gente/'+i+'.webp');t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.MeshStandardMaterial({map:t,alphaTest:.4,side:THREE.DoubleSide,roughness:.78,metalness:0,envMapIntensity:.45});mat.push(m);
  c.I=c.inv.map(a=>new THREE.Matrix4().fromArray(a))}D=d}
const _a=new Q4,_b=new Q4,_c=new Q4,_v=new V3,_w=new V3,_u=new V3,UNO=new V3(1,1,1);
// legge una mossa al tempo f (0..1) in out[25] e out.t
function leggi(m,f,out,peso){f=(f%1+1)%1*m.fr;const i=Math.floor(f)%m.fr,j=(i+1)%m.fr,e=f-Math.floor(f),A=m.Q,s=1/32767;for(let b=0;b<NB;b++){const x=(i*NB+b)*4,y=(j*NB+b)*4;_a.set(A[x]*s,A[x+1]*s,A[x+2]*s,A[x+3]*s);_b.set(A[y]*s,A[y+1]*s,A[y+2]*s,A[y+3]*s);_a.slerp(_b,e);peso===undefined?out[b].copy(_a):out[b].slerp(_a,peso)}const T=m.T;for(let k=0;k<3;k++){const v=T[i*3+k]*(1-e)+T[j*3+k]*e;out.t[k]=peso===undefined?v:out.t[k]*(1-peso)+v*peso}}
const _c2=new V3,_m4=new THREE.Matrix4;let SEGNO=1;const ASSE=[0,0,1];const celG=new THREE.BoxGeometry(.07,.012,.145),celM=new THREE.MeshStandardMaterial({color:'#101215',roughness:.25});const ARTI=[[0,21,22,23],[1,17,18,19],[2,8,9,10],[3,13,14,15]]; // gamba dx, gamba sx, braccio sx, braccio dx
function crea(i){const c=D.chi[i],o=new THREE.Group,ossa=c.I.map(()=>({matrixWorld:new THREE.Matrix4})),sk=new THREE.Skeleton(ossa,c.I);o.gente=true;o.chi=i;o.f=c.f;o.sk=sk;o.lq=Array.from({length:NB},()=>new Q4);o.lq.t=[0,0,0];o.mq=Array.from({length:NB},()=>new Q4);o.mp=Array.from({length:NB},()=>new V3);o.off=c.off.map(v=>new V3(...v));
 o.liv=geo[i].map((g,l)=>{const m=new THREE.SkinnedMesh(g,mat[i]);m.bindMode='detached';m.bind(sk,new THREE.Matrix4);m.bindMatrixInverse.identity();m.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.35);m.castShadow=true;m.visible=l==1;o.add(m);return m});
 const J=(x,y,L)=>{const a=new THREE.Object3D;a.k=new THREE.Object3D;return a};o.l=[J(),J(),J(),J()];o.pes=[0,0,0,0];o.w8=new Float32Array(8).fill(NaN);o.mano=new THREE.Object3D;o.add(o.mano);o.cel=new THREE.Mesh(celG,celM);o.cel.position.set(.02,.025,.03);o.cel.visible=false;o.add(o.cel);o.fase=Math.random();o.tm=Math.random()*50;o.v=0;o.scale.setScalar((c.f?.97:.985)+Math.random()*.05);return o}
const segna=o=>{for(let k=0;k<4;k++){o.w8[k*2]=o.l[k].rotation.x;o.w8[k*2+1]=o.l[k].k.rotation.x}};
function posa(o,dt,dist,phone){const s=o.f?'f_':'m_',M=D.mosse,x=o.position.x,z=o.position.z;if(o.ux!==undefined&&dt>0){const v=Math.hypot(x-o.ux,z-o.uz)/dt;o.v+=((v>14?0:v)-o.v)*Math.min(1,dt*9)}o.ux=x;o.uz=z;o.tm+=dt;
 const L=dist<(phone?9:15)?0:dist<(phone?26:42)?1:2;for(let i=0;i<3;i++)o.liv[i].visible=i==L;
 // lontani: posa aggiornata più di rado
 o.salta=(o.salta||0)+1;const pas=dist<14?1:dist<35?2:4;o.acc=(o.acc||0)+dt;if(o.salta%pas)return;dt=o.acc;o.acc=0;
 const W=M[s+'walk'],R=M[s+'run'],v=o.v,cor=Math.max(0,Math.min(1,(v-1.9)/1.2)),mov=o.att=='siede'?0:Math.max(0,Math.min(1,(v-.12)/.5)),q=o.lq;
 const ra=Math.min(1.9,v/W.vel)/W.dur*(1-cor)+Math.min(1.5,v/R.vel)/R.dur*cor;o.fase+=ra*dt;const at=M[s+(o.att||(o.tel?'telefono':'idle'))]||M[s+'idle'];
 if(mov<1)leggi(at,o.tm/at.dur,q);if(mov>0){leggi(cor<1?W:R,o.fase,q,mov<1?mov:undefined);if(cor>0&&cor<1)leggi(R,o.fase,q,cor*mov)}
 if(o.tel&&mov>0){const t=M[s+'telefono'],f=(o.tm/t.dur%1)*t.fr|0;for(const b of[5,6,12,13,14,15,16]){const y=(f*NB+b)*4;_a.set(t.Q[y]/32767,t.Q[y+1]/32767,t.Q[y+2]/32767,t.Q[y+3]/32767);q[b].slerp(_a,mov)}}
 for(const[k,b]of[[2,11],[3,16]])if(o.pes[k]>.05){_a.setFromAxisAngle(_u.set(...(o.asse||ASSE)),SEGNO*1.8*o.pes[k]);q[b].multiply(_a)}
 // mosse del gioco: peso di ogni arto comandato a mano
 const tg=[];for(const[k]of ARTI){const l=o.l[k],su=Math.abs(l.rotation.x-o.w8[k*2])>.02||Math.abs(l.k.rotation.x-o.w8[k*2+1])>.02;o.pes[k]+=((su?1:0)-o.pes[k])*Math.min(1,dt*22)}
 const p=D.ossa,mq=o.mq,mp=o.mp;for(let b=0;b<NB;b++){const a=p[b];if(a<0){mq[b].copy(q[b]);mp[b].set(q.t[0],q.t[1]*(o.off[0].y/(o.f?.92:.895)),q.t[2])}else{mq[b].multiplyQuaternions(mq[a],q[b]);mp[b].copy(o.off[b]).applyQuaternion(mq[a]).add(mp[a])}
  for(const[k,su,giu,fin]of ARTI){if(o.pes[k]<.01||(b!=su&&b!=giu))continue;const l=o.l[k],an=l.rotation.x+(b==giu?l.k.rotation.x:0),lat=k==2?.12:k==3?-.12:0,ce=k>1?(Math.sin(an)<-.3?-lat*1.7:lat):0;_w.copy(o.off[b==su?giu:fin]).applyQuaternion(mq[b]).normalize();_u.set(ce,-Math.cos(an),-Math.sin(an)).normalize();_c.setFromUnitVectors(_w,_u);_a.copy(mq[b]);_b.multiplyQuaternions(_c,_a);mq[b].slerp(_b,o.pes[k])}
  o.sk.bones[b].matrixWorld.compose(mp[b],mq[b],UNO)}
 o.cel.visible=L<2&&(o.att=='telefono'||(!!o.tel&&!o.att))&&o.pes[3]<.1;{_w.copy(mp[15]).sub(mp[14]).normalize();o.mano.position.copy(mp[15]).addScaledVector(_w,.075);_u.set(0,0,1);o.mano.quaternion.setFromUnitVectors(_u,_w);if(o.cel.visible){/* tra palmo e orecchio, piatto verso la testa */_u.copy(mp[6]).addScaledVector(_c2.set(0,1,0),.07).sub(o.mano.position);_u.addScaledVector(_w,-_u.dot(_w)).normalize();_c2.crossVectors(_u,_w);_m4.makeBasis(_c2,_u,_w);o.cel.quaternion.setFromRotationMatrix(_m4);o.cel.position.copy(o.mano.position).addScaledVector(_u,.032).addScaledVector(_w,-.012)}}
 o.sk.update()}
return{carica,crea,posa,segna,get ok(){return!!D},get mat(){return mat},get chi(){return D.chi}}})();
