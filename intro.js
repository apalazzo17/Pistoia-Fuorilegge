// Intro: la foto del cane montata a tempo con la canzone (92 bpm, il ritmo entra alla quinta battuta).
const Intro=(()=>{
const $=s=>document.querySelector(s),st=$('#start'),im=$('#foto'),au=$('#canzone'),BAR=240/92,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
// inquadrature: [battuta, x, y, zoom iniziale, zoom finale] con x,y in frazioni della foto
const Q=[[0,.475,.392,3.3,2.7],[1,.535,.485,3.4,2.9],[1.5,.43,.29,2.6,2.3],[2,.77,.63,2.7,2.3],[3,.35,.52,2.3,2],[4,.475,.40,1.3,1.9],[5,.43,.29,2.9,2.4],[6,.6,.5,2.0,2.5],[7,.475,.392,2.2,2.8],[8,.77,.63,2.2,2.6],[9,.475,.40,1.9,1.35],[10,.48,.42,1.16,1.02]];
// spiegazione delle missioni: una per battuta, scritta sulla foto mentre scorre
const FINE=10,D=[['Le missioni','Ogni <em style="display:inline;font-size:inherit">cerchio giallo</em> sulla mappa è una missione: entraci e parte.'],['Il caffè si fredda','Porta il caffè alla Sala in 70 secondi.',50],['Confetti in consegna','Tre consegne in macchina.',250],['Trasloco rumoroso','Fatti cercare, poi semina la polizia.',300],['Il giro delle mura','Gara a tempo attorno alla città.',500],['La Giostra dell’Orso','Tocca i quattro angoli del centro.',400],['L’ultimo treno','Attraversa la città inseguito.',900],['Su per la Gora','Porta le piante in cima alla via.',350],['Il SUV di Zezza','Prendigli il SUV blu e portalo al rifugio.',600],['Il tuo rifugio','È il <span class="ve">punto verde</span>. Lì dormi, salvi e ripari l’auto.']];let dov=-1;
function scritta(b){const i=Math.floor(b);if(i==dov)return;dov=i;const q=D[i],e=$('#dida');e.hidden=!q;if(q)e.innerHTML='<div>'+(q[2]?'<em>'+i+' di 8 · € '+q[2]+'</em>':'')+'<h2>'+q[0]+'</h2><p>'+q[1]+'</p></div>'}
let on=false,fuori=false,via=0,giri=0,ultimo=0;
function posa(x,y,z){const w=innerWidth,h=innerHeight,iw=im.naturalWidth||1296,ih=im.naturalHeight||1728,s=Math.max(w/iw,h/ih)*z,W=iw*s,H=ih*s,cy=h*(z<1.3?(w<h?.4:.45):.48),X=Math.min(0,Math.max(w-W,w/2-x*W)),Y=Math.min(0,Math.max(h-H,cy-y*H));im.style.width=iw+'px';im.style.transform=`translate(${X}px,${Y}px) scale(${s})`}
function giro(){if(fuori)return;requestAnimationFrame(giro);if(!on){posa(.48,.40,1.02);return}
 let t=au.paused||!au.currentTime?(performance.now()-via)/1000:au.currentTime;if(t<ultimo-5)giri++;ultimo=t;const b=t/BAR;quadro(b)}
function quadro(b){let i=0;while(i<Q.length-1&&Q[i+1][0]<=b)i++;const tit=b>=FINE||giri>0;if(!tit)scritta(b);if(tit&&!st.classList.contains('titolo')){st.classList.add('titolo');$('#dida').hidden=true;$('#play').hidden=false}
 if(tit){const p=(b*4)%1,bt=calmo?0:Math.exp(-p*7)*.022;posa(.48,.41,1.05+bt+(calmo?0:Math.sin(b*.55)*.025))}else{const[a,x,y,z0,z1]=Q[i],f=calmo?0:Math.min(1,(b-a)/(Q[i+1][0]-a));posa(x,y,z0+(z1-z0)*f)}}
function parti(){if(on)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}on=true;via=performance.now();st.classList.add('film');$('#avvia').hidden=true;au.currentTime=0;au.volume=.9;const p=au.play();if(p)p.catch(()=>{})}
function esci(){if(fuori)return;fuori=true;st.style.opacity=0;st.style.pointerEvents='none';setTimeout(()=>st.hidden=true,900);const v=au.volume,t0=performance.now();const k=setInterval(()=>{const f=1-(performance.now()-t0)/1800;if(f<=0){clearInterval(k);au.pause()}else try{au.volume=v*f}catch(e){}},60);setTimeout(()=>au.pause(),1900)}
$('#avvia').onclick=parti;document.addEventListener('visibilitychange',()=>{if(on&&!fuori)document.hidden?au.pause():au.play().catch(()=>{})});
giro();return{esci,quadro,parti}})();
