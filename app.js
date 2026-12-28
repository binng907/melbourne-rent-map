'use strict';
async function loadRentals() {
 const res=await fetch('./listings.json',{cache:'no-cache'});
 if (!res.ok) throw new Error('Snapshot not available');
 const snapshot=await res.json();
 if(!Array.isArray(snapshot.listings)||!snapshot.listings.length||!snapshot.date) throw new Error('Invalid snapshot');
 document.querySelectorAll('.lastCheck').forEach(x=>{x.textContent=snapshot.date;x.dateTime=snapshot.date});

const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const paths={
 search:'M17 17L22 22 M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5Z',x:'M6 6L18 18M6 18L18 6',down:'M6 9L12 15L18 9',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',reset:'M4 10A8 8 0 1 1 6 18 M4 4V10H10',info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 11V17M12 7V7.5',
 fit:'M3 9V4H9 M15 4H21V9 M21 15V20H15 M9 20H3V15 M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 bed:'M2 19V5M2 15H22V19M3 11H9V15M9 9H19Q22 9 22 12V15H9Z M7 8A1.5 1.5 0 1 1 4 8A1.5 1.5 0 1 1 7 8',
 bath:'M2 12H22M4 12V14Q4 19 9 19H15Q20 19 20 14V12M6 12V6A3 3 0 0 1 12 6M10 7H14M7 19V21M17 19V21',
 car:'M3 17V11L6 5H18L21 11V17ZM3 11H21M6 14H8M16 14H18M5 17V20M19 17V20',
 left:'M4 13A8 5 0 1 1 8 17M4 8V13H9',right:'M20 13A8 5 0 1 0 16 17M20 8V13H15',
 tilt:'M2 15L9 5L22 8L15 18ZM3 19L15 22L22 12',link:'M14 4H20V10M20 4L10 14M10 5H4V20H19V14',
 train:'M5 4Q5 2 12 2Q19 2 19 4V16Q19 18 16 18H8Q5 18 5 16ZM5 11H19M8 15H9M15 15H16M9 18L6 22M15 18L18 22M12 3V11',
 uni:'M1 8L12 3L23 8L12 13ZM5 11V17Q12 22 19 17V11M22 9V16',
 list:'M9 6H21M9 12H21M9 18H21M3 6H4M3 12H4M3 18H4',map:'M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 3V18M15 6V21'};
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
$$('[data-icon]').forEach(e=>{e.innerHTML=ic(e.dataset.icon);if(e.title)e.setAttribute('aria-label',e.title)});
$$('.filters label').forEach(e=>e.insertAdjacentHTML('beforeend',ic('down')));
let T;const map=$('#map'),list=$('#list'),detail=$('#detail'),pins=$('#pins'),labels=$('#labels'),legend=$('.legend'),mobile=()=>innerWidth<=790;
const data=snapshot.listings,cats=['甲','乙','丙','日期未知','2月20日后'],colors=['#ed472f','#00867c','#b27a27','#7c8292','#825ec1'],bg=['#fff0ea','#e4f5f1','#faf1df','#edf0f4','#f1eafd'],fmt=n=>n.toLocaleString('en-US');
const xy=r=>[(r.longitude-144.96)*88050,(-37.814-r.latitude)*111000],v=(x,y,z)=>new T.Vector3(x,y,z);
data.forEach(r=>{r.house=r.bedrooms>=4;r.pending=r.status==='待核实';[r.x,r.z]=xy(r);r.c=cats.indexOf(r.category);r.street=r.address.split(',')[0];r.key=r.footprintId||r.id;r.color=colors[r.c];
let m=r.availableISO?[null,Number(r.availableISO.slice(8)),['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(r.availableISO.slice(5,7))-1]]:r.availableDate.match(/(\d+)(?:st|nd|rd|th)?\s+(\w+)\s+(\d+)/);
r.day=m?Number(m[1]):null;r.shortDate=m?(({Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12})[m[2].slice(0,3)]+'月'+r.day+'日'):r.availableDate==='未知'?'日期未知':'随时可住';
r.exact=r.c===0&&r.day>=10;r.approx=r.locationAccuracy==='近似位置';
r.y=r.id==='B013'?3:r.estimatedFloor?Math.min(r.estimatedFloor*3.1,r.buildingHeightM*.96):(r.buildingHeightM||0)*.62+1;});
const catLabel=r=>r.c<3?r.category+' · '+r.shortDate:r.c===4?r.shortDate+' · 偏晚':'日期未知';
const css=r=>'--c:'+r.color+';--bg:'+bg[r.c];
const spec=r=>'<div class="spec">'+['bed','bath','car'].map((k,i)=>'<span title="'+['卧室','卫浴','车位'][i]+'">'+ic(k)+[r.bedrooms,r.bathrooms,r.parking??'—'][i]+'</span>').join('')+'</div>';
const tag=r=>'<span class="tag"><i></i>'+catLabel(r)+'</span>';
const area=r=>r.suburb==='Melbourne'?'Melbourne CBD':r.suburb;
const groupRows=rows=>{let out=new Map;for(const r of rows){if(!out.has(r.key))out.set(r.key,[]);out.get(r.key).push(r)}return out};
let category='',selected=null,rows=[],byB=new Map,W=1,H=1,model,renderer,ground,geometry,ctx2,scene,camera;
let state={x:-34,z:46,az:-.04,pitch:.84,scale:1},motion,frameId=0,ready=false,needsColor=true,markers=new Map;
let allMeshes=[],baseCanvas,hotRanges=new Map,hit=[],prevPin='';
const legendItems=['',...cats],limits=[...new Set(data.map(r=>r.weeklyRentAUD))].sort((a,b)=>a-b);
for(const n of limits)$('#budget').add(new Option('≤ $'+fmt(n),String(n)));

let statusTab='近期可见',exactOnly=false,mode='three';
const channels=['rea','domain','other'],names={rea:'Realestate',domain:'Domain',other:'其他'};
const inspectionLabel={slot:'公开场次',book:'预约入口',request:'需联系中介',none:'未见入口',unknown:'待核实'};
const melClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Melbourne',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function melNow(){
 const o=Object.fromEntries(melClock.formatToParts(new Date).map(p=>[p.type,p.value]));
 return o.year+'-'+o.month+'-'+o.day+'T'+o.hour+':'+o.minute
}
const safeText=x=>String(x||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function sourceName(p,url){
 if(p!=='other')return names[p];
 const site=new URL(url).hostname.replace(/^www\./,'').split('.')[0];
 return ({novusaus:'NOVUS',lucasre:'Lucas',areal:'AReal',ipropertymelbourne:'iProperty',homely:'Homely',ratemyagent:'RateMyAgent',apartmentlivingmelbourne:'Apartment Living',jwc:'JWC',onthehouse:'OnTheHouse',raywhite:'Ray White',barryplant:'Barry Plant',tenantapp:'TenantApp',ereal:'Ereal',tamagold:'Tamagold'})[site]||'其他来源'
}
function readAd(r,p,now){
 const url=r[p+'Url'],day=r[p+'Checked']||'';
 let kind=r[p+'Inspection']||'unknown',note=r[p+'Hint']||'';
 let slots=(r[p+'Times']||'').split(',').filter(t=>t&&t.slice(0,16)>=now).sort();
 if(kind==='slot'&&!slots.length){kind='unknown';note='此前公布的场次已过，需核实新安排。'}
 if(kind!=='slot'&&kind!=='unknown'&&day&&Date.parse(now.slice(0,10))-Date.parse(day)>7*86400000){
   kind='unknown';note='入口信息已超过一周，需重新核实。'
 }
 return {p,url,day,kind,note,slots,name:sourceName(p,url)}
}
const fmtSlot=(s,short=false)=> +s.slice(5,7)+'/'+ +s.slice(8,10)+' '+s.slice(11,16)+(!short&&s.length>16?'–'+s.slice(17):'');
let platform='',clockKey='';
const viewing=$('#viewing');
function refreshAds(){
 const now=melNow();
 if(now===clockKey)return;
 clockKey=now;
 for(const r of data)r.ads=channels.filter(p=>r[p+'Url']&&r[p+'Inspection']!=='redirect').map(p=>readAd(r,p,now))
}
const matchAd=(x,p=platform,s=viewing.value)=>(!p||p===x.p)&&(!s||s===x.kind||(s==='access'&&['slot','book'].includes(x.kind)));
function sourceMatches(r,p=platform,s=viewing.value){return r.ads.length?r.ads.some(x=>matchAd(x,p,s)):!p&&(!s||s==='unknown')}
function orderedAds(r){
 return r.ads.slice().sort((a,b)=>Number(matchAd(b))-Number(matchAd(a))||Number(b.p===platform)-Number(a.p===platform)||channels.indexOf(a.p)-channels.indexOf(b.p))
}
function nextVisit(r){
 return r.ads.filter(x=>matchAd(x)).flatMap(x=>x.slots).sort()[0]||'~'
}
function showAdChips(r){
 if(!r.ads.length)return '<div class="adchips"><small>原广告已跳转 · 入口待核实</small></div>';
 const items=orderedAds(r).filter(x=>matchAd(x));
 return '<div class="adchips">'+items.map(x=>'<span class="admark '+x.p+'" title="'+safeText(x.note)+'"><b>'+x.name+'</b><span class="ik-'+x.kind+'">'+(x.slots.length?fmtSlot(x.slots[0],true)+(x.slots.length>1?' +'+(x.slots.length-1):''):inspectionLabel[x.kind])+'</span></span>').join('')+(items.length<r.ads.length?'<small>另有 '+(r.ads.length-items.length)+' 个来源</small>':'')+'</div>'
}
function showAdDetails(r){
 if(!r.ads.length)return '';
 return '<div class="inspectHead"><b>看房安排</b><span>墨尔本时间 · 点平台打开广告</span></div><div class="adcards">'+orderedAds(r).map(x=>'<a class="adcard '+x.p+'" href="'+safeText(x.url)+'" rel="noopener noreferrer" target="_blank"><span class="adrow"><b>'+x.name+' '+ic('link')+'</b><strong class="ik-'+x.kind+'">'+inspectionLabel[x.kind]+'</strong></span>'+
 (x.slots.length?'<span class="slotgrid">'+x.slots.map(t=>'<span>'+fmtSlot(t)+'</span>').join('')+'</span>':'')+
 '<span class="adhint">'+safeText(x.note)+(x.day&&x.day!==r.checkedOn?' · '+x.day+' 核对':'')+'</span></a>').join('')+'</div>'
}
function extraProof(r){
 return [...new Set([r.url,r.secondaryUrl])].filter(u=>u&&!r.ads.some(x=>x.url===u)).map(u=>{
 const parsed=new URL(u),h=parsed.hostname.replace(/^www\./,'');
 const label=parsed.pathname.startsWith('/rent/')?'区域列表':/property-profile|^\/property\//.test(parsed.pathname)?'物业档案':(/-1\d{8}$/.test(parsed.pathname)&&h==='realestate.com.au'||/-2\d{9}$/.test(parsed.pathname)&&h==='domain.com.au')?'出售资料':'补充资料';
 return ' <a target="_blank" rel="noopener noreferrer" href="'+safeText(u)+'">'+label+'</a>'
 }).join('')
}
function adAction(r){
 const x=orderedAds(r)[0];
 return x?'<a class="link" target="_blank" rel="noopener noreferrer" href="'+safeText(x.url)+'">查看 '+x.name+' 广告 '+ic('link')+'</a>':''
}
function updatePlatformCounts(filtered){
 const subset=filtered.filter(r=>(!statusTab||r.status===statusTab)&&(!category||r.category===category)&&(!exactOnly||r.exact));
 for(let e of $$('.platforms button')){
  e.setAttribute('aria-pressed',String(e.dataset.site===platform));
  e.querySelector('b').textContent=subset.filter(r=>sourceMatches(r,e.dataset.site)).length
 }
 for(let opt of viewing.options){
  opt.dataset.label=opt.dataset.label||opt.textContent;
  opt.textContent=opt.dataset.label+' · '+subset.filter(r=>sourceMatches(r,platform,opt.value)).length
 }
 viewing.parentElement.classList.toggle('on',!!viewing.value)
}
for(let e of $$('.platforms button'))e.onclick=()=>{platform=e.dataset.site;updateList(true)};
viewing.onchange=()=>updateList(true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&clockKey!==melNow()){const current=selected?.id;updateList();if(current&&rows.some(r=>r.id===current))choose(current)}});
const split=r=>r.weeklyRentPerPersonAUD.toLocaleString('en-AU',{minimumFractionDigits:Number.isInteger(r.weeklyRentPerPersonAUD)?0:2});
function changeType(next){
 mode=next;
 for(let el of $$('.types button'))el.setAttribute('aria-pressed',el.dataset.mode===next);
 $('#bath').innerHTML=next==='three'?'<option value="">2 或 3 卫</option><option value="2">3 房 2 卫</option><option value="3">3 房 3 卫</option>':'<option value="">至少 2 卫</option><option value="2">2 卫</option><option value="3">3 卫</option><option value="4">4 卫以上</option>';
 clearFilters(true)
}
for(let el of $$('.types button'))el.onclick=()=>changeType(el.dataset.mode);

const furnishing=r=>({有:'带家具',无:'无家具',部分:'部分家具',可选:'家具可选'}[r.furnished]||'家具未知');
const rank=r=>r.exact?-1:r.c;
const furnishingRank=r=>['有','可选','部分','未知','无'].indexOf(r.furnished);
const priority=(a,b)=>Number(a.pending)-Number(b.pending)||(mode==='house'?furnishingRank(a)-furnishingRank(b):0)||rank(a)-rank(b)||furnishingRank(a)-furnishingRank(b)||(!platform?Number(sourceMatches(b,'rea'))-Number(sourceMatches(a,'rea')):0)||a.weeklyRentAUD-b.weeklyRentAUD||a.id.localeCompare(b.id);
function updateList(fit=false){
 const q=$('#query').value.toLowerCase().replace(/[^a-z0-9]/g,''),a=$('#area').value,b=+$('#budget').value,f=$('#furn').value,n=+$('#bath').value;
 refreshAds();
 const filtered=data.filter(r=>(mode==='all'||(mode==='house')===r.house)&&(!a||r.group===a||r.suburb===a)&&(!n||(n===4?r.bathrooms>=4:r.bathrooms===n))&&(!b||r.weeklyRentAUD<=b)&&(!f||r.furnished===f)&&(!q||(r.address+' '+r.buildingName+' '+area(r)+' '+r.id).toLowerCase().replace(/[^a-z0-9]/g,'').includes(q)));
 updatePlatformCounts(filtered);
 const base=filtered.filter(r=>sourceMatches(r));
 for(let t of $$('.avtabs button')){
 let on=t.dataset.status===statusTab;t.classList.toggle('active',on);t.setAttribute('aria-pressed',on);
 t.querySelector('b').textContent=base.filter(r=>(!t.dataset.status||r.status===t.dataset.status)&&(!category||r.category===category)&&(!exactOnly||r.exact)).length
 }
 const pool=base.filter(r=>!statusTab||r.status===statusTab);
 rows=pool.filter(r=>(!category||r.category===category)&&(!exactOnly||r.exact)).sort((a,b)=>(viewing.value==='slot'?nextVisit(a).localeCompare(nextVisit(b)):0)||priority(a,b));
 byB=groupRows(rows);
 const target=$('#target');target.classList.toggle('active',exactOnly);target.setAttribute('aria-pressed',exactOnly);target.querySelector('strong').textContent=pool.filter(r=>r.exact).length+' 套';
 legend.innerHTML=legendItems.map((c,i)=>'<button data-category="'+c+'" aria-pressed="'+(c===category)+'" class="chip '+(c===category?'active':'')+'" style="--c:'+colors[i-1]+'">'+(c?'<i></i>':'')+(c||'全部')+'<em>'+pool.filter(r=>!c||r.category===c).length+'</em></button>').join('');
 $('#count').innerHTML='<b>'+rows.length+'</b> 套 · '+(exactOnly?'目标日期':(statusTab||'全部线索'))+' <span style="font-size:11px;color:#64797d;margin-left:4px">'+(category||'')+(category?'类':'')+'</span>';
 let hint=mode==='house'?'<div class="houseNote">整套出租 · 至少四卧两卫。四人均摊未含杂费，可入住人数与起租日需中介确认。</div>':'';
 let warning=statusTab==='待核实'?'<div class="listwarning">旧快照、链接未读或平台信息冲突。以下为上次读到的价格与日期，可能已经下架。</div>':'';
 list.innerHTML=hint+warning+(rows.map(r=>'<button class="item" style="'+css(r)+'" data-id="'+r.id+'"><div class="line"><strong>'+r.street+'</strong><span class="price">$'+fmt(r.weeklyRentAUD)+' <small>/周</small></span></div><div class="area">'+area(r)+' '+r.postcode+(r.exact?'<span class="flags exact">目标期内</span>':'')+(r.approx?'<span class="flags">近似位置</span>':'')+(r.isNew?'<span class="flags">新增</span>':'')+'</div><div class="line"><span class="furnBadge '+(r.furnished==='有'?'':'alt')+'">'+furnishing(r)+'</span>'+tag(r)+spec(r)+'</div>'+showAdChips(r)+(r.house?'<div class="split"><span>'+r.propertyLabel+'</span><span>四人均摊 <b>$'+split(r)+'</b> / 人 / 周</span></div>':'')+(r.pending?'<div class="warn">待核实 · '+r.snapshot+'</div>':'')+'</button>').join('')||'<div class="empty">当前筛选下没有房源<br><button id="emptyclear">恢复默认筛选</button></div>');
 list.scrollTop=0;$$('.filters select').forEach(e=>e.parentElement.classList.toggle('on',!!e.value));
 closeDetail();switchLabel();if(fit&&ready)home(false);requestDraw()
}
for(let el of $$('.avtabs button'))el.onclick=()=>{statusTab=el.dataset.status;updateList(true)};
$('#target').onclick=()=>{exactOnly=!exactOnly;category=exactOnly?'甲':'';updateList(true)};
$('#history').onclick=()=>{$('#auditDetail').open=true;$('#about').showModal()};
function switchLabel(){$('#switch').innerHTML=document.body.classList.contains('listmode')?ic('map')+' 地图':ic('list')+' '+rows.length+' 套'}
function setList(x){if(!x)ensureMap();document.body.classList.toggle('listmode',x);switchLabel()}
function clearFilters(keep=false){if(keep!==true){platform='';viewing.value=''}category='';exactOnly=false;statusTab='近期可见';for(let e of $$('.filters select,#query'))e.value='';$('#furn').value=mode==='three'?'有':'';updateList(true)}
$('#clear').onclick=clearFilters;$('#query').oninput=()=>updateList(true);$$('.filters select').forEach(e=>e.onchange=()=>updateList(true));
legend.onclick=e=>{let z=e.target.closest('button');if(z){exactOnly=false;category=z.dataset.category===category?'':z.dataset.category;updateList(true)}};
$('#switch').onclick=()=>setList(!document.body.classList.contains('listmode'));
list.onclick=e=>{let z=e.target.closest('[data-id]');if(z)choose(z.dataset.id,true);if(e.target.id==='emptyclear')clearFilters()};
function closeDetail(){selected=null;detail.hidden=true;detail.innerHTML='';$('.item.selected')?.classList.remove('selected');needsColor=true;requestDraw()}
function choose(id,fromList=false){
 let r=rows.find(e=>e.id===id);if(!r)return;
 setList(false);selected=r;let other=byB.get(r.key).slice().sort((a,b)=>(b.estimatedFloor||0)-(a.estimatedFloor||0));
 $('.item.selected')?.classList.remove('selected');const el=$('.item[data-id="'+id+'"]');el.classList.add('selected');if(!fromList)list.scrollTop=el.offsetTop-list.offsetTop-20;
 detail.hidden=false;detail.style.cssText=css(r);detail.dataset.id=r.id;
 detail.innerHTML='<div class="bar">'+tag(r)+(r.exact?'<span class="flags">目标起租期内</span>':'')+'<button class="oneLink" data-share="one">分享这套</button><button class="close" title="关闭" aria-label="关闭详情">'+ic('x')+'</button></div><h2>'+r.street+'</h2><div class="area">'+area(r)+' VIC '+r.postcode+(r.buildingName?' · '+r.buildingName:'')+'</div><div class="bar"><div class="rent">$'+fmt(r.weeklyRentAUD)+' <small>AUD / 周</small></div>'+spec(r)+'</div>'+
 (r.house?'<div class="sharebox"><span>四人均摊</span><span><b>$'+split(r)+'</b> / 人 / 周</span></div>':'')+
 (other.length>1?'<div class="loc">'+(r.approx?'同一参考轮廓 ':'同楼 ')+other.length+' 套 · 点击切换</div><div class="others">'+other.map(x=>'<button data-id="'+x.id+'" class="'+(x===r?'cur':'')+'" style="'+css(x)+'">'+x.street.split('/')[0]+'</button>').join('')+'</div>':'')+
 showAdDetails(r)+
 '<div class="proof '+(r.pending?'stale':'')+'"><b>'+r.status+'</b>'+r.snapshot+'<br>'+r.statusNote+extraProof(r)+'</div>'+
 '<dl>'+(r.house?'<dt>房型</dt><dd>'+r.propertyLabel+' · '+r.bedrooms+' 卧 '+r.bathrooms+' 卫</dd>':'')+'<dt>可入住</dt><dd>'+r.availableDate+'</dd><dt>家具</dt><dd>'+({有:'带家具',无:'无家具',部分:'部分家具',可选:'家具可选'}[r.furnished]||'未知')+'</dd><dt>中介公司</dt><dd>'+r.agency+'</dd>'+(r.house?'<dt>入住人数</dt><dd>四人同住待确认':'<dt>楼层</dt><dd>'+(r.estimatedFloor?'约 '+r.estimatedFloor+' 层 · 楼层为推算':'未知'))+'</dd></dl>'+
 (r.approx?'<p>近似位置 · '+r.locationNote+'</p>':'')+(r.note?'<p>'+r.note+'</p>':'')+
 '<div class="loc">'+r.locationAccuracy+' · '+r.locationSource+(r.buildingHeightM?'<br>楼高约 '+Math.round(r.buildingHeightM)+' m · '+r.heightSource:'')+'</div><div class="policy">复查于 '+r.checkedOn+' · 状态及起租日以中介确认为准</div>'+adAction(r);
 detail.scrollTop=0;needsColor=true;if(ready)focusOn(r);requestDraw()
}
detail.onclick=e=>{let z=e.target.closest('button');if(!z)return;if(z.dataset.share){shareMap(true);return}if(z.dataset.id)choose(z.dataset.id);else closeDetail()};
document.onkeydown=e=>{if(e.key==='Escape'&&!$('#about').open)closeDetail()};
$('.info').onclick=$('#sources').onclick=()=>$('#about').showModal();$('#about .close').onclick=()=>$('#about').close();
const removals=snapshot.removed;
$('#auditText').textContent='最近更新 '+snapshot.date+'。现有三房 '+data.filter(r=>!r.house).length+' 套、四卧以上 House '+data.filter(r=>r.house).length+' 套。其中 '+data.filter(r=>!r.pending).length+' 套近期可见，'+data.filter(r=>r.pending).length+' 套待核实。';
$('.history').innerHTML=removals.map(r=>'<div><a href="'+safeText(r.url)+'" target="_blank" rel="noopener noreferrer">'+safeText(r.address.split(',')[0])+'</a><small>'+safeText(r.reason)+'</small></div>').join('');
updateList();


// Coordinates are local metres, with positive z pointing south.
const extent=[-3450,-2750,7000,5040];
let outskirts;
function outerMap(){
 const c=document.createElement('canvas');c.width=2640;c.height=3280;
 let g=c.getContext('2d',{alpha:false});g.scale(.2,.2);g.translate(6600,8200);g.fillStyle='#e7eae6';g.fillRect(-6600,-8200,13200,16400);
 function path(r,q){for(let j=0;j<r.length;j+=2)j?g.lineTo(r[j]/q,r[j+1]/q):g.moveTo(r[j]/q,r[j+1]/q)}
 for(let ty of [2,1,0])for(let [k,rr] of model.outerAreas)if(k===ty){g.beginPath();for(let r of rr){path(r,10);g.closePath()}g.fillStyle=['#9ecddd','#bed9bc','#dde3e2'][k];g.fill('evenodd')}
 for(let ty of [3,4]){g.beginPath();for(let [k,r] of model.outerRoads)if(k===ty)path(r,2);g.lineWidth=ty===3?9:13;g.strokeStyle='#fdfefa';g.stroke()}
 let grad=g.createRadialGradient(0,0,2550,0,0,8200);grad.addColorStop(0,'rgba(229,236,234,0)');grad.addColorStop(1,'rgba(229,236,234,.92)');g.fillStyle=grad;g.fillRect(-6600,-8200,13200,16400);
 return c
}
function groundMap(){
 let c=document.createElement('canvas'),res=mobile()?4096:6144;c.width=res;c.height=Math.round(res*extent[3]/extent[2]);let g=c.getContext('2d',{alpha:false}),sc=res/7000;
 g.scale(sc,sc);g.translate(3450,2750);g.fillStyle='#e7eae6';g.fillRect(-3450,-2750,7000,5040);g.lineJoin=g.lineCap='round';
 function path(P,d=10){for(let i=0;i<P.length;i+=2)i?g.lineTo(P[i]/d,P[i+1]/d):g.moveTo(P[i]/d,P[i+1]/d)}
 function poly(rings){g.beginPath();for(let r of rings){path(r);g.closePath()}}
 for(let kind of [2,1,0])for(let [k,r] of model.areas)if(k===kind){poly(r);g.fillStyle=['#91c9df','#b7d6b4','#dfe5e4'][k];g.fill('evenodd');if(!k){g.lineWidth=2.5;g.strokeStyle='#80b8cb';g.stroke()}}
 for(let k of [0,1,2,3,4]){g.beginPath();for(let [s,p] of model.roads)if(s===k)path(p,2);let w=[1.7,1.8,4.2,8,11][k];if(k>1){g.lineWidth=w+2.2;g.strokeStyle='#d3dcdc';g.stroke()}g.lineWidth=w;g.strokeStyle=['#f8f8e9','#b6c2c7','#f6f8f6','#fdfdfc','#fffef7'][k];g.stroke()}
 for(let [h,l,rr] of [...model.buildings,...model.towers]){
  if(l>12)continue;
  let r=rr[0],dx=h*.28,dz=h*.22;
  g.fillStyle=h>40?'rgba(44,70,95,.13)':'rgba(60,75,95,.09)';g.beginPath();
  for(let j=0;j<r.length;j+=2){let n=(j+2)%r.length,x=r[j]/10,z=r[j+1]/10,u=r[n]/10,w=r[n+1]/10;if((u-x)*dz-(w-z)*dx>0)continue;
   g.moveTo(x,z);g.lineTo(x+dx,z+dz);g.lineTo(u+dx,w+dz);g.lineTo(u,w);g.closePath()}
  g.fill();g.save();g.translate(dx,dz);poly(rr);g.fill('evenodd');g.restore()
 }
 return c
}
function build3D(){
 const outside=new T.CanvasTexture(outskirts);outside.colorSpace=T.SRGBColorSpace;
 const base=new T.Mesh(new T.PlaneGeometry(13200,16400),new T.MeshBasicMaterial({map:outside}));base.rotation.x=-Math.PI/2;base.position.y=-1.8;scene.add(base);
 const tex=new T.CanvasTexture(baseCanvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy());
 ground=new T.Mesh(new T.PlaneGeometry(7000,5040),new T.MeshBasicMaterial({map:tex}));ground.rotation.x=-Math.PI/2;ground.position.set(50,-.3,-230);scene.add(ground);
 const vertexShader='attribute vec3 tint;attribute float shade;attribute float wall;varying vec3 col;varying vec2 sw;varying vec3 pos;void main(){col=tint*shade;sw=vec2(wall,position.y);pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const fragmentShader=`varying vec3 col;varying vec2 sw;varying vec3 pos;uniform float focusMode;uniform vec2 center;uniform float fadeDist;
 void main(){vec3 c=col;if(sw.x>0.){float f=fract(sw.y/3.2);float d=fwidth(sw.y);float w=(1.-smoothstep(0.,.18,abs(f-.22)))*(1.-smoothstep(.9,4.5,d)); c*=1.-w*.115;c*=.93+.07*smoothstep(0.,17.,sw.y);}
 float dist=length(pos.xz-center);float veil=focusMode>.5?0.:smoothstep(fadeDist*.65,fadeDist*1.8,dist)*.35;
 gl_FragColor=vec4(mix(c,vec3(.89,.92,.92),veil),1.);}`;
 function make(rows,hot){
 let xyz=[],tint=[],shade=[],wall=[],index=[],edges=[];
 for(let [h,lo,rings,key] of rows){
  const start=xyz.length/3, col=hot?[.62,.7,.75]:h>52?[.835,.873,.895]:[.917,.928,.932],lum=(1-((Math.abs(rings[0][0])%13)*.003));
  let vectors=rings.map(r=>{let p=[];for(let i=0;i<r.length;i+=2)p.push(new T.Vector2(r[i]/10,r[i+1]/10));return p});
  let faces=T.ShapeUtils.triangulateShape(vectors[0],vectors.slice(1));
  function vert(x,y,z,b,m){xyz.push(x,y,z);tint.push(...col);shade.push(b*lum);wall.push(m)}
  for(let ring of vectors)for(let p of ring)vert(p.x,h,p.y,1.04,0);
  for(let f of faces)index.push(start+f[0],start+f[2],start+f[1]);
  for(let ring of vectors)for(let j=0;j<ring.length;j++){
   let p=ring[j],q=ring[(j+1)%ring.length],u=p.x,w=p.y,x=q.x,z=q.y,d=Math.hypot(x-u,z-w)||1,b=.835+(.70*(w-z)+.55*(x-u))/d*.125,idx=xyz.length/3;
   vert(u,lo,w,b,1);vert(x,lo,z,b,1);vert(u,h,w,b+.026,1);vert(x,h,z,b+.026,1);index.push(idx,idx+1,idx+2,idx+1,idx+3,idx+2);
   if(h>32||hot)edges.push(u,h+.15,w,x,h+.15,z)
  }
  if(hot)hotRanges.set(key,[start,xyz.length/3])
 }
 let geom=new T.BufferGeometry();for(let [k,a,d] of [['position',xyz,3],['tint',tint,3],['shade',shade,1],['wall',wall,1]])geom.setAttribute(k,new T.Float32BufferAttribute(a,d));
 geom.setIndex(index);let mat=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{focusMode:{value:hot?1:0},center:{value:new T.Vector2},fadeDist:{value:2400}}});
 let mesh=new T.Mesh(geom,mat);scene.add(mesh);allMeshes.push(mesh);
 let edgeGeo=new T.BufferGeometry();edgeGeo.setAttribute('position',new T.Float32BufferAttribute(edges,3));scene.add(new T.LineSegments(edgeGeo,new T.LineBasicMaterial({color:hot?0xffffff:0x5f7988,transparent:true,opacity:hot?.6:.17})));
 return geom
 }
 make(model.buildings,false);geometry=make(model.towers,true)
}
function tintFor(key){
 let r=byB.get(key)?.[0];if(!r)return [.91,.93,.94];
 let val=selected?.key===key?selected:r, color=val.color.slice(1),c=[0,2,4].map(j=>parseInt(color.slice(j,j+2),16)/255);
 let mix=selected?(selected.key===key?0:.63):(!category&&r.c!==0?.32:.015);
 return c.map((x,i)=>x*(1-mix)+[.94,.95,.95][i]*mix)
}
function recolor(){if(geometry){let a=geometry.attributes.tint;hotRanges.forEach(([l,h],k)=>{let c=tintFor(k);for(let i=l;i<h;i++)a.setXYZ(i,...c)});a.needsUpdate=true}needsColor=false}
function project(x,y,z){
 let {az,pitch,scale}=state,c=Math.cos(az),s=Math.sin(az),dx=x-state.x,dz=z-state.z;
 return [W/2+scale*(c*dx-s*dz),H/2+scale*(Math.sin(pitch)*(s*dx+c*dz)-Math.cos(pitch)*y)]
}
function inv(u,w){let {az,pitch,scale}=state,c=Math.cos(az),s=Math.sin(az),i=u/scale,j=w/(Math.sin(pitch)*scale);return [i*c+j*s,-i*s+j*c]}
function fallback(){
 const c=ctx2,m=state,scale=m.scale,s=Math.sin(m.az),q=Math.cos(m.az),t=Math.sin(m.pitch),d=c.canvas.width/W;
 c.setTransform(d,0,0,d,0,0);c.fillStyle='#e5ecea';c.fillRect(0,0,W,H);
 c.save();c.translate(W/2,H/2);c.transform(scale*q,scale*t*s,-scale*s,scale*t*q,0,0);c.translate(-m.x,-m.z);c.drawImage(outskirts,-6600,-8200,13200,16400);c.drawImage(baseCanvas,...extent);c.restore();
 let visible=[];
 for(let a of model.cache){let [h,l,rr,k]=a,x=rr[0][0]/10,z=rr[0][1]/10,p=project(x,0,z);
 if(p[0]<-250*scale||p[0]>W+250*scale||p[1]<-230*scale||p[1]>H+(h+230)*scale)continue;
 if(h*scale<2&&!k)continue;visible.push([p[1],a])}
 visible.sort((a,b)=>a[0]-b[0]);for(let [, [h,l,rr,k]] of visible){
 let col=k?tintFor(k):[.90,.93,.94];
 const paint=b=>'rgb('+col.map(x=>Math.round(x*b*255)).join(',')+')';
 for(let r of rr){let up=[],bot=[];for(let i=0;i<r.length;i+=2){up.push(project(r[i]/10,h,r[i+1]/10));bot.push(project(r[i]/10,l,r[i+1]/10))}
 for(let i=0;i<up.length;i++){let j=(i+1)%up.length;if(up[j][0]>up[i][0])continue;c.beginPath();c.moveTo(...bot[i]);c.lineTo(...up[i]);c.lineTo(...up[j]);c.lineTo(...bot[j]);c.fillStyle=paint(.8+.08*Math.sin(i*5));c.fill()}
 c.beginPath();for(let p of up)c.lineTo(...p);c.closePath();c.fillStyle=paint(1);c.fill()
 }}
}
function render(){
 if(needsColor)recolor();let {x,z,az,pitch,scale}=state;
 if(renderer){
 let sp=Math.sin(pitch),cp=Math.cos(pitch);
 camera.left=-W/(2*scale);camera.right=-camera.left;camera.top=H/(2*scale);camera.bottom=-camera.top;
 camera.position.set(x+8500*cp*Math.sin(az),8500*sp,z+8500*cp*Math.cos(az));camera.lookAt(x,0,z);camera.updateProjectionMatrix();
 allMeshes.forEach(m=>{m.material.uniforms.center.value.set(x,z);m.material.uniforms.fadeDist.value=Math.max(350,W/scale*.6)});
 renderer.render(scene,camera)
 }else fallback();
 drawOverlay();
 $('#north svg').style.transform='rotate('+az+'rad)';$('#view').textContent=pitch>1.545?'3D':'2D';
 let units=[5,10,20,25,50,100,200,250,500,1000].filter(x=>x*scale<106).pop()||5;$('.scale').innerHTML=units+' m<div style="width:'+Math.round(scale*units)+'px"></div>'
}


const refs=[[-662,490,'Southern Cross','train'],[570,490,'Flinders Street','train'],[219,-436,'Melbourne Central','train'],[403,-646,'RMIT','uni'],[260,-1950,'墨尔本大学','uni']];
const land=[[-870,1065,'雅拉河  Yarra River','river'],[-1745,360,'Victoria Harbour','river'],[1720,-115,'Fitzroy Gardens','nature'],[1018,-1074,'Carlton Gardens','nature'],[-490,-390,'Flagstaff Gardens','nature'],[1310,1220,'Kings Domain','nature'],[-1840,-140,'Docklands'],[640,44,'Melbourne CBD'],[-280,1320,'Southbank'],[-1190,-1060,'West Melbourne'],[2300,-500,'East Melbourne'],[630,-1430,'Carlton']];
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function drawOverlay(){
 const mob=mobile(),sc=state.scale, boxes=[],lab=[],buttons=[],lines=[],outside=(u,w,p=10)=>u<p||u>W-p||w<p||w>H-p;
 function reserve(u,w,a,b,force=false){
  let box=[u-a/2,w-b/2,u+a/2,w+b/2];
  if(!force&&(box[0]<1||box[2]>W-1||box[1]<1||box[3]>H-3||boxes.some(q=>box[0]<q[2]&&box[2]>q[0]&&box[1]<q[3]&&box[3]>q[1])))return false;
  boxes.push(box);return true
 }
 const at=(x,y)=>'left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;';
 reserve(legend.offsetLeft+legend.offsetWidth/2,legend.offsetTop+20,legend.offsetWidth+10,49,true);
 const tool=$('.tools');reserve(tool.offsetLeft+20,tool.offsetTop+tool.offsetHeight/2,52,tool.offsetHeight+8,true);
 if(selected)reserve(detail.offsetLeft+detail.offsetWidth/2,detail.offsetTop+detail.offsetHeight/2,detail.offsetWidth,detail.offsetHeight,true);
 reserve(W-135,H-9,270,19,true);reserve(50,H-48,95,54,true);
 let items=[];
 for(let rr of byB.values()){
  let active=selected?.key===rr[0].key;
  if(active||sc>=1.62)for(let r of rr)items.push({r,active,size:1,rank:r===selected?0:active?1:r.c===0||r.house?2:4+r.c});
  else items.push({r:rr[0],active:false,size:rr.length,rank:rr[0].c===0||rr[0].house?2:4+rr[0].c})
 }
 items.sort((a,b)=>a.rank-b.rank||a.r.weeklyRentAUD-b.r.weeklyRentAUD);
 function mark({r,active,size}){
  let hot=r.c===0&&!selected&&!r.pending,wide=active||hot||(!selected&&r.house)||(!selected&&(category&&sc>.32||sc>1.6)),many=size>1;
  let [u,w]=project(r.x,r.y,r.z);
  if(outside(u,w,-1))return;
  let txt=wide?((active&&r.estimatedFloor?r.estimatedFloor+'F · ':'')+'$'+fmt(r.weeklyRentAUD)):many?size:'';
  let a=wide?((mob&&hot?6.5:7.6)*txt.length+(mob&&hot?17:24)+(many?21:0)+(r.exact?11:0)):many?25:17,b=wide?hot?34:30:many?25:17;
  let delta=active?Math.min(100,Math.max(59,a*.73)):0, opts=active?[[delta,0],[-delta,0]]:[[0,0]];
  if(wide||many||sc>.45)for(let j=1;j<=(active?6:wide?3:1);j++)for(let d of [1,-1])opts.push([delta,j*b*d],[-delta,j*b*d],[d*(a+1),b*(j-1)],[d*(a+1),-b*(j-1)]);
  let pos=opts.find(([i,j])=>reserve(u+i,w+j,a,b));
  if(!pos){if((r===selected&&!outside(u,w,-4))||hot||(r.house&&!selected))pos=[clamp(u,a*.5+4,W-a*.5-5)-u,clamp(w,64,H-29)-w];else return}
  let x=u+pos[0],y=w+pos[1];
  if(pos[0]||pos[1])lines.push('<path d="M'+u+','+w+'L'+x+','+y+'" stroke="'+r.color+'" stroke-width="1.7"/><circle cx="'+u+'" cy="'+w+'" r="3.4" stroke="white" fill="'+r.color+'"/>');
  let tip=safe(r.street+' · $'+fmt(r.weeklyRentAUD)+' / 周'+(many?' · '+(r.approx?'同一参考轮廓 ':'同楼 ')+size+' 套':'')+(r.approx?' · 近似位置':''));
  buttons.push('<button class="pin '+(hot?'hot':wide?'':many?'cluster':'small')+(r.approx?' approx':'')+(r.exact?' fit':'')+(r.pending&&!active?' stale':'')+(selected===r?' selected':'')+'" data-id="'+r.id+'" style="'+at(x,y)+css(r)+';z-index:'+(selected===r?10:active?7:hot?6:1)+';opacity:'+(wide||category?1:selected?.67:.92)+'" title="'+tip+'" aria-label="'+tip+'">'+txt+(wide&&many?'<b>'+size+'</b>':'')+'</button>')
 }
 items.filter(it=>it.rank<3).forEach(mark);
 for(let [x,z,name,k] of refs){
  let [u,w]=project(x,0,z);if(outside(u,w,12))continue;
  let a=(mob?5.7:6.9)*(name==='墨尔本大学'?10:name.length)+26;
  let off=[1,-1].find(d=>reserve(u+d*(a-22)/2,w,a+2,26));
  if(!off&&!reserve(u,w,24,24)&&!mob){for(let dy of [28,-28,54,-54]){off=[1,-1].find(d=>reserve(u+d*(a-22)/2,w+dy,a+2,26));if(off){lines.push('<path d="M'+u+','+w+'v'+dy+'" stroke="#557791" stroke-width="1.6"/>');w+=dy;break}}}if(!off&&mob&&boxes.some(b=>u>=b[0]-7&&u<=b[2]+7&&w>=b[1]-7&&w<=b[3]+7&&b[2]-b[0]>25))continue;
  lab.push('<span class="place '+k+'" style="'+at(u+(off||0)*(a-22)/2,w)+(off===-1?'flex-direction:row-reverse;':'')+'"><b>'+ic(k)+'</b>'+(off?name:'')+'</span>')
 }
 items.filter(it=>it.rank>=3).forEach(mark);
 for(let [x,z,title,kind='district'] of land){let [u,w]=project(x,0,z);if(kind==='district'&&sc>.72)continue;
 if(reserve(u,w,title.length*(kind==='district'?10:7.6),24))lab.push('<span class="'+kind+'" style="'+at(u,w)+'">'+title+'</span>')}
 if(selected){let [xx,yy]=project(selected.x,(selected.buildingHeightM||0)*.5,selected.z);reserve(xx,yy,scaleWidth(),(selected.buildingHeightM||15)*sc*Math.cos(state.pitch)+50,true)}
 function scaleWidth(){return Math.max(44,sc*46)}
 let taken=new Map;
 for(let [x,z,rad,name,importance,length] of model.labels){
  if(sc<.32&&importance<4||sc<.72&&importance<3||length*sc<name.length*5.4)continue;
  let [u,w]=project(x,0,z);if(outside(u,w,20))continue;
  if(taken.has(name)&&Math.hypot(u-taken.get(name)[0],w-taken.get(name)[1])<435)continue;
  let angle=Math.atan2(Math.sin(rad+state.az)*Math.sin(state.pitch),Math.cos(rad+state.az));
  if(Math.cos(angle)<0)angle+=Math.PI;
  let a=Math.abs(Math.cos(angle)),b=Math.abs(Math.sin(angle)),l=name.length*6.1+3;
  if(!reserve(u,w,l*a+19*b+15,l*b+19*a+6))continue;
  taken.set(name,[u,w]);lab.push('<span class="street" style="'+at(u,w)+'transform:translate(-50%,-50%) rotate('+angle+'rad)">'+safe(name)+'</span>')
 }
 labels.innerHTML=lab.join('');pins.innerHTML='<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">'+lines.join('')+'</svg>'+buttons.join('')
}
pins.onclick=e=>{let z=e.target.closest('.pin');if(z)choose(z.dataset.id)};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function requestDraw(){if(ready&&!frameId)frameId=requestAnimationFrame(tick)}
function tick(t){
 frameId=0;if(motion){
  let p=clamp((t-motion.time)/motion.duration,0,1),ease=p*p*(3-2*p);
  for(let k of Object.keys(state))state[k]=motion.from[k]+(motion.to[k]-motion.from[k])*ease;
  if(p>=1)motion=null;else requestDraw()
 }
 render()
}
function fly(to,instant=false,duration=490){
 if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){motion=null;Object.assign(state,to)}
 else motion={from:{...state},to:{...state,...to},duration,time:performance.now()};requestDraw()
}
function overview(){return Math.min(W/4500,H/3000)}
function home(instant,all=false){
 let to={x:-115,z:-83,pitch:.87,az:-.036,scale:overview()};
 const startView=mode==='three'&&statusTab==='近期可见'&&!category&&!exactOnly&&$('#furn').value==='有'&&!$('#query').value&&!$('#area').value&&!$('#budget').value&&!$('#bath').value;
 if(rows.length&&(all||!startView)){
 let xx=rows.map(r=>r.x),zz=rows.map(r=>r.z-r.y*.86),x0=Math.min(...xx),x1=Math.max(...xx),z0=Math.min(...zz),z1=Math.max(...zz);
 Object.assign(to,{x:(x0+x1)*.5,z:(z0+z1)*.5,scale:Math.min(2.4,(W-115)/(x1-x0+100),(H-180)/(.78*(z1-z0)+100))});to.scale=Math.max(.055,to.scale);if(mobile()&&to.scale<.2){to.pitch=1.08;to.scale=Math.min(to.scale*1.035,(H-125)/(z1-z0+180))}
 }
 if(!selected&&startView&&mobile()){if(all){to.pitch=1.11;to.scale=Math.min((W-48)/4960,(H-123)/3560)}else{to.x=-546;to.scale=Math.min(W/3010,H/3220);to.z=-105;to.pitch=1.04}}
 fly(to,instant)
}
const bestView={"w738054850": 0, "w413679967": 0.196, "w265763101": -1.1760000000000002, "w310012490": -2.3520000000000003, "w233484521": 1.764, "w306595602": 0.392, "w46225510": 0.196, "w1238557610": -0.5880000000000001, "w737413985": -0.98, "w431585659": -0.196, "w62007079": -0.392, "w737711379": 0.196, "w1528778320": 1.1760000000000002, "X0010010": 1.372, "r20411945-14": 0, "w16361430": 0.5880000000000001, "w307228633": 1.568, "w726574014": 0.196, "w293946739": -1.1760000000000002, "w52494774": 0.98, "w273249546": 0.196, "w306595612": 1.372, "w16157901": -0.98, "w245924502": -0.392, "w52494631": 1.372, "w335143708": 0.784, "w326172387": -0.784, "w306604132": 0, "w168117466": 0.784, "w306595610": 0.98, "w310012485": 0.196, "w1238557609": -2.156, "w390215549": -0.784, "w584174639": 0.196, "X0003210": -0.392, "r20411945-36": 0, "w306604133": 0.392, "w306594187": 1.764, "w306474048": 0, "w306597948": 0, "w412003164": 0.196, "w565147195": 0.196, "w219393605": 1.1760000000000002, "w720126098": 0, "X0011601": 1.568, "w296368687": 0, "w315149997": 0, "w1225839767": 0, "w306671833": 0, "w13309546": 0, "w154296960": -0.196, "X0008410": 0, "w612482274": -0.196, "w1058416314": 0, "w1218032921": 0, "w31152559": 0.5880000000000001, "w503895550": 0, "w331461269": -1.96, "w331459276": 0.196, "w358006974": 0, "w306809159": 0, "w511020418": 0, "w1225839766": 0.196, "w1225839764": 1.568, "w835651982": 0, "w1011588456": 1.372, "w154296933": 0.392, "w273389770-70": 0, "w654147062": -1.372, "w13309509": 0, "w710589384": -0.196, "w710439001": 0.5880000000000001, "w306674392": 0, "w273389763": 0, "w106475322": -0.784, "w795507730": 0, "w45442781": 0, "w1235311519": -0.392, "X000275": 0, "w306631092": 0, "w272730141": -0.392, "w1507403839": 0, "w1507403840": 0, "X0014017": 0.196, "w710589375": 0, "w1485148549": 0, "w1498379389": -0.392, "w228166898": 0, "w821682350": 0, "r16455075": 0, "w1016736810": 1.96, "w321362713": 0.98, "w286984316": 0.392, "w321367259": 0, "w51714429": 1.372};
function focusOn(r,instant=false){
 let narrow=mobile()&&innerHeight>550;
 let pitch=r.house?.93:.76,az=({B071:-1.00,B072:-1.20,B073:-1.72,B074:1.12,B075:.61})[r.id]??bestView[r.key]??0,free=narrow?W-47:Math.max(86,detail.offsetLeft),ht=narrow?detail.offsetTop:H;
 az+=Math.round((state.az-az)/(Math.PI*2))*Math.PI*2;
 let height=r.buildingHeightM||0;
 let scale=Math.min(mobile()?2.75:3.95,Math.max(.57,(ht-(mobile()?75:128))/(height*.76+84)),Math.max(1.24,free/120));
 if(r.house)scale=clamp(Math.min(free/54,(ht-67)/39),2.2,8.5);
 const u=(free/2-W/2)/scale,scrY=narrow?Math.max(80,ht*.5+21):H*.50;
 let w=((scrY-H/2)/scale+Math.cos(pitch)*height*.51)/Math.sin(pitch);
 fly({x:r.x-u*Math.cos(az)-w*Math.sin(az),z:r.z+u*Math.sin(az)-w*Math.cos(az),scale,az,pitch},instant)
}
function zoom(f,x=W/2,y=H/2){
 motion=null;let [dx,dz]=inv(x-W/2,y-H/2);state.scale=clamp(state.scale*f,overview()*.75,9);
 let [i,j]=inv(x-W/2,y-H/2);state.x+=dx-i;state.z+=dz-j;requestDraw()
}
$('#home').onclick=()=>{closeDetail();home(false,true)};
function orient(change){
 let before=state,target={...state,...change};if(selected){
 let [u,w]=project(selected.x,selected.y,selected.z);state=target;let [x,y]=project(selected.x,selected.y,selected.z),[dx,dz]=inv(x-u,y-w);target.x+=dx;target.z+=dz;state=before
 }fly(target)
}
$('#north').onclick=()=>orient({az:Math.round(state.az/(Math.PI*2))*Math.PI*2});
$('#view').onclick=()=>orient({pitch:state.pitch>1.545?.84:Math.PI/2});
$('#tilt').onclick=()=>orient({pitch:state.pitch>.98?.84:state.pitch>.65?.52:1.17});
function zoomButton(f){if(!selected)return zoom(f);let [u,w]=project(selected.x,selected.y,selected.z);zoom(f,u,w)}
$('#plus').onclick=()=>zoomButton(1.45);$('#minus').onclick=()=>zoomButton(1/1.45);
$('#left').onclick=()=>orient({az:state.az-.38});$('#right').onclick=()=>orient({az:state.az+.38});
function controls(el){
 let touches=new Map,dragged=false;
 const pos=e=>{let rect=el.getBoundingClientRect();return[e.clientX-rect.left,e.clientY-rect.top]};
 el.oncontextmenu=e=>e.preventDefault();
 el.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0017,-.55,.55)),...pos(e))};
 el.ondblclick=e=>zoom(1.7,...pos(e));
 el.onpointerdown=e=>{motion=null;el.setPointerCapture(e.pointerId);touches.set(e.pointerId,pos(e));dragged=touches.size>1};
 el.onpointermove=e=>{
  if(!touches.has(e.pointerId))return;
  let [x,y]=pos(e),[u,w]=touches.get(e.pointerId),dx=x-u,dy=y-w;touches.set(e.pointerId,[x,y]);dragged=true;
  if(touches.size===1&&(e.buttons===2||e.shiftKey)){
   state.az+=dx*.007;state.pitch=clamp(state.pitch+dy*.005,.4,Math.PI/2)
  }else{
   if(touches.size===2){
    let [a,b]=Array.from(touches.entries()).find(([k])=>k!==e.pointerId)[1],d=Math.hypot(x-a,y-b),d0=Math.hypot(u-a,w-b);
    if(d>12&&d0>12){let ang=Math.atan2(y-b,x-a)-Math.atan2(w-b,u-a);state.az+=Math.atan2(Math.sin(ang),Math.cos(ang));zoom(d/d0,(x+a)/2,(y+b)/2)}
    dx*=.5;dy*=.5
   }
   let [i,j]=inv(dx,dy);state.x=clamp(state.x-i,-3400,3500);state.z=clamp(state.z-j,-2700,2250)
  }
  requestDraw()
 };
 el.onpointerup=e=>{touches.delete(e.pointerId);if(!dragged&&e.button===0)closeDetail()};
 el.onpointercancel=el.onlostpointercapture=e=>touches.delete(e.pointerId)
}
async function start(){
 const lib=window.THREE?Promise.resolve():new Promise((resolve,reject)=>{
 const js=document.createElement('script');js.src='./three.min.js';js.onload=resolve;js.onerror=reject;document.head.append(js)
 });
 const region=fetch('./melbourne-geo.json').then(x=>{if(!x.ok)throw Error('Map unavailable');return x.json()});
 [model]=await Promise.all([region,lib]);T=window.THREE;
 const highlightedBuildings=new Map(data.filter(r=>Number.isInteger(r.mapBuildingIndex)).map(r=>[r.mapBuildingIndex,r.footprintId]));
 model.buildings=model.buildings.filter((b,i)=>{
  if(!highlightedBuildings.has(i))return true;
  model.towers.push([...b,highlightedBuildings.get(i)]);
  return false;
 });
 let canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
 if(gl){renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});renderer.setPixelRatio(Math.min(mobile()?1.5:1.85,Math.max(1.15,devicePixelRatio)));renderer.setClearColor(0xe5ecea);scene=new T.Scene;camera=new T.OrthographicCamera(-1,1,1,-1,.1,20000)}
 outskirts=outerMap();baseCanvas=groundMap();
 if(renderer)build3D();else{Object.defineProperty(model,'cache',{value:model.buildings.concat(model.towers)});ctx2=canvas.getContext('2d')}
 map.prepend(canvas);controls(canvas);
 function resize(){
  W=map.clientWidth;H=map.clientHeight;
  if(renderer)renderer.setSize(W,H,false);else{canvas.width=W*1.4;canvas.height=H*1.4}
  canvas.style.width=W+'px';canvas.style.height=H+'px';ready=true;if(selected)focusOn(selected,true);else home(true)
 }
 resize();window.addEventListener('resize',resize);$('#wait').hidden=true
}
let started=false;
function ensureMap(){
 if(started)return;
 started=true;
 start().catch(()=>{
   started=false;
   $('#wait').innerHTML='<div>地图暂时无法加载，仍可筛选房源。<br><button type="button" id="retryMap">重试加载</button></div>';
   $('#retryMap').onclick=()=>{$('#wait').textContent='正在构建墨尔本街区…';ensureMap()}
 })
}
function linkFor(onlyOne){
 const u=new URL('./',location.href),p=u.searchParams;
 if(onlyOne&&selected){p.set('id',selected.id);return u.href}
 if(mode!=='three')p.set('type',mode);
 if(statusTab!=='近期可见')p.set('status',statusTab?'check':'all');
 if(platform)p.set('site',platform);
 if(viewing.value)p.set('visit',viewing.value);
 if(exactOnly)p.set('window','1');else if(category)p.set('month',String(cats.indexOf(category)));
 for(const k of ['budget','area','furn','bath','query']){
  let value=$('#'+k).value;
  if(k==='furn'){if(value!==(mode==='three'?'有':''))p.set(k,value||'all')}
  else if(value)p.set(k,value.slice(0,90))
 }
 if(!document.body.classList.contains('listmode')&&mobile())p.set('map','1');
 return u.href
}
function shareMap(one){
 const u=linkFor(one),box=$('#shareBox');
 $('#shareTitle').textContent=one?'分享这套房':'分享筛选结果';
 $('#shareDesc').textContent=one?selected.street+' · '+area(selected):'当前 '+rows.length+' 套。对方可以继续筛选，房源会随清单更新。';
 $('#shareURL').value=u;$('#copyNow').textContent='复制链接';
 $('#copyNow').onclick=async()=>{
   try{await navigator.clipboard.writeText(u);$('#copyNow').textContent='已复制，可以粘贴到微信'}
   catch{$('#shareURL').select();$('#shareURL').setSelectionRange(0,u.length);$('#copyNow').textContent='请长按选中的链接复制'}
 };
 $('#justThis').hidden=!selected||one;
 $('#justThis').onclick=()=>shareMap(true);
 if(!box.open)box.showModal()
}
$('#shareClose').onclick=()=>$('#shareBox').close();
$('#shareFilter').onclick=()=>shareMap(false);
function restoreLink(){
 const params=new URLSearchParams(location.search),id=params.get('id');
 const one=data.find(r=>r.id===id);
 if(one){
  changeType('all');statusTab='';updateList();choose(one.id);
  return
 }
 if(['house','all'].includes(params.get('type')))changeType(params.get('type'));
 if(params.get('status')==='check')statusTab='待核实';
 if(params.get('status')==='all')statusTab='';
 if(channels.includes(params.get('site')))platform=params.get('site');
 if(params.has('visit'))viewing.value=params.get('visit');
 if(params.get('window')==='1'){exactOnly=true;category='甲'}
 else if(params.has('month')&&/^[0-4]$/.test(params.get('month')))category=cats[+params.get('month')];
 for(const k of ['budget','area','furn','bath','query']){
  if(!params.has(k))continue;
  const el=$('#'+k),arg=params.get(k).slice(0,90);
  if(k==='query'){el.value=arg;continue}
  if(k==='budget'&&/^\d{1,5}$/.test(arg)&&Number(arg)>0&&!limits.includes(+arg))el.add(new Option('≤ $'+fmt(+arg),arg));
  if(k==='furn'&&arg==='all')el.value='';
  else if(Array.from(el.options).some(o=>o.value===arg))el.value=arg
 }
 updateList();
 if(id&&!one){const old=removals.find(r=>r.id===id);$('#list').insertAdjacentHTML('afterbegin','<div class="listwarning">'+(old?'这套已移出清单。'+safeText(old.reason):'暂时找不到该编号，以下是其他房源。')+'</div>')}
 setList(mobile()&&params.get('map')!=='1')
}
restoreLink();
window.addEventListener('resize',()=>{if(!mobile())ensureMap()});

}
loadRentals().catch(()=>{
 document.querySelector('#list').innerHTML='<div class="listwarning" role="alert">暂时读不到清单。请检查网络后重试，或<a href="https://github.com/binng907/melbourne-rent-map/blob/main/LISTINGS.md">查看房源索引</a>。<p><button id="retryListings">重新加载</button></p></div>';
 document.querySelector('#retryListings').onclick=()=>location.reload();
});
