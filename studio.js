// Экран «опишите изделие»: текст -> 3D, ползунки, фото, заявка
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],Z=T.z,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R={table:[[80,400],[50,160],[60,90]],coffee:[[40,200],[35,130],[25,60]],desk:[[80,260],[45,110],[65,85]],bar:[[80,400],[35,100],[90,120]],bench:[[60,350],[25,60],[35,55]],stool:[[25,60],[25,60],[35,85]],chair:[[38,75],[38,75],[70,130]],bed:[[180,220],[80,220],[60,200]],shelf:[[40,300],[15,60],[40,260]],cabinet:[[40,320],[30,75],[40,240]],door:[[60,240],[3,12],[180,320]],wall:[[60,600],[3,12],[60,400]],slab:[[60,450],[30,180],[3,14]],pergola:[[200,800],[200,600],[210,320]],other:[[5,600],[5,600],[2,400]]};
const WK=['samanea','teak','walnut','oak','mango','dark'],RK=['none','green','blue','black','amber','clear'],LK=['steel','wood','none'],TOP=['table','coffee','desk','bar','bench','stool'];
const EX=JSON.parse($('#exj').textContent);
const st=$('.studio'),stage=$('.stage'),ta=$('#ask'),say=$('#say'),ph=$('#photo'),tune=$('.tune');
let spec={...EX[0].s},id=null,changed=false,m=null,busy=false,pic=null,name=EX[0].t;
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
const tell=(t,bad)=>{say.textContent=t||'';say.classList.toggle('bad',!!bad)};
const words=s=>[Z.type[Object.keys(R).indexOf(s.type)],s.shape==='round'?`Ø ${s.l} × ${s.h} ${Z.cm}`:`${s.l} × ${s.w} × ${s.h} ${Z.cm}`,Z.wood[WK.indexOf(s.wood)],s.resin!=='none'&&`${Z.resin}: ${Z.res[RK.indexOf(s.resin)].toLowerCase()}`,s.edge==='live'&&Z.live,[...TOP,'cabinet','shelf'].includes(s.type)&&`${Z.legs}: ${Z.leg[LK.indexOf(s.legs)].toLowerCase()}`].filter(Boolean);
function panel(){
  const r=R[spec.type],round=spec.shape==='round',row=(k,i,l)=>`<label class="rg"><span>${l}<output>${spec[k]} ${Z.cm}</output></span><input type="range" data-k="${k}" min="${r[i][0]}" max="${round&&k==='l'?r[1][1]:r[i][1]}" step="${r[i][1]>30?5:1}" value="${spec[k]}"></label>`;
  const sw=(k,a,n,f)=>a.map((v,i)=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${spec[k]===v}" ${f(v)}>${n[i]}</button>`).join('');
  const res=[...TOP,'slab','bed'].includes(spec.type),edge=res||spec.type==='shelf',legs=[...TOP,'cabinet','shelf'].includes(spec.type);
  tune.innerHTML=`<div class="rgs">${row('l',0,round?Z.dia:T.sz[0])}${round?'':row('w',1,T.sz[1])}${row('h',2,T.sz[2])}</div><fieldset class="wd"><legend>${T.wood}</legend>${sw('wood',WK,Z.wood,v=>`style="--i:url(${new URL(`../img/tex/${v}.s.webp`,location.href).href})"`)}</fieldset>${res?`<fieldset class="rs"><legend>${Z.resin}</legend>${sw('resin',RK,Z.res,v=>`class="r-${v}"`)}</fieldset>`:''}<div class="two">${edge&&!round?`<fieldset><legend>${Z.edge}</legend>${sw('edge',['live','straight'],[Z.live,Z.str],()=>'')}</fieldset>`:''}${legs?`<fieldset><legend>${Z.legs}</legend>${sw('legs',LK,Z.leg,()=>'')}</fieldset>`:''}</div><button type="button" class="go" data-price>${T.ask}</button>`;
}
const mode=v=>{st.dataset.mode=v;$$('.sw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===v))};
function clearPic(){pic=null;ph.removeAttribute('src');$('.sw').hidden=true;mode('3d')}
async function show(s,keep){spec=s;if(!keep)panel();const other=s.type==='other';st.classList.toggle('no3d',other);dims(s);if(m&&!other)await m.set(s);try{history.replaceState(null,'','#d='+enc({s,n:name}))}catch{}}
const dims=s=>$$('.dm').forEach((e,i)=>e.textContent=[s.l,s.w,s.h][i]+' '+Z.cm);
const HOME=/\.github\.io$/.test(location.hostname)?'https://share.84-247-148-135.sslip.io/wood-7f3a91c2/':'../';
const post=(p,b)=>fetch(HOME+'api/'+p,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify(b),signal:AbortSignal.timeout?AbortSignal.timeout(95000):undefined}).then(r=>r.json());
const why=e=>Z.err[{not_wood:0,limit:1,quota:2}[e]??3];
async function make(text){
  if(busy)return;text=text.trim();if(text.length<2){ta.focus();return tell(Z.need,1)}
  busy=true;st.classList.add('work');tell(Z.think);clearPic();
  try{const r=await post('spec',{text,lang:document.documentElement.lang});if(r.error)throw r.error;id=r.id;changed=false;name=text.slice(0,140);const {en,...s}=r.spec;await ready;await show(s);tell(s.type==='other'?Z.hand:Z.done);
    if(innerWidth<760)stage.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'});busy=false;st.classList.remove('work');photo(1)}
  catch(e){busy=false;st.classList.remove('work');tell(why(e),1)}
}
async function photo(auto){
  if(busy)return;busy=true;st.classList.add('draw');$('[data-photo]').disabled=true;
  try{const snap=m&&spec.type!=='other'?m.snap(512,384):null,r=await post('photo',{id,changed,spec,snap});if(r.error)throw r.error;const u=HOME+r.url;await new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src=u});pic=u;ph.src=u;$('.sw').hidden=false;mode('photo');tell(Z.note)}
  catch(e){auto?tell(Z.done):tell(why(e),1)}
  busy=false;st.classList.remove('draw');$('[data-photo]').disabled=false;
}
function price(){const t=m&&spec.type!=='other'?m.snap(220,220):null;const full=new URL(location.pathname,location.href).href+'#d='+enc({s:spec,n:name});window.addDesign({id:'d-'+Date.now().toString(36),n:name,txt:words(spec).join(', '),im:t||pic||'../img/tex/samanea.s.webp',url:full,pic:pic?new URL(pic,location.href).href:''})}
$('#mk').addEventListener('submit',e=>{e.preventDefault();ta.blur();make(ta.value)});
ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#mk').requestSubmit()}});
st.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ex){const x=EX[d.ex];name=x.t;ta.value=x.t;id=null;changed=true;clearPic();tell('');show({...x.s});$$('[data-ex]').forEach(q=>q.setAttribute('aria-pressed',q===b))}
  else if('photo'in d)photo();else if(d.mode)mode(d.mode);else if('price'in d)price();
  else if(d.k){spec={...spec,[d.k]:d.v};if(d.k==='resin'&&d.v!=='none'&&spec.shape==='rect')spec.edge='live';changed=true;clearPic();const y=d.k+d.v;show(spec);[...tune.querySelectorAll('button')].find(q=>q.dataset.k+q.dataset.v===y)?.focus({preventScroll:true})}});
