(function(){
const C=window.CONFIG;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n||0).toLocaleString('en-US');
const money=n=>num(n)+' ج.م';
const GOV=['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','الوادي الجديد','البحر الأحمر','مطروح','شمال سيناء','جنوب سيناء'];
const FAR=['بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','الوادي الجديد','البحر الأحمر','مطروح','شمال سيناء','جنوب سيناء'];
const STATUS={new:'جديد',confirmed:'مؤكد',shipped:'اتشحن',delivered:'اتسلم',cancelled:'ملغي'};
async function api(fn,args){
  const r=await fetch(C.URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:C.KEY,Authorization:'Bearer '+C.KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{})});
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok)throw new Error((j&&j.message)||'حصل خطأ، جرّب تاني');
  return j;
}
const tok=()=>localStorage.getItem('mg_tok');
const auth=(fn,a)=>api(fn,Object.assign({p_token:tok()},a||{}));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)}
function modal(html,wide){const m=$('#modal');m.innerHTML=`<div class="sheet ${wide?'wide':''}">${html}</div>`;m.classList.add('on');m.onclick=e=>{if(e.target===m)closeModal()}}
function closeModal(){const m=$('#modal');m.classList.remove('on');m.innerHTML=''}
const app=$('#app');
const BASE=location.origin+location.pathname;
const storeLink=s=>BASE+'#/s/'+s;
const err=(m)=>{const e=$('#er');if(e){e.textContent=m;e.classList.add('on')}else toast(m)};
function resize(file,M,q){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q||.78))};im.src=r.result};r.readAsDataURL(file)})}
const ytId=u=>{const m=String(u||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);return m?m[1]:null};
const dtl=v=>v?new Date(v).toISOString().slice(0,16):'';
let S={me:null,products:[],orders:[],cats:[],coupons:[],tab:'home',of:'all',oq:''};

/* ---------- router ---------- */
function route(){
  closeModal();window.scrollTo(0,0);
  const h=location.hash||'#/';let m;
  if(h==='#/admin'||h==='#/login'||h==='#/dash'||h==='#/signup'){document.body.className='';document.title='زونيكس | لوحة التحكم';return tok()?dash():authPage('login')}
  if(m=h.match(/^#\/s\/([^/?]+)/))return storefront(C.SINGLE);
  if(h.startsWith('#/p/'))return storefront(C.SINGLE);
  return storefront(C.SINGLE);
  document.documentElement.style.setProperty('--c','#e11d48');document.body.className='';
  document.title='متجرك | اعمل متجرك الأونلاين في دقايق';
  if(h==='#/signup')return authPage('signup');
  if(h==='#/login')return authPage('login');
  if(h==='#/dash')return dash();
  return landing();
}
window.addEventListener('hashchange',route);

/* ---------- landing ---------- */
function landing(){
  const logged=!!tok();
  app.innerHTML=`<div class="hero"><div class="wrap">
  <div class="nav"><div class="logo">متجر<b>ك</b></div><div>${logged?'<a class="btn sec sm" href="#/dash">لوحة التحكم</a>':'<a class="btn sec sm" href="#/login">دخول</a>'}</div></div>
  <h1>اعمل <span>متجرك الأونلاين</span><br>في دقايق</h1>
  <p>منتجات بصور وفيديو، أقسام، أكواد خصم، دفع كاش أو فودافون كاش، ولوحة تحكم كاملة من موبايلك.</p>
  <div class="row"><a class="btn" href="#/signup">ابدأ مجانًا</a><a class="btn sec" href="#/s/demo">شوف متجر تجريبي</a></div></div></div>
  <div class="wrap"><div class="feats">
   <div class="card feat"><div class="ic">🛍️</div><h3>متجر بلينك خاص بيك</h3><p>اسم وشعار وألوان وبانر، ولينك تبعته على واتساب وتيك توك.</p></div>
   <div class="card feat"><div class="ic">🧊</div><h3>منتجات بشكل ثلاثي الأبعاد</h3><p>عارض تفاعلي يلف المنتج بإصبعك لو رفعت أكتر من زاوية، وفيديو للمنتج.</p></div>
   <div class="card feat"><div class="ic">🏷️</div><h3>أقسام وأكواد خصم</h3><p>نظّم المنتجات في أقسام، واعمل أكواد خصم بنسبة أو مبلغ ومدة محددة.</p></div>
   <div class="card feat"><div class="ic">💳</div><h3>كاش أو فودافون كاش</h3><p>العميل يحوّل على رقمك ويكتب الرقم اللي حوّل منه، وانت تأكد الدفع.</p></div>
   <div class="card feat"><div class="ic">✨</div><h3>ذكاء اصطناعي</h3><p>زرار يكتبلك وصف المنتج بالعامية في ثواني.</p></div>
   <div class="card feat"><div class="ic">📊</div><h3>لوحة تحكم قوية</h3><p>مبيعات، رسم بياني، طلبات بحالاتها، مخزون، وتواصل واتساب بضغطة.</p></div></div>
  <h2 class="t">إزاي تبدأ؟</h2><div class="steps">
   <div class="step"><i>1</i><h3>سجّل حسابك</h3><p>بريد وكلمة سر بس.</p></div>
   <div class="step"><i>2</i><h3>اعمل متجرك</h3><p>الاسم والرابط والواتساب.</p></div>
   <div class="step"><i>3</i><h3>ضيف منتجاتك</h3><p>صور وأسعار وخيارات.</p></div>
   <div class="step"><i>4</i><h3>ابعت اللينك</h3><p>واستقبل الطلبات.</p></div></div>
  <div class="foot">متجرك: نسخة تجريبية أولية</div></div>`;
}

/* ---------- auth ---------- */
function authPage(mode){
  const su=mode==='signup';
  app.innerHTML=`<div class="auth"><a href="#/" class="logo">زونيكس<b>.</b></a><h1>دخول الإدارة</h1>
  <form id="af">${su?'<label class="f">اسمك</label><input class="inp" name="name" autocomplete="name" required>':''}
  <label class="f">البريد الإلكتروني</label><input class="inp" type="email" name="email" autocomplete="email" dir="ltr" required>
  <label class="f">كلمة السر</label><input class="inp" type="password" name="password" autocomplete="${su?'new-password':'current-password'}" dir="ltr" minlength="6" required>
  <div class="err" id="er"></div><br><button class="btn block" id="sb">${su?'إنشاء الحساب':'دخول'}</button></form>
  </div>`;
  $('#af').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),b=$('#sb');b.disabled=true;$('#er').classList.remove('on');
    try{const r=su?await api('ms_signup',{p_email:f.get('email'),p_password:f.get('password'),p_name:f.get('name')}):await api('ms_login',{p_email:f.get('email'),p_password:f.get('password')});
      localStorage.setItem('mg_tok',r.token);if(location.hash==='#/dash')route();else location.hash='#/dash'}
    catch(x){err(x.message);b.disabled=false}};
}

