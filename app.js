{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=s=>String(s).replace(/[&<"]/g,c=>({'&':'&amp;','<':'&lt;','"':'&quot;'})[c]);
document.documentElement.classList.add('js');
const store={get(k,d){try{return JSON.parse(localStorage[k])}catch{return d}},set(k,v){try{localStorage[k]=JSON.stringify(v)}catch{}}};
try{localStorage.lang=document.documentElement.lang}catch{}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,morph=f=>document.startViewTransition&&!calm?document.startViewTransition(f):f();
let list=store.get('list',[]).filter(x=>I[x.id]||x.txt),form=store.get('form',{}),cur=null,last=null;
const sw=['#c9a77a','#b5722f','#6d4227','#2f211a','#e6dfd3'],X='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const dlg=$('#dlg'),box=$('#sheet');
const badge=()=>{const n=$('#n');n.hidden=!list.length;n.textContent=list.length};badge();
const seen=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(e.isIntersecting){e.target.style.setProperty('--d',Math.min(k++,5)*.06+'s');e.target.classList.add('in');seen.unobserve(e.target)}})},{rootMargin:'0px 0px -5% 0px'});
$$('.card').forEach(c=>seen.observe(c));
const nm=x=>x.txt?x.n:I[x.id][0],pc=x=>x.txt?x.im:`../img/${I[x.id][1][0]}.s.webp`,desc=x=>x.txt?x.txt:[x.dim&&x.dim.some(Boolean)?x.dim.map(d=>d||'?').join(' × ')+' cm':'',x.w<0?'':W[x.w][2],T.f[x.f],T.c[x.c]].filter(Boolean).join(', ');
function product(){
  const [n,im,,own,price]=I[cur.id],i=cur;dlg.className='';box.className='p';dlg.setAttribute('aria-label',n);
  box.innerHTML=`<button class="x" data-x aria-label="${T.close}">${X}</button><div class="photo"><img id="shot" src="../img/${im[i.s]}.l.webp" alt="${esc(n)}">${im.length>1?`<div class="th">${im.map((m,k)=>`<button data-s="${k}" aria-pressed="${k===i.s}" aria-label="${T.photo} ${k+1}"><img src="../img/${m}.s.webp" alt=""></button>`).join('')}</div>`:''}</div>
  <div class="info"><h2>${esc(n)}</h2><p class="pr"><span>${T.price}</span><b>${esc(price)}</b></p>
  <fieldset class="dim"><legend>${T.size}</legend>${T.sz.map((z,k)=>`<label>${z}<input inputmode="numeric" maxlength="4" data-d="${k}" value="${esc(i.dim[k]||'')}"></label>`).join('')}</fieldset>
  <label class="fld">${T.wood}<select id="wood"><option value="-1">${T.adv}</option>${W.map((w,k)=>`<option value="${k}"${k===i.w?' selected':''}>${w[2]}</option>`).join('')}</select></label>
  <fieldset><legend>${T.finish}</legend>${T.f.map((f,k)=>`<button type="button" data-f="${k}" aria-pressed="${k===i.f}">${f}</button>`).join('')}</fieldset>
  <fieldset class="cols"><legend>${T.colour}: <span id="cn">${T.c[i.c]}</span></legend>${T.c.map((c,k)=>`<button type="button" data-c="${k}" aria-pressed="${k===i.c}" aria-label="${c}" style="--c:${sw[k]}"></button>`).join('')}</fieldset>
  <div class="act"><button class="go" data-ask>${T.ask}</button><button class="go line" data-add>${list.some(x=>x.id===i.id)?T.added:T.add}</button></div><small>${own?T.grain:T.ref}</small>${['tables','chairs','slats-doors-stairs','beds-storage','slabs'].includes(I[cur.id][2])?`<a class="to3" href="index.html#make=${encodeURIComponent(n)}">${T.in3}</a>`:''}</div>`;
}
function open(id,from){cur=list.find(x=>x.id===id)||{id,dim:[],w:-1,f:2,c:0};cur={...cur,s:0};last=from||null;morph(()=>{product();if(!dlg.open)dlg.showModal();dlg.scrollTop=0})}
const put=()=>{const {s,...x}=cur,k=list.findIndex(y=>y.id===x.id);k<0?list.push(x):list[k]=x;store.set('list',list);badge()};
const msg=()=>[T.hello,...list.map((x,k)=>`${k+1}. ${nm(x)}: ${desc(x)}${x.txt?`\n3D: ${x.url}${x.pic?`\n${T.photo}: ${x.pic}`:''}`:''}`),form.where&&`${T.where}: ${form.where}`,form.note&&`${T.note}: ${form.note}`].filter(Boolean).join('\n');
function mine(){
  dlg.className='l';box.className='';dlg.setAttribute('aria-label',T.list);
  box.innerHTML=`<button class="x" data-x aria-label="${T.close}">${X}</button><div class="info lst"><h2>${T.list}</h2>${list.length?`<div>${list.map(x=>`<div class="li"><img src="${esc(pc(x))}" width="76" height="76" alt=""><div><b>${esc(nm(x))}</b><span>${esc(desc(x))}</span></div><button data-del="${x.id}" aria-label="${T.del}: ${esc(nm(x))}">${X}</button></div>`).join('')}</div>`:`<p>${T.empty}</p>`}
  <label class="fld">${T.where}<input data-form="where" autocomplete="off" value="${esc(form.where||'')}"></label><label class="fld">${T.note}<textarea rows="3" data-form="note">${esc(form.note||'')}</textarea></label><div class="act" id="send"></div></div>`;send();
}
function send(){const m=encodeURIComponent(msg()),a=[S.whatsapp&&['WhatsApp',`https://wa.me/${S.whatsapp}?text=${m}`],S.telegram&&['Telegram',`https://t.me/${S.telegram}?text=${m}`],S.line&&['LINE',`https://line.me/R/oaMessage/${S.line}/?${m}`]].filter(Boolean);
  $('#send').innerHTML=a.map(l=>`<a class="go" rel="noopener" href="${l[1]}">${T.send} ${l[0]}</a>`).join('')+`<button class="go ${a.length?'line':''}" data-copy>${T.copy}</button>`}