let q=0;tune.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const v=+e.target.value;spec={...spec,[k]:v};if(spec.shape==='round'&&k==='l')spec.w=v;e.target.previousElementSibling.querySelector('output').textContent=`${v} ${Z.cm}`;changed=true;if(pic)clearPic();cancelAnimationFrame(q);q=requestAnimationFrame(()=>show(spec,true))});
// живая подсказка в пустом поле
if(!calm){let i=0,n=0,back=false;const step=()=>{if(ta.value||document.activeElement===ta||document.hidden)return setTimeout(step,900);const t=EX[i].t;n+=back?-3:1;ta.placeholder=t.slice(0,Math.max(0,n));let w=back?18:42;if(n>=t.length){back=true;w=2200}else if(n<=0){back=false;n=0;i=(i+1)%EX.length;w=350}setTimeout(step,w)};setTimeout(step,1500)}
const h=location.hash;let ask='';
try{if(h.startsWith('#d=')){const o=dec(h.slice(3));if(R[o.s.type]){spec=o.s;name=String(o.n||'').slice(0,140);ta.value=name;changed=true}}else if(h.startsWith('#make='))ask=decodeURIComponent(h.slice(6))}catch{}
panel();dims(spec);st.classList.toggle('no3d',spec.type==='other');
const ready=new Promise(ok=>{const go=async()=>{try{const {create}=await import('./3d/model.js');m=create($('#v3'),{base:'../img/tex/',calm,labels:$$('.dm')});await m.set(spec);m.view(.5,.46,1);requestAnimationFrame(()=>requestAnimationFrame(()=>{st.classList.add('live');window.done=1}))}catch(e){console.error(e);st.classList.add('flat')}ok()};'requestIdleCallback'in window?requestIdleCallback(go,{timeout:1200}):setTimeout(go,250)});
if(ask){ta.value=ask;make(ask)}
window.mk3=t=>{ta.value=t;id=null;clearPic();make(t)};