/* ---------- dashboard ---------- */
async function dash(){
  document.body.className='dashb';
  if(!tok()){location.hash='#/admin';return}
  app.innerHTML='<div class="empty">جاري التحميل...</div>';
  try{S.me=await auth('ms_me')}catch(e){localStorage.removeItem('mg_tok');location.hash='#/admin';return}
  if(!S.me.store)return setupStore();
  await loadAll();drawDash();
}
async function loadAll(){const [p,o,c,k]=await Promise.all([auth('ms_products'),auth('ms_orders'),auth('ms_categories'),auth('ms_coupons')]);S.products=p;S.orders=o;S.cats=c;S.coupons=k}
function setupStore(){
  app.innerHTML=`<div class="top"><div class="wrap"><a class="logo" href="#/">متجر<b>ك</b></a><button class="btn sec sm" onclick="MG.logout()">خروج</button></div></div><div class="auth"><h1>اعمل متجرك 🎉</h1><p class="hint">خطوة واحدة وتبدأ تضيف منتجات.</p>
  <form id="sf"><label class="f">اسم المتجر</label><input class="inp" name="name" required placeholder="مثال: بيت الهدوم">
  <label class="f">رابط المتجر (إنجليزي)</label><input class="inp" name="slug" dir="ltr" required placeholder="my-shop" pattern="[a-zA-Z0-9][a-zA-Z0-9\\-]{2,29}"><div class="hint" id="sl" dir="ltr">${esc(BASE)}#/s/my-shop</div>
  <label class="f">رقم واتساب للتواصل (اختياري)</label><input class="inp" name="whatsapp" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx">
  <div class="err" id="er"></div><br><button class="btn block">إنشاء المتجر</button></form></div>`;
  const sl=$('#sf [name=slug]');sl.oninput=()=>{$('#sl').textContent=BASE+'#/s/'+(sl.value||'my-shop')};
  $('#sf').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
    try{await auth('ms_save_store',{p:{name:f.get('name'),slug:f.get('slug'),whatsapp:f.get('whatsapp')}});dash()}catch(x){err(x.message)}};
}
const NAV=[['home','🏠','الرئيسية'],['orders','📦','الطلبات'],['products','🛍️','المنتجات'],['coupons','🏷️','الخصومات'],['settings','⚙️','الإعدادات']];
function drawDash(){
  const st=S.me.store;const nw=S.orders.filter(o=>o.status==='new').length;
  if(S.tab==='settings'&&S.tg===undefined){S.tg=null;setTimeout(()=>MG.tgLoad(),0)}
  const body={home:homeHTML,orders:ordersHTML,products:productsHTML,coupons:couponsHTML,settings:settingsHTML}[S.tab]();
  app.innerHTML=`<aside class="side"><div class="logo" style="color:#fff;padding:6px 10px 18px">زونيكس<b>.</b></div>${NAV.map(n=>`<button class="${S.tab===n[0]?'on':''}" onclick="MG.tab('${n[0]}')"><span>${n[1]}</span>${n[2]}${n[0]==='orders'&&nw?`<em>${num(nw)}</em>`:''}</button>`).join('')}
  <div style="flex:1"></div><a class="sidelink" href="#/" target="_blank">🔗 افتح المتجر</a><button onclick="MG.logout()"><span>🚪</span>خروج</button></aside>
  <main class="main"><div class="mtop"><div><b>${esc(st.name)}</b><div class="hint">أهلا ${esc(S.me.merchant.name)}</div></div><a class="btn sec sm" href="#/" target="_blank">المتجر ↗</a></div>${body}<div style="height:90px"></div></main>
  <nav class="bnav">${NAV.map(n=>`<button class="${S.tab===n[0]?'on':''}" onclick="MG.tab('${n[0]}')"><span>${n[1]}</span>${n[2]}${n[0]==='orders'&&nw?`<em>${num(nw)}</em>`:''}</button>`).join('')}</nav>`;
}
if(typeof S!=='undefined'){}
const live=o=>o.status!=='cancelled';
function homeHTML(){
  const st=S.me.store,link=storeLink(st.slug);
  const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(6-i));return d});
  const sales=days.map(d=>{const e=new Date(d);e.setDate(e.getDate()+1);return S.orders.filter(o=>live(o)&&new Date(o.created_at)>=d&&new Date(o.created_at)<e).reduce((a,o)=>a+Number(o.total),0)});
  const mx=Math.max(1,...sales),W=300,H=120;
  const bars=sales.map((v,i)=>{const h=Math.round(v/mx*(H-24)),x=i*(W/7)+8;return `<rect x="${x}" y="${H-16-h}" width="${W/7-16}" height="${Math.max(h,2)}" rx="5" fill="url(#g)"/><text x="${x+(W/7-16)/2}" y="${H-3}" font-size="9" text-anchor="middle" fill="#94a3b8">${days[i].toLocaleDateString('en-GB',{day:'numeric',month:'numeric'})}</text>`}).join('');
  const total=S.orders.filter(live).reduce((a,o)=>a+Number(o.total),0),week=sales.reduce((a,b)=>a+b,0);
  const today=sales[6],nw=S.orders.filter(o=>o.status==='new').length,toPay=S.orders.filter(o=>o.payment_method==='wallet'&&!o.paid&&live(o)).length;
  const cnt={};S.orders.filter(live).forEach(o=>o.items.forEach(i=>cnt[i.name]=(cnt[i.name]||0)+i.qty));const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const lowst=S.products.filter(p=>p.stock!=null&&p.stock<=3);
  const todo=[[S.products.length>0,'أضف أول منتج','products'],[!!st.wallet_number||!st.accept_wallet,'اضبط رقم فودافون كاش','settings'],[!!st.logo,'ارفع شعار المتجر','settings'],[S.coupons.length>0,'اعمل كود خصم','coupons']].filter(x=>!x[0]);
  return `<div class="linkbox"><span>🔗</span><code>${esc(link)}</code><button class="btn sm" onclick="MG.copy()">نسخ</button><button class="btn sec sm" onclick="MG.share()">واتساب</button></div>
  <div class="stats"><div class="stat k1"><span>مبيعات اليوم</span><b>${money(today)}</b></div><div class="stat k2"><span>مبيعات آخر 7 أيام</span><b>${money(week)}</b></div><div class="stat k3"><span>طلبات جديدة</span><b>${num(nw)}</b></div><div class="stat k4"><span>إجمالي المبيعات</span><b>${money(total)}</b></div></div>
  ${toPay?`<div class="alert">💳 عندك ${num(toPay)} طلب دفع بفودافون كاش محتاج تأكيد التحويل</div>`:''}${lowst.length?`<div class="alert">📉 مخزون قليل: ${lowst.map(p=>esc(p.name)+' ('+p.stock+')').join('، ')}</div>`:''}
  <div class="two"><div class="card"><h3 class="ch">المبيعات (آخر 7 أيام)</h3><svg viewBox="0 0 ${W} ${H}" style="width:100%"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#fb923c88"/></linearGradient></defs>${bars}</svg></div>
  <div class="card"><h3 class="ch">الأكثر مبيعًا</h3>${top.length?top.map(t=>`<div class="tp"><span>${esc(t[0])}</span><b>${num(t[1])}</b></div>`).join(''):'<div class="hint">لسه مفيش مبيعات.</div>'}</div></div>
  ${todo.length?`<div class="card" style="margin-top:12px"><h3 class="ch">ابدأ بالخطوات دي</h3>${todo.map(t=>`<button class="todo" onclick="MG.tab('${t[2]}')">⬜ ${t[1]}</button>`).join('')}</div>`:''}
  <h3 class="ch" style="margin:16px 0 8px">آخر الطلبات</h3>${S.orders.slice(0,4).map(orderCard).join('')||'<div class="empty"><div class="big">📭</div>لسه مفيش طلبات. ابعت لينك المتجر لعملائك.</div>'}`;
}
function orderCard(o){
  const d=new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  const items=o.items.map(i=>`<li>${num(i.qty)} × ${esc(i.name)} ${i.opts&&Object.keys(i.opts).length?'<small style="color:var(--mut)">('+Object.entries(i.opts).map(([k,v])=>esc(k)+': '+esc(v)).join('، ')+')</small>':''} · ${money(i.price*i.qty)}</li>`).join('');
  const wa='https://wa.me/2'+o.phone+'?text='+encodeURIComponent('أهلا '+o.customer_name+'، بخصوص طلبك رقم '+o.code+' من '+S.me.store.name);
  const pay=o.payment_method==='wallet'?`<span class="badge ${o.paid?'delivered':'new'}">فودافون كاش: ${o.paid?'تم التأكيد':'في انتظار التأكيد'}</span> <span class="hint" dir="ltr">من ${esc(o.pay_from)}</span>`:'<span class="badge">كاش عند الاستلام</span>';
  return `<div class="ord"><div class="h"><b>${esc(o.code)}</b><span class="badge ${o.status}">${STATUS[o.status]}</span><span class="hint">${d}</span></div>
  <div style="margin-top:6px"><b>${esc(o.customer_name)}</b> · <a href="tel:${esc(o.phone)}" dir="ltr" style="color:var(--brand)">${esc(o.phone)}</a><br><span class="hint">${esc(o.governorate)}: ${esc(o.address)}${o.notes?' | ملاحظة: '+esc(o.notes):''}</span></div>
  ${o.custom_text||o.has_image?`<div class="custom">🎨 تصميم خاص${o.custom_text?': <b>'+esc(o.custom_text)+'</b>':''} ${o.has_image?`<button class="btn sec sm" onclick="MG.img('${o.id}')">شوف الصورة</button>`:''}</div>`:''}
  <ul>${items}</ul>${o.discount>0?`<div class="hint">خصم ${esc(o.coupon)}: -${money(o.discount)}</div>`:''}<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><span>شحن ${money(o.shipping)}</span><b>الإجمالي ${money(o.total)}</b></div><div style="margin-top:6px">${pay}</div>
  <div class="acts"><a class="btn sm" style="background:#25d366" target="_blank" href="${wa}">واتساب</a>${o.payment_method==='wallet'?`<button class="btn sm sec" onclick="MG.paid('${o.id}',${!o.paid})">${o.paid?'إلغاء تأكيد الدفع':'تأكيد التحويل'}</button>`:''}${['confirmed','shipped','delivered','cancelled'].filter(s=>s!==o.status).map(s=>`<button class="btn sm ${s==='cancelled'?'red':'sec'}" onclick="MG.status('${o.id}','${s}')">${STATUS[s]}</button>`).join('')}</div></div>`;
}
function ordersHTML(){
  const fl=[['all','الكل'],...Object.entries(STATUS)];
  return `<input class="inp" id="oq" placeholder="🔎 ابحث بالاسم أو الموبايل أو كود الطلب" value="${esc(S.oq)}" oninput="MG.search(this.value)"><div class="fchips">${fl.map(f=>`<button class="${S.of===f[0]?'on':''}" onclick="MG.filter('${f[0]}')">${f[1]} ${f[0]==='all'?num(S.orders.length):num(S.orders.filter(o=>o.status===f[0]).length)}</button>`).join('')}</div><div id="ol">${filterOrders().map(orderCard).join('')||'<div class="empty"><div class="big">📭</div>مفيش طلبات هنا.</div>'}</div>`;
}
function productsHTML(){
  const cn=id=>(S.cats.find(c=>c.id===id)||{}).name;
  return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h3 class="ch" style="margin:0">الأقسام</h3><button class="btn sec sm" onclick="MG.editCat()">+ قسم</button></div><div class="fchips" style="margin:8px 0 0">${S.cats.map(c=>`<button onclick="MG.editCat('${c.id}')">${esc(c.name)} ✎</button>`).join('')||'<span class="hint">نظّم منتجاتك في أقسام مثل: هوديز، تيشرتات...</span>'}</div></div><div style="height:12px"></div>
  <button class="btn block" onclick="MG.editProduct()">+ إضافة منتج</button><div style="height:12px"></div>
  ${S.products.length?'<div class="plist">'+S.products.map(p=>`<div class="prow">${p.images&&p.images[0]?`<img src="${p.images[0]}" alt="">`:'<div class="ph"></div>'}<div class="info"><b>${esc(p.name)}</b><span>${money(p.price)}${p.compare_price?' <s>'+money(p.compare_price)+'</s>':''}${cn(p.category_id)?' · '+esc(cn(p.category_id)):''}${p.stock!=null?' · مخزون '+p.stock:''}</span> ${p.active?'':'<span class="badge off">مخفي</span>'}</div><button class="btn sec sm" onclick="MG.editProduct('${p.id}')">تعديل</button></div>`).join('')+'</div>':'<div class="empty"><div class="big">👕</div>ضيف أول منتج في متجرك.</div>'}`;
}
function couponsHTML(){
  const now=Date.now();
  return `<button class="btn block" onclick="MG.editCoupon()">+ كود خصم جديد</button><div style="height:12px"></div>
  ${S.coupons.length?S.coupons.map(c=>{const exp=c.ends_at&&new Date(c.ends_at)<now,not=c.starts_at&&new Date(c.starts_at)>now;
   return `<div class="prow"><div class="cpn">${esc(c.code)}</div><div class="info"><b>${c.kind==='percent'?num(c.value)+'%':money(c.value)} خصم</b><span>${c.min_order>0?'من '+money(c.min_order)+' · ':''}استخدم ${num(c.used)}${c.max_uses?'/'+num(c.max_uses):''}${c.ends_at?' · ينتهي '+new Date(c.ends_at).toLocaleDateString('en-GB'):''}</span> ${!c.active?'<span class="badge off">موقوف</span>':exp?'<span class="badge cancelled">منتهي</span>':not?'<span class="badge new">لسه مبدأش</span>':'<span class="badge delivered">شغال</span>'}</div><button class="btn sec sm" onclick="MG.editCoupon('${c.id}')">تعديل</button></div>`}).join(''):'<div class="empty"><div class="big">🏷️</div>اعمل كود خصم بنسبة أو مبلغ، ومدة محددة.</div>'}`;
}
function tgHTML(){
  const t=S.tg;
  let b;
  if(!t)b='<div class="hint">جاري التحميل...</div>';
  else if(!t.has_bot)b=`<div class="hint">اربط بوت تيليجرام خاص بيك: كل طلب جديد (مع رقم التحويل) يوصلك على تيليجرام وتأكده أو ترفضه بزر.<br>1) افتح @BotFather في تيليجرام وابعت /newbot<br>2) انسخ التوكن والصقه هنا</div><input class="inp" id="tgt" dir="ltr" placeholder="123456:ABC..." autocomplete="off"><button class="btn block" style="margin-top:8px" onclick="MG.tgConnect()">ربط البوت</button>`;
  else if(!t.connected)b=`<div class="hint">البوت متسجل${t.bot?' (@'+esc(t.bot)+')':''}. دوس على الرابط وبعدين Start في تيليجرام لإتمام الربط:</div>${t.bot?`<a class="btn block" target="_blank" href="https://t.me/${esc(t.bot)}?start=${esc(t.code)}">افتح البوت واربط</a>`:`<div class="hint">أو ابعت للبوت: /start ${esc(t.code)}</div>`}<button class="btn sec sm" style="margin-top:8px" onclick="MG.tgLoad()">تحديث الحالة</button> <button class="btn sec sm" onclick="MG.tgOff()">إلغاء</button>`;
  else b=`<div style="color:var(--ok);font-weight:700">✅ متصل${t.bot?' (@'+esc(t.bot)+')':''}</div><div class="hint">الطلبات الجديدة بتوصلك على تيليجرام بزرار تأكيد / رفض.</div><button class="btn sec sm" onclick="MG.tgOff()">فصل البوت</button>`;
  return `<div class="card" style="margin-top:12px"><h3 class="ch">🤖 إشعارات تيليجرام</h3>${b}</div>`;
}
function settingsHTML(){
  const s=S.me.store;
  const ck=(n,v)=>`<input type="checkbox" name="${n}" ${v?'checked':''}>`;
  return `<form id="stf"><div class="card"><h3 class="ch">بيانات المتجر</h3>
  <label class="f">اسم المتجر</label><input class="inp" name="name" value="${esc(s.name)}" required>
  <label class="f">وصف قصير</label><input class="inp" name="tagline" value="${esc(s.tagline)}" placeholder="مثال: تصاميم مميزة بأسعار حلوة">
  <label class="f">شريط إعلان أعلى المتجر (اختياري)</label><input class="inp" name="announcement" value="${esc(s.announcement)}" placeholder="مثال: شحن مجاني فوق 1000 جنيه">
  <label class="f">واتساب</label><input class="inp" name="whatsapp" dir="ltr" value="${esc(s.whatsapp)}" placeholder="01xxxxxxxxx">
  <label class="f">لون المتجر</label><input type="color" name="color" value="${esc(s.color)}" class="colorp">
  <label class="f">الشعار</label><div class="imgs">${s.logo?`<div class="im"><img src="${s.logo}"><button type="button" class="rm" onclick="MG.clearImg('logo')">✕</button></div>`:'<label class="addimg">+<input type="file" accept="image/*" hidden onchange="MG.setImg(this,\'logo\',300)"></label>'}</div>
  <label class="f">صورة البانر الرئيسي</label><div class="imgs">${s.hero_image?`<div class="im" style="width:140px"><img src="${s.hero_image}"><button type="button" class="rm" onclick="MG.clearImg('hero_image')">✕</button></div>`:'<label class="addimg">+<input type="file" accept="image/*" hidden onchange="MG.setImg(this,\'hero_image\',1200)"></label>'}</div></div>
  <div class="card" style="margin-top:12px"><h3 class="ch">طرق الدفع</h3>
  <label class="chk">${ck('accept_cod',s.accept_cod)} الدفع عند الاستلام (كاش)</label>
  <label class="chk">${ck('accept_wallet',s.accept_wallet)} فودافون كاش / تحويل يدوي</label>
  <label class="f">رقم المحفظة اللي العملاء هيحوّلوا عليه</label><input class="inp" name="wallet_number" dir="ltr" inputmode="tel" value="${esc(s.wallet_number)}" placeholder="01xxxxxxxxx">
  <label class="f">اسم صاحب المحفظة (اختياري)</label><input class="inp" name="wallet_name" value="${esc(s.wallet_name)}">
  <label class="f">تعليمات للعميل (اختياري)</label><input class="inp" name="deposit_note" value="${esc(s.deposit_note)}" placeholder="مثال: حوّل عربون 50% وابعت الرقم اللي حولت منه">
  <label class="chk dis"><input type="checkbox" disabled> بطاقة بنكية / فوري / InstaPay أونلاين <em>قريبًا</em></label><div class="hint">الدفع الأونلاين الأوتوماتيك محتاج بوابة دفع (Paymob أو Fawry...) بعقد وتفعيل تجاري باسم صاحب النشاط، مش متاح مجانًا.</div></div>
  <div class="card" style="margin-top:12px"><h3 class="ch">الشحن (جنيه)</h3>
  <label class="f">باقي المحافظات</label><input class="inp" type="number" name="ship_default" value="${s.ship_default}" min="0">
  <label class="f">الصعيد والبحر الأحمر ومطروح وسيناء</label><input class="inp" type="number" name="ship_far" value="${s.ship_far}" min="0"></div>
  <div class="err" id="er"></div><br><button class="btn block">حفظ الإعدادات</button></form>${tgHTML()}`;
}
document.addEventListener('submit',async e=>{
  if(e.target.id==='stf'){e.preventDefault();const f=new FormData(e.target),g=n=>f.get(n);
    try{S.me.store=await auth('ms_save_store',{p:{name:g('name'),tagline:g('tagline'),announcement:g('announcement'),whatsapp:g('whatsapp'),color:g('color'),accept_cod:!!g('accept_cod'),accept_wallet:!!g('accept_wallet'),wallet_number:g('wallet_number'),wallet_name:g('wallet_name'),deposit_note:g('deposit_note'),ship_default:+g('ship_default'),ship_far:+g('ship_far')}});toast('اتحفظ ✓');drawDash()}catch(x){err(x.message)}}
});

/* ---------- product editor ---------- */
let PE=null,CE=null;
function peHTML(){
  const p=PE;
  return `<h3>${p.id?'تعديل منتج':'منتج جديد'}<button class="x" onclick="MG.close()">✕</button></h3>
  <label class="f">اسم المنتج</label><input class="inp" id="pn" value="${esc(p.name)}">
  <label class="f" style="display:flex;justify-content:space-between;align-items:center">الوصف <button class="btn sm ai" id="aib" onclick="MG.ai()">✨ اكتب بالذكاء الاصطناعي</button></label><textarea class="inp" id="pd">${esc(p.description)}</textarea>
  <div style="display:flex;gap:10px"><div style="flex:1"><label class="f">السعر (ج.م)</label><input class="inp" id="pp" type="number" inputmode="decimal" value="${p.price||''}"></div><div style="flex:1"><label class="f">قبل الخصم (اختياري)</label><input class="inp" id="pc" type="number" inputmode="decimal" value="${p.compare_price||''}"></div></div>
  <div style="display:flex;gap:10px"><div style="flex:1"><label class="f">القسم</label><select class="inp" id="pcat"><option value="">بدون قسم</option>${S.cats.map(c=>`<option value="${c.id}" ${p.category_id===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div><div style="flex:1"><label class="f">المخزون (فاضي = مفتوح)</label><input class="inp" id="pst" type="number" inputmode="numeric" value="${p.stock==null?'':p.stock}"></div></div>
  <label class="f">الصور (لحد 6) <span class="hint">ارفع زوايا مختلفة وهتظهر للعميل كعارض 3D</span></label><div class="imgs">${p.images.map((s,i)=>`<div class="im"><img src="${s}"><button class="rm" onclick="MG.rmImg(${i})">✕</button></div>`).join('')}${p.images.length<6?'<label class="addimg">+<input type="file" accept="image/*" multiple hidden onchange="MG.addImgs(this)"></label>':''}</div>
  <label class="f">رابط فيديو (يوتيوب أو mp4) اختياري</label><input class="inp" id="pv" dir="ltr" value="${esc(p.video_url)}" placeholder="https://youtube.com/...">
  <label class="f">الخيارات (المقاس، اللون...)</label>
  ${p.options.map((o,i)=>`<div class="optg"><input class="inp" placeholder="اسم الخيار: المقاس" value="${esc(o.name)}" oninput="MG.opt(${i},'name',this.value)"><input class="inp" style="margin-top:6px" placeholder="القيم بينهم فاصلة: S, M, L, XL" value="${esc((o.values||[]).join('، '))}" oninput="MG.opt(${i},'values',this.value)"><button class="btn red sm" style="margin-top:6px" onclick="MG.rmOpt(${i})">حذف الخيار</button></div>`).join('')}
  ${p.options.length<3?'<button class="btn sec sm" style="margin-top:8px" onclick="MG.addOpt()">+ إضافة خيار</button>':''}
  <label class="chk" style="margin-top:12px"><input type="checkbox" id="pcu" ${p.allow_custom?'checked':''}> المنتج بتصميم خاص (العميل يكتب حروف / يرفع صورة وقت الطلب)</label>
  <label class="chk"><input type="checkbox" id="pa" ${p.active?'checked':''}> ظاهر في المتجر</label>
  <div class="err" id="er"></div><br><div style="display:flex;gap:8px"><button class="btn" style="flex:1" id="psv" onclick="MG.saveProduct()">حفظ</button>${p.id?'<button class="btn red" onclick="MG.delProduct()">حذف</button>':''}</div>`;
}
function peKeep(){if(!PE)return;const g=i=>document.getElementById(i);if(g('pn')){PE.name=g('pn').value;PE.description=g('pd').value;PE.price=g('pp').value;PE.compare_price=g('pc').value;PE.category_id=g('pcat').value;PE.stock=g('pst').value;PE.video_url=g('pv').value;PE.allow_custom=g('pcu').checked;PE.active=g('pa').checked}}
function peDraw(){const sh=document.querySelector('#modal .sheet');const y=sh.scrollTop;sh.innerHTML=peHTML();sh.scrollTop=y}
async function aiWrite(name,hint){
  const sys='أنت كاتب إعلانات منتجات لمتاجر مصرية أونلاين. اكتب بالعامية المصرية البسيطة. وصف قصير جذاب من 3 إلى 4 جمل، وبعده سطر فيه المميزات بنقاط قصيرة. من غير مبالغة ومن غير ادعاءات كاذبة.';
  const ctrl=new AbortController();setTimeout(()=>ctrl.abort(),25000);
  const r=await fetch('https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({model:'openai',messages:[{role:'system',content:sys},{role:'user',content:'اسم المنتج: '+name+(hint?'\nمعلومات: '+hint:'')}]})});
  if(r.status===402)throw 'limit';const j=await r.json();const t=j.choices&&j.choices[0]&&j.choices[0].message.content;if(!t)throw 0;return t.trim();
}
function aiFallback(n){return `${n} بتصميم عملي ومريح للاستخدام اليومي، وخامة بتستحمل.\nاختار المقاس واللون اللي يناسبك واطلب دلوقتي.\n• جودة كويسة\n• مقاسات وألوان متعددة\n• شحن لكل المحافظات`}

/* ---------- global actions ---------- */
const prodReset=()=>({id:null,name:'',description:'',price:'',compare_price:'',category_id:'',stock:'',video_url:'',allow_custom:false,images:[],options:[],active:true});
function filterOrders(){const q=S.oq.trim().toLowerCase();return S.orders.filter(o=>(S.of==='all'||o.status===S.of)&&(!q||(o.code+o.customer_name+o.phone).toLowerCase().includes(q)))}
window.MG={
  async tgLoad(){try{S.tg=await auth('ms_tg_status');}catch(x){S.tg={has_bot:false}}drawDash()},
  async tgConnect(){const v=$('#tgt').value.trim();try{await auth('ms_tg_connect',{p_bot:v});toast('اتسجل ✓');await new Promise(r=>setTimeout(r,1500));MG.tgLoad()}catch(x){toast(x.message)}},
  async tgOff(){await auth('ms_tg_disconnect');S.tg={has_bot:false};drawDash()},
  logout(){localStorage.removeItem('mg_tok');location.hash='#/admin'},
  tab(t){S.tab=t;drawDash();window.scrollTo(0,0)},
  async copy(){const l=storeLink(S.me.store.slug);try{await navigator.clipboard.writeText(l);toast('اتنسخ ✓')}catch(e){prompt('انسخ اللينك',l)}},
  share(){window.open('https://wa.me/?text='+encodeURIComponent('تسوق من '+S.me.store.name+': '+storeLink(S.me.store.slug)),'_blank')},
  search(v){S.oq=v;$('#ol').innerHTML=filterOrders().map(orderCard).join('')||'<div class="empty">مفيش نتايج</div>'},
  filter(f){S.of=f;drawDash()},
  async status(id,s){try{await auth('ms_order_status',{p_id:id,p_status:s});S.orders.find(o=>o.id===id).status=s;toast('اتغيّرت الحالة');drawDash()}catch(x){toast(x.message)}},
  async paid(id,v){try{await auth('ms_order_paid',{p_id:id,p_paid:v});S.orders.find(o=>o.id===id).paid=v;toast(v?'تم تأكيد التحويل ✓':'اتلغى التأكيد');drawDash()}catch(x){toast(x.message)}},
  async img(id){try{const s=await auth('ms_order_image',{p_id:id});modal(`<h3>صورة التصميم<button class="x" onclick="MG.close()">✕</button></h3><img src="${s}" style="width:100%;border-radius:12px"><br><br><a class="btn block" download="design.jpg" href="${s}">تحميل الصورة</a>`)}catch(x){toast(x.message)}},
  close:closeModal,
  async setImg(inp,key,size){try{const d=await resize(inp.files[0],size,.8);S.me.store=await auth('ms_save_store',{p:{name:S.me.store.name,[key]:d}});toast('اتحفظت ✓');drawDash()}catch(x){toast('تعذر رفع الصورة')}},
  async clearImg(key){S.me.store=await auth('ms_save_store',{p:{name:S.me.store.name,[key]:''}});drawDash()},
  editProduct(id){const p=id?S.products.find(x=>x.id===id):null;PE=p?{id:p.id,name:p.name,description:p.description||'',price:p.price,compare_price:p.compare_price||'',category_id:p.category_id||'',stock:p.stock,video_url:p.video_url||'',allow_custom:!!p.allow_custom,images:[...(p.images||[])],options:(p.options||[]).map(o=>({name:o.name,values:[...(o.values||[])]})),active:p.active}:prodReset();modal(peHTML(),true)},
  async addImgs(inp){peKeep();for(const f of [...inp.files]){if(PE.images.length>=6)break;try{PE.images.push(await resize(f,800,.78))}catch(e){toast('الصورة دي مش مدعومة')}}peDraw()},
  rmImg(i){peKeep();PE.images.splice(i,1);peDraw()},
  addOpt(){peKeep();PE.options.push({name:'',values:[]});peDraw()},
  rmOpt(i){peKeep();PE.options.splice(i,1);peDraw()},
  opt(i,k,v){PE.options[i][k]=k==='values'?v.split(/[,،]/).map(x=>x.trim()).filter(Boolean):v},
  async ai(){peKeep();if(!PE.name.trim()){toast('اكتب اسم المنتج الأول');return}const b=$('#aib');b.disabled=true;b.textContent='جاري الكتابة...';
    const hint=PE.options.filter(o=>o.name&&o.values.length).map(o=>o.name+': '+o.values.join('، ')).join(' | ');let t;
    try{t=await aiWrite(PE.name,hint)}catch(e){t=aiFallback(PE.name);toast(e==='limit'?'الحد المجاني للذكاء الاصطناعي: مرة كل 45 ثانية. حطيت وصف جاهز، جرّب تاني بعد شوية':'الذكاء الاصطناعي مشغول، حطيت وصف جاهز تعدله')}
    PE.description=t;peDraw()},
  async saveProduct(){peKeep();const b=$('#psv');b.disabled=true;
    const opts=PE.options.filter(o=>o.name.trim()&&o.values.length).map(o=>({name:o.name.trim(),values:o.values}));
    try{await auth('ms_save_product',{p:{id:PE.id,name:PE.name,description:PE.description,price:+PE.price,compare_price:PE.compare_price===''?null:+PE.compare_price,category_id:PE.category_id||null,stock:PE.stock===''||PE.stock==null?null:+PE.stock,video_url:PE.video_url.trim(),allow_custom:PE.allow_custom,images:PE.images,options:opts,active:PE.active}});
      S.products=await auth('ms_products');closeModal();toast('اتحفظ ✓');drawDash()}catch(x){err(x.message);b.disabled=false}},
  async delProduct(){if(!confirm('تحذف المنتج؟'))return;try{await auth('ms_delete_product',{p_id:PE.id});S.products=await auth('ms_products');closeModal();drawDash()}catch(x){toast(x.message)}},
  editCat(id){const c=id?S.cats.find(x=>x.id===id):null;modal(`<h3>${c?'تعديل قسم':'قسم جديد'}<button class="x" onclick="MG.close()">✕</button></h3><input class="inp" id="cn" value="${esc(c?c.name:'')}" placeholder="اسم القسم"><div class="err" id="er"></div><br><div style="display:flex;gap:8px"><button class="btn" style="flex:1" onclick="MG.saveCat('${id||''}')">حفظ</button>${c?`<button class="btn red" onclick="MG.delCat('${id}')">حذف</button>`:''}</div>`)},
  async saveCat(id){try{await auth('ms_save_category',{p_id:id||null,p_name:$('#cn').value});S.cats=await auth('ms_categories');closeModal();drawDash()}catch(x){err(x.message)}},
  async delCat(id){if(!confirm('تحذف القسم؟ المنتجات هتفضل من غير قسم.'))return;await auth('ms_delete_category',{p_id:id});[S.cats,S.products]=await Promise.all([auth('ms_categories'),auth('ms_products')]);closeModal();drawDash()},
  editCoupon(id){const c=id?S.coupons.find(x=>x.id===id):{code:'',kind:'percent',value:'',min_order:'',starts_at:null,ends_at:null,max_uses:'',active:true};CE=c;
    modal(`<h3>${id?'تعديل كود':'كود خصم جديد'}<button class="x" onclick="MG.close()">✕</button></h3>
    <label class="f">الكود</label><input class="inp" id="cc" dir="ltr" value="${esc(c.code)}" placeholder="WELCOME10" style="text-transform:uppercase">
    <div style="display:flex;gap:10px"><div style="flex:1"><label class="f">النوع</label><select class="inp" id="ck"><option value="percent" ${c.kind==='percent'?'selected':''}>نسبة %</option><option value="fixed" ${c.kind==='fixed'?'selected':''}>مبلغ ثابت</option></select></div><div style="flex:1"><label class="f">القيمة</label><input class="inp" id="cv" type="number" value="${c.value}"></div></div>
    <div style="display:flex;gap:10px"><div style="flex:1"><label class="f">أقل طلب (اختياري)</label><input class="inp" id="cm" type="number" value="${c.min_order||''}"></div><div style="flex:1"><label class="f">أقصى استخدام (اختياري)</label><input class="inp" id="cx" type="number" value="${c.max_uses||''}"></div></div>
    <label class="f">يبدأ من</label><input class="inp" id="cs" type="datetime-local" value="${dtl(c.starts_at)}"><label class="f">ينتهي في</label><input class="inp" id="ce" type="datetime-local" value="${dtl(c.ends_at)}">
    <label class="chk"><input type="checkbox" id="cact" ${c.active?'checked':''}> شغال</label><div class="err" id="er"></div><br><div style="display:flex;gap:8px"><button class="btn" style="flex:1" onclick="MG.saveCoupon('${id||''}')">حفظ</button>${id?`<button class="btn red" onclick="MG.delCoupon('${id}')">حذف</button>`:''}</div>`)},
  async saveCoupon(id){const v=i=>$('#'+i).value;const iso=x=>x?new Date(x).toISOString():null;
    try{await auth('ms_save_coupon',{p:{id:id||null,code:v('cc'),kind:v('ck'),value:+v('cv'),min_order:v('cm'),max_uses:v('cx'),starts_at:iso(v('cs')),ends_at:iso(v('ce')),active:$('#cact').checked}});S.coupons=await auth('ms_coupons');closeModal();drawDash()}catch(x){err(x.message)}},
  async delCoupon(id){if(!confirm('تحذف الكود؟'))return;await auth('ms_delete_coupon',{p_id:id});S.coupons=await auth('ms_coupons');closeModal();drawDash()}
};

/* ---------- storefront ---------- */
let ST=null,CART=[],SQ='',SC='all',SS='new',CPN=null,PAYM='cod';
const cartKey=()=>'mg_cart_'+ST.store.slug;
const saveCart=()=>localStorage.setItem(cartKey(),JSON.stringify(CART));
const cartCount=()=>CART.reduce((a,i)=>a+i.qty,0);
const prod=id=>ST.products.find(x=>x.id===id);
const cartSub=()=>CART.reduce((a,i)=>{const p=prod(i.pid);return a+(p?p.price*i.qty:0)},0);
const soldOut=p=>p.stock!=null&&p.stock<=0;

/* ---------- customer assistant widget ---------- */
let CH=[],CHO=false;
function chatMount(){
  if(document.getElementById('chw'))document.getElementById('chw').remove();
  const w=document.createElement('div');w.id='chw';
  w.innerHTML=`<button class="chfab" onclick="CHAT.toggle()" aria-label="مساعد">💬<span>اسألنا</span></button><div class="chbox" id="chbox"><div class="chh"><b>مساعد ${esc(ST.store.name)}</b><button onclick="CHAT.toggle()">✕</button></div><div class="chm" id="chm"></div><div class="chq">${['📸 صور المنتجات','💰 الأسعار','🚚 الشحن','💳 الدفع','📏 المقاسات','🎨 الألوان','🛒 ابدأ الطلب'].map(q=>`<button onclick="CHAT.q(this.textContent)">${q}</button>`).join('')}</div><form class="chf" onsubmit="return CHAT.send(event)"><input id="chi" placeholder="اكتب سؤالك..." autocomplete="off"><button>إرسال</button></form></div>`;
  document.body.appendChild(w);
  if(!CH.length)CH.push({me:false,text:'أهلا بيك في '+ST.store.name+' 👋 اسألني عن الأسعار والشحن والدفع والمقاسات، أو اطلب صور المنتجات وابدأ طلبك من هنا.'});
  chDraw();
}
function chDraw(){const m=$('#chm');if(!m)return;
  m.innerHTML=CH.map(x=>`<div class="cm ${x.me?'me':'bot'}">${esc(x.text).replace(/\n/g,'<br>')}${(x.prods||[]).map(p=>{const pp=prod(p.id);if(!pp)return'';return `<div class="cp"><img src="${(pp.images&&pp.images[0])||''}" alt=""><div><b>${esc(pp.name)}</b><div>${money(pp.price)}</div><button onclick="CHAT.open('${pp.id}')">🛒 اطلب</button></div></div>`}).join('')}</div>`).join('')+(CHO?'<div class="cm bot">...</div>':'');
  m.scrollTop=m.scrollHeight}
async function chAsk(t){
  CH.push({me:true,text:t});CHO=true;chDraw();
  let r;try{r=await api('ms_assist',{p_slug:ST.store.slug,p_text:t,p_channel:'web'})}catch(e){r={text:'حصلت مشكلة في الاتصال، جرب تاني.',products:[]}}
  let text=r.text;
  if(r.intent==='unknown'){try{const ctx='أنت مساعد متجر هوديز اسمه '+ST.store.name+'. الألوان: أبيض وأسود وبوردو ووردي. المقاسات S-XXL. الشحن '+r.ship.d+' جنيه و'+r.ship.f+' للصعيد والبحر الأحمر ومطروح. الدفع عند الاستلام أو فودافون كاش. فيه تصميم خاص. ردّ بالعامية المصرية في جملتين بس، ولو مش عارف قول هتسأل صاحب المتجر ولا تألف معلومات.';
    const ctl=new AbortController();setTimeout(()=>ctl.abort(),9000);
    const rr=await fetch('https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,body:JSON.stringify({model:'openai',messages:[{role:'system',content:ctx},{role:'user',content:t}]})});
    if(rr.ok){const j=await rr.json();const a=j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;if(a&&a.length<600)text=a}}catch(e){}}
  CHO=false;CH.push({me:false,text,prods:r.products});chDraw()}
window.CHAT={
  toggle(){$('#chbox').classList.toggle('on');if($('#chbox').classList.contains('on'))setTimeout(()=>$('#chi').focus(),100)},
  send(e){e.preventDefault();const i=$('#chi'),t=i.value.trim();if(!t)return false;i.value='';chAsk(t);return false},
  q(t){chAsk(t)},
  open(id){$('#chbox').classList.remove('on');SF.open(id)}
};

async function storefront(slug){
  document.body.className='sfb';
  app.innerHTML='<div class="empty">جاري التحميل...</div>';
  try{ST=await api('ms_get_store',{p_slug:slug})}catch(e){app.innerHTML=`<div class="empty"><div class="big">🔍</div><h2>${esc(e.message)}</h2><br><a class="btn" href="#/">الصفحة الرئيسية</a></div>`;return}
  document.documentElement.style.setProperty('--c',ST.store.color||'#e11d48');
  document.title=ST.store.name;SQ='';SC='all';SS='new';CPN=null;
  try{CART=JSON.parse(localStorage.getItem(cartKey()))||[]}catch(e){CART=[]}
  CART=CART.filter(i=>prod(i.pid));
  drawStore();chatMount();
  const pm=location.hash.match(/^#\/p\/([0-9a-f-]{36})/);if(pm&&prod(pm[1]))SF.open(pm[1]);
}
function pcard(p){
  const off=p.compare_price&&p.compare_price>p.price?Math.round((1-p.price/p.compare_price)*100):0;
  return `<div class="pc ${soldOut(p)?'so':''}" onclick="SF.open('${p.id}')"><div class="im">${p.images&&p.images[0]?`<img src="${p.images[0]}" alt="${esc(p.name)}" loading="lazy">`:'🛍️'}${off?`<span class="off">-${off}%</span>`:''}${soldOut(p)?'<span class="sold">نفدت الكمية</span>':''}</div><div class="b"><h4>${esc(p.name)}</h4><div class="price">${money(p.price)}${p.compare_price?`<s>${money(p.compare_price)}</s>`:''}</div></div></div>`;
}
function listProducts(){
  let l=ST.products.filter(p=>(SC==='all'||p.category_id===SC)&&(!SQ||p.name.toLowerCase().includes(SQ.toLowerCase())));
  if(SS==='lo')l=[...l].sort((a,b)=>a.price-b.price);else if(SS==='hi')l=[...l].sort((a,b)=>b.price-a.price);
  return l.length?l.map(pcard).join(''):'<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div>مفيش منتجات مطابقة.</div>';
}
function drawStore(){
  const s=ST.store,hero=s.hero_image?`style="background-image:linear-gradient(#0006,#0009),url(${s.hero_image})"`:'';
  app.innerHTML=`${s.announcement?`<div class="ann">${esc(s.announcement)}</div>`:''}
  <div class="sf-h"><div class="wrap"><div class="brand">${s.logo?`<img class="lg" src="${s.logo}" alt="">`:''}<div><h1>${esc(s.name)}</h1></div></div><button class="cartbtn" onclick="SF.cart()">🛒 السلة${cartCount()?`<b>${num(cartCount())}</b>`:''}</button></div></div>
  <div class="herob ${s.hero_image?'img':''}" ${hero}><div class="wrap"><h2>${esc(s.tagline||s.name)}</h2><p>${ST.products.length?'تشكيلة '+num(ST.products.length)+' منتج · الدفع '+(s.accept_cod?'عند الاستلام':'بالتحويل')+' · شحن لكل المحافظات':'قريبًا'}</p></div></div>
  <div class="wrap"><div class="tools"><input class="inp" placeholder="🔎 ابحث عن منتج" oninput="SF.q(this.value)" value="${esc(SQ)}"><select class="inp" onchange="SF.sort(this.value)"><option value="new" ${SS==='new'?'selected':''}>الأحدث</option><option value="lo" ${SS==='lo'?'selected':''}>الأرخص</option><option value="hi" ${SS==='hi'?'selected':''}>الأغلى</option></select></div>
  ${ST.categories.length?`<div class="cats"><button class="${SC==='all'?'on':''}" onclick="SF.cat('all')">الكل</button>${ST.categories.map(c=>`<button class="${SC===c.id?'on':''}" onclick="SF.cat('${c.id}')">${esc(c.name)}</button>`).join('')}</div>`:''}
  <div class="grid" id="pg">${listProducts()}</div>
  <div class="pw">${s.accept_cod?'الدفع عند الاستلام · ':''}${s.accept_wallet?'فودافون كاش · ':''}</div></div>
  ${cartCount()?`<div class="stickycart"><button class="btn block" style="background:var(--c)" onclick="SF.cart()">عرض السلة (${num(cartCount())}) · ${money(cartSub())}</button></div>`:''}`;
}
let PV=null;
function viewer(p){
  const im=p.images||[];if(!im.length)return '';
  return `<div class="v3d" id="v3"><img id="v3i" src="${im[0]}" alt="" draggable="false"></div>${im.length>1?`<div class="thumbs">${im.map((s,i)=>`<img src="${s}" class="${i?'':'on'}" onclick="SF.frame(${i})">`).join('')}</div><div class="hint" style="text-align:center">🧊 اسحب الصورة يمين وشمال عشان تلف المنتج</div>`:'<div class="hint" style="text-align:center">🧊 حرّك إصبعك على الصورة</div>'}`;
}
function bind3d(p){
  const v=$('#v3');if(!v)return;const im=p.images,img=$('#v3i');let down=false,sx=0,si=0;
  const set=i=>{PV.fi=i;img.src=im[i];document.querySelectorAll('.thumbs img').forEach((t,k)=>t.classList.toggle('on',k===i))};PV.set=set;
  const tilt=e=>{const r=v.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;img.style.transform=`rotateY(${x*22}deg) rotateX(${-y*16}deg) scale(1.04)`};
  v.addEventListener('pointerdown',e=>{down=true;sx=e.clientX;si=PV.fi||0;v.setPointerCapture(e.pointerId)});
  v.addEventListener('pointermove',e=>{tilt(e);if(down&&im.length>1){const d=Math.round((sx-e.clientX)/(v.clientWidth/im.length*.8));set(((si+d)%im.length+im.length)%im.length)}});
  const up=()=>{down=false};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('pointerleave',()=>{img.style.transform=''});
}
function videoHTML(u){if(!u)return '';const y=ytId(u);if(y)return `<div class="vid"><iframe src="https://www.youtube.com/embed/${y}" allowfullscreen loading="lazy"></iframe></div>`;if(/^https?:\/\//.test(u))return `<div class="vid"><video src="${esc(u)}" controls playsinline preload="metadata"></video></div>`;return ''}
window.SF={
  q(v){SQ=v;$('#pg').innerHTML=listProducts()},
  sort(v){SS=v;$('#pg').innerHTML=listProducts()},
  cat(c){SC=c;drawStore()},
  frame(i){PV.set&&PV.set(i)},
  open(id){const p=prod(id);PV={p,opts:{},qty:1,fi:0};
    modal(`<h3><span>${esc(p.name)}</span><button class="x" onclick="MG.close()">✕</button></h3>${viewer(p)}
    <div class="price" style="font-size:1.4rem;margin:8px 0">${money(p.price)}${p.compare_price?`<s>${money(p.compare_price)}</s>`:''}</div>
    ${p.description?`<p style="white-space:pre-line;color:#334155">${esc(p.description)}</p>`:''}${videoHTML(p.video_url)}
    ${(p.options||[]).map((o,oi)=>`<label class="f">${esc(o.name)}</label><div class="chips">${o.values.map(v=>`<button class="chip" data-o="${oi}" onclick="SF.pick(${oi},this)">${esc(v)}</button>`).join('')}</div>`).join('')}
    ${soldOut(p)?'<div class="err on" style="margin-top:12px">نفدت الكمية</div>':`<label class="f">الكمية</label><div class="qty"><button onclick="SF.qty(-1)">−</button><span id="qv">1</span><button onclick="SF.qty(1)">+</button></div>
    <div class="err" id="er"></div><br><button class="btn block" style="background:var(--c)" onclick="SF.add()">أضف للسلة</button>`}`,true);bind3d(p)},
  pick(oi,el){document.querySelectorAll('.chip[data-o="'+oi+'"]').forEach(c=>c.classList.remove('on'));el.classList.add('on');PV.opts[PV.p.options[oi].name]=el.textContent},
  qty(d){PV.qty=Math.max(1,Math.min(20,PV.qty+d));$('#qv').textContent=PV.qty},
  add(){const p=PV.p;for(const o of (p.options||[])){if(!PV.opts[o.name]){err('اختار '+o.name);return}}
    const key=JSON.stringify(PV.opts),ex=CART.find(i=>i.pid===p.id&&JSON.stringify(i.opts)===key);
    if(ex)ex.qty=Math.min(20,ex.qty+PV.qty);else CART.push({pid:p.id,qty:PV.qty,opts:PV.opts});
    saveCart();closeModal();toast('اتضافت للسلة ✓');drawStore()},
  cart(){
    if(!CART.length){modal('<h3>السلة<button class="x" onclick="MG.close()">✕</button></h3><div class="empty"><div class="big">🛒</div>السلة فاضية</div>');return}
    modal(`<h3>السلة<button class="x" onclick="MG.close()">✕</button></h3>${CART.map((i,ix)=>{const p=prod(i.pid);return `<div class="citem">${p.images&&p.images[0]?`<img src="${p.images[0]}">`:'<div class="ph"></div>'}<div class="info"><b>${esc(p.name)}</b><br><small>${Object.entries(i.opts).map(([k,v])=>esc(k)+': '+esc(v)).join(' · ')}</small><div class="price">${money(p.price*i.qty)}</div></div><div class="qty"><button onclick="SF.cq(${ix},-1)">−</button><span>${num(i.qty)}</span><button onclick="SF.cq(${ix},1)">+</button></div></div>`}).join('')}
    <div class="sum"><div class="tot"><span>المجموع</span><span>${money(cartSub())}</span></div></div><div class="hint">الشحن وكود الخصم في الخطوة الجاية.</div><br>
    <button class="btn block" style="background:var(--c)" onclick="SF.checkout()">إتمام الطلب</button>`)},
  cq(ix,d){CART[ix].qty+=d;if(CART[ix].qty<1)CART.splice(ix,1);saveCart();drawStore();SF.cart()},
  checkout(){
    const s=ST.store,sv=JSON.parse(localStorage.getItem('mg_cust')||'{}');
    const wantCustom=CART.some(i=>prod(i.pid).allow_custom);
    const methods=[];if(s.accept_cod)methods.push('cod');if(s.accept_wallet&&s.wallet_number)methods.push('wallet');if(!methods.length)methods.push('cod');
    PAYM=methods[0];CPN=null;window.CIMG='';
    modal(`<h3>إتمام الطلب<button class="x" onclick="MG.close()">✕</button></h3><form id="of">
    <label class="f">الاسم</label><input class="inp" name="name" autocomplete="name" value="${esc(sv.name)}" required>
    <label class="f">رقم الموبايل</label><input class="inp" name="phone" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx" value="${esc(sv.phone)}" required>
    <label class="f">المحافظة</label><select class="inp" name="gov" id="gv" required><option value="">اختار المحافظة</option>${GOV.map(g=>`<option ${sv.gov===g?'selected':''}>${g}</option>`).join('')}</select>
    <label class="f">العنوان بالتفصيل</label><textarea class="inp" name="address" style="min-height:70px" required>${esc(sv.address)}</textarea>
    ${wantCustom?`<div class="custom2"><b>🎨 تصميمك الخاص</b><label class="f">الحروف / الكتابة المطلوبة</label><input class="inp" name="ctext" placeholder="مثال: اسم أو عبارة"><label class="f">صورة التصميم (اختياري)</label><div class="imgs" id="ci"><label class="addimg">+<input type="file" accept="image/*" hidden onchange="SF.cimg(this)"></label></div></div>`:''}
    <label class="f">وصف / ملاحظات (اختياري)</label><textarea class="inp" name="notes" style="min-height:60px" placeholder="أي تفاصيل تانية عن الطلب"></textarea>
    <label class="f">كود الخصم</label><div style="display:flex;gap:8px"><input class="inp" id="cpn" dir="ltr" placeholder="CODE" style="text-transform:uppercase"><button type="button" class="btn dark" onclick="SF.coupon()">تطبيق</button></div><div class="hint" id="cpm"></div>
    <label class="f">طريقة الدفع</label><div class="pays">
    ${methods.includes('cod')?`<label class="pay ${PAYM==='cod'?'on':''}" data-m="cod"><input type="radio" name="pm" value="cod" ${PAYM==='cod'?'checked':''}><span>💵 الدفع عند الاستلام</span></label>`:''}
    ${methods.includes('wallet')?`<label class="pay ${PAYM==='wallet'?'on':''}" data-m="wallet"><input type="radio" name="pm" value="wallet" ${PAYM==='wallet'?'checked':''}><span>📲 فودافون كاش / تحويل</span></label>`:''}
    <label class="pay dis"><input type="radio" disabled><span>💳 بطاقة بنكية أونلاين <em>قريبًا</em></span></label></div>
    <div id="wbox" class="wbox" style="display:${PAYM==='wallet'?'block':'none'}"><div>حوّل المبلغ على الرقم ده:</div><div class="wnum"><b dir="ltr">${esc(s.wallet_number)}</b><button type="button" class="btn sm" onclick="SF.cw()">نسخ</button></div>${s.wallet_name?`<div class="hint">باسم: ${esc(s.wallet_name)}</div>`:''}${s.deposit_note?`<div class="hint">${esc(s.deposit_note)}</div>`:''}
    <label class="f">الرقم اللي حوّلت منه</label><input class="inp" name="pfrom" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></div>
    <div class="sum" id="sumb"></div><div class="err" id="er"></div><br><button class="btn block" style="background:var(--c)" id="ob">تأكيد الطلب</button></form>`,true);
    SF.sum();
    $('#gv').onchange=SF.sum;
    document.querySelectorAll('.pay[data-m]').forEach(l=>l.onclick=()=>{PAYM=l.dataset.m;document.querySelectorAll('.pay[data-m]').forEach(x=>x.classList.toggle('on',x===l));$('#wbox').style.display=PAYM==='wallet'?'block':'none'});
    $('#of').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),b=$('#ob');b.disabled=true;$('#er').classList.remove('on');
      localStorage.setItem('mg_cust',JSON.stringify({name:f.get('name'),phone:f.get('phone'),gov:f.get('gov'),address:f.get('address')}));
      try{const r=await api('ms_place_order',{p_slug:s.slug,p:{name:f.get('name'),phone:f.get('phone'),governorate:f.get('gov'),address:f.get('address'),notes:f.get('notes'),payment_method:PAYM,pay_from:f.get('pfrom')||'',custom_text:f.get('ctext')||'',custom_image:window.CIMG||'',coupon:CPN?CPN.code:'',items:CART.map(i=>({pid:i.pid,qty:i.qty,opts:i.opts}))}});
        CART=[];saveCart();SF.done(r)}catch(x){err(x.message);b.disabled=false}};
  },
  sum(){const g=$('#gv').value,sh=g?(FAR.includes(g)?ST.store.ship_far:ST.store.ship_default):null,d=CPN?CPN.discount:0,sub=cartSub();
    $('#sumb').innerHTML=`<div><span>المنتجات</span><span>${money(sub)}</span></div>${d?`<div style="color:var(--ok)"><span>خصم ${esc(CPN.code)}</span><span>-${money(d)}</span></div>`:''}<div><span>الشحن</span><span>${sh==null?'اختار المحافظة':money(sh)}</span></div><div class="tot"><span>الإجمالي</span><span>${money(sub-d+(sh||0))}</span></div>`},
  async coupon(){const c=$('#cpn').value.trim();if(!c)return;try{CPN=await api('ms_check_coupon',{p_slug:ST.store.slug,p_code:c,p_sub:cartSub()});$('#cpm').style.color='var(--ok)';$('#cpm').textContent='تم تطبيق الخصم: -'+money(CPN.discount)}catch(x){CPN=null;$('#cpm').style.color='var(--bad)';$('#cpm').textContent=x.message}SF.sum()},
  async cimg(inp){try{window.CIMG=await resize(inp.files[0],900,.7);$('#ci').innerHTML=`<div class="im"><img src="${window.CIMG}"></div>`}catch(e){toast('الصورة دي مش مدعومة')}},
  async cw(){try{await navigator.clipboard.writeText(ST.store.wallet_number);toast('اتنسخ الرقم ✓')}catch(e){prompt('انسخ الرقم',ST.store.wallet_number)}},
  done(r){
    let wa=ST.store.whatsapp;if(wa){wa=wa.replace(/^0/,'20');}
    modal(`<div class="done"><div class="ok">✅</div><h3 style="justify-content:center">تم استلام طلبك!</h3><div class="code">${esc(r.code)}</div><p>الإجمالي <b>${money(r.total)}</b> (شامل الشحن ${money(r.shipping)}${r.discount>0?'، بعد خصم '+money(r.discount):''}).<br>${r.payment_method==='wallet'?'هنراجع التحويل ونكلمك لتأكيد الطلب.':'هنكلمك على رقمك لتأكيد الطلب، والدفع كاش عند الاستلام.'}</p><br>
    ${wa?`<a class="btn block" style="background:#25d366" target="_blank" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent('أهلا، أنا عملت طلب رقم '+r.code)}">كلّم المتجر على واتساب</a><br>`:''}<button class="btn sec block" onclick="MG.close();SF.refresh()">رجوع للمتجر</button></div>`)},
  refresh(){drawStore()}
};
route();
})();