const hide=()=>dlg.close();
window.addDesign=d=>{list.push(d);list=list.slice(-20);store.set('list',list);badge();last=document.activeElement;mine();dlg.showModal();dlg.scrollTop=0};
dlg.addEventListener('close',()=>{if(location.hash&&I[location.hash.slice(1)])history.replaceState(null,'',location.pathname);if(last&&last.isConnected)last.focus({preventScroll:true})});
document.addEventListener('click',e=>{
  const t3=e.target.closest('.to3');if(t3){e.preventDefault();const t=I[cur.id][0];hide();return studio(t)}const a=e.target.closest('a[data-id]');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();history.replaceState(null,'','#'+a.dataset.id);return open(a.dataset.id,a)}
  if(e.target===dlg)return hide();if(e.target===mnu)return mnu.close();if(e.target.closest('#menu a'))mnu.close();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  const press=()=>b.parentNode.querySelectorAll('[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  if('more'in d){$('#all').classList.add('full');b.remove()}else if('x'in d){const w=b.closest('dialog');w===stu?shut():w.close()}else if('3d'in d)studio();else if('menu'in d)mnu.showModal();else if(d.h)slide(+d.h,1);else if(d.r){const r=$('.rail');r.scrollBy({left:d.r*r.clientWidth*.8,behavior:calm?'auto':'smooth'})}else if('list'in d){last=b;mine();dlg.showModal();dlg.scrollTop=0}
  else if(d.m){press();$$('.mbg img').forEach((x,i)=>x.classList.toggle('on',i===+d.m));$('#mtext').textContent=W[d.m][3]}
  else if(d.s){cur.s=+d.s;press();morph(()=>{$('#shot').src=`../img/${I[cur.id][1][cur.s]}.l.webp`})}
  else if(d.f){cur.f=+d.f;press()}else if(d.c){cur.c=+d.c;press();$('#cn').textContent=T.c[cur.c]}
  else if('add'in d){put();b.textContent=T.added}else if('ask'in d){put();morph(()=>{mine();dlg.scrollTop=0})}
  else if(d.del){list=list.filter(x=>x.id!==d.del);store.set('list',list);badge();mine()}
  else if('copy'in d)navigator.clipboard.writeText(msg()).then(()=>b.textContent=T.copied,()=>{const p=document.createElement('textarea');p.value=msg();b.before(p);p.select()});
});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.d)cur.dim[d.d]=t.value.replace(/\D/g,'');else if(d.form){form[d.form]=t.value;store.set('form',form);send()}
  else if(t.id==='wood')cur.w=+t.value;
  else if(t.id==='q'){const q=t.value.trim().toLowerCase();$('#all').classList.add('full');$('[data-more]')?.remove();let n=0;$$('#all .card').forEach(c=>{const ok=$('.nm',c).textContent.toLowerCase().includes(q);c.hidden=!ok;if(ok){n++;c.classList.add('in')}});$('#none').hidden=!!n}});
$('#lang').addEventListener('change',e=>location.href=e.target.value+location.hash);
// 3D-мастерская: грузится только по нажатию
const stu=$('#stu'),mnu=$('#menu');let sload=null;
function studio(text){
  if(!stu.open){stu.showModal();if(!/^#(d|make)=/.test(location.hash))history.pushState({s:1},'','#3d')}
  sload=sload||fetch('studio.html').then(r=>{if(!r.ok)throw r.status;return r.text()}).then(h=>{$('#stb').innerHTML=h;return import(new URL('../studio.js',location.href))}).catch(e=>{sload=null;$('.wt').textContent=T.z.err[3];throw e});
  sload.then(()=>text&&window.mk3(text),()=>{});
}
function shut(){stu.close()}
stu.addEventListener('close',()=>{if(/^#(3d|d=|make=)/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)});
addEventListener('popstate',()=>{if(stu.open&&!/^#(3d|d=|make=)/.test(location.hash))stu.close()});
$('[data-mk3]')?.addEventListener('submit',e=>{e.preventDefault();const t=$('#t3');studio(t.value.trim()||t.placeholder)});
// шапка: плотная, когда первый экран ушёл
const lead=$('.hero,.ch'),top=$('.top');if(lead)new IntersectionObserver(([e])=>top.classList.toggle('solid',!e.isIntersecting),{rootMargin:'-90px 0px 0px 0px'}).observe(lead);else top.classList.add('solid');
// кадры первого экрана
const fr=$$('.sl picture'),hb=$$('.hn button');let at=0,tm=0;
function slide(i,user){at=i;fr.forEach((f,k)=>f.classList.toggle('on',k===i));hb.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));if(user){clearInterval(tm);$('.hero').classList.add('hold')}}
if(fr.length&&!calm)tm=setInterval(()=>{if(!document.hidden&&!$('dialog[open]')&&scrollY<innerHeight)slide((at+1)%fr.length)},6000);
const h=location.hash.slice(1);if(I[h])open(h);else if(/^(3d$|d=|make=)/.test(h))studio();
}
