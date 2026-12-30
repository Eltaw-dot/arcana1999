const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icons = {
  landscape:'<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="M3 18L9 13L12 16L17 10L22 16"/>',
  gallery:'<path d="M7 3H20V21H7ZM4 6L1 18L4 19"/><path d="M13.5 7L14.8 10.8L18 12L14.8 13.2L13.5 17L12.2 13.2L9 12L12.2 10.8Z"/>',
  stars:'<path d="M10 3Q10 13 2 14Q10 14 11 22Q12 14 19 13Q11 12 10 3ZM18 1Q18 6 14 6Q18 6 18 10Q18 6 22 6Q18 6 18 1Z"/>',
  book:'<path d="M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21M5 8L9 9M15 9L19 8"/>',
  clock:'<path d="M3 10A9 9 0 1 1 4 17M2 5L3 11L8 9M12 7V13L16 15"/>',
  help:'<circle cx="12" cy="12" r="9.3"/><path d="M9 9A3 3 0 1 1 13.5 11.6Q12 12.4 12 14M12 17V17.4"/>',
  mute:'<path d="M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10"/>',
  sound:'<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18"/>',
  spark:'<path fill="currentColor" stroke="none" d="M12 0Q13 11 21 12Q13 13 12 24Q11 13 3 12Q11 11 12 0Z"/>',
  shuffle:'<path d="M3 6H6C11 6 13 18 18 18H22M3 18H6Q8 18 10 15M14 9Q16 6 18 6H22M19 3L22 6L19 9M19 15L22 18L19 21"/>',
  close:'<path d="M5 5L19 19M5 19L19 5"/>'
};
const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[key]+'</svg>';
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rand=n=>Math.floor(Math.random()*n);
$('#motes').innerHTML=repeat(64,i=>`<i style="width:${i%3+1}px;height:${i%3+1}px;left:${rand(100)}%;top:${rand(110)}%;animation-delay:-${Math.random()*8}s"></i>`);
$('#wheel').innerHTML=`<svg viewBox="0 0 700 700" fill="none" stroke="#dbc487">
<circle cx="350" cy="350" r="344"/><circle cx="350" cy="350" r="322"/><circle cx="350" cy="350" r="279"/>
${repeat(180,i=>`<path transform="rotate(${2*i} 350 350)" d="M350 6v${i%5?6:18}"/>`)}
${repeat(12,i=>`<g transform="rotate(${30*i} 350 350)"><path d="M350 26L629 350 350 674 71 350Z" stroke-opacity=".45"/><path d="M350 33l6 16-6 16-6-16Z" fill="#d7b16e"/></g>`)}
</svg>`;

let audio,enabled=false;
function rustle(length=.18){
  if(!enabled) return;
  try{
    audio ||= new AudioContext();
    if(audio.state==='suspended') audio.resume();
    const count=Math.round(audio.sampleRate*length), buf=audio.createBuffer(1,count,audio.sampleRate), samples=buf.getChannelData(0);
    let prev=0;
    for(let i=0;i<count;i++) {
      const x=i/count;
      prev=.79*prev+.21*(2*Math.random()-1);
      samples[i]=prev*.45*Math.sin(x*Math.PI)*(length>.3?Math.pow(Math.cos(x*26),4):1);
    }
    const node=audio.createBufferSource();
    node.buffer=buf; node.connect(audio.destination); node.start();
  }catch{notify('此浏览器不支持音效')}
}
$('#sound').onclick=()=>{
  enabled=!enabled;
  $('#sound i').innerHTML=icon(enabled?'sound':'mute');
  $('#sound').setAttribute('aria-pressed',enabled);
  $('#sound').setAttribute('aria-label',$('#sound').title=enabled?'关闭音效':'开启音效');
  rustle();
};
let noticeTimer;
function notify(msg){
  clearTimeout(noticeTimer);
  $('#toast').textContent=msg;$('#toast').classList.add('show');
  noticeTimer=setTimeout(()=>$('#toast').classList.remove('show'),1800);
}

const key='hourglass.tarot.v1';
let saved={counts:{},history:[]},temporary=false;
function load(){
  if(temporary)return;
  try{
    const s=JSON.parse(localStorage.getItem(key));
    if(s?.counts && Array.isArray(s.history))saved=s;
  }catch{temporary=true}
}
load();
function save(){
  for(const k in saved.counts)if(!saved.counts[k])delete saved.counts[k];
  for(const i in saved.skins)if(!complete(i))delete saved.skins[i];
  try{localStorage.setItem(key,JSON.stringify(saved))}
  catch{temporary=true}
}
const fan=$('#fan'),modal=$('#modal'),inside=$('#inside');
let hand=[],busy=false,filter=-1,amount=3,picks=[];
function deal(){
  const ids=deck.map((_,i)=>i);
  hand=Array.from({length:9},()=>ids.splice(rand(ids.length),1)[0]);
}
fan.innerHTML=repeat(9,i=>`<button aria-label="抽取第 ${i+1} 张牌" class="pick" style="--x:${i-4};--abs:${Math.abs(i-4)};--d:${(i-4)**2}"><span></span></button>`);
const cards=$$('.pick');
cards.forEach((btn,i)=>btn.onclick=()=>draw(i));
const pause=ms=>new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms));
function lock(b){
  busy=b;
  fan.classList.toggle('busy',b);
  $('#shuffle').disabled=$('#random').disabled=b;
  $$('#modes button').forEach(el=>el.disabled=b);
}
function updatePrompt(){
  const three=amount===3;
  $('#draw').classList.toggle('three',three);
  $('#draw h1').textContent=three?'时光三幕':'独幕占卜';
  $('#prompt').textContent=three?['幕布将启。默念一个问题，依次抽取三张牌。','第一幕留给过去。请抽取代表现在的牌。','终幕尚未写定。请抽取代表未来的牌。'][picks.length]:'幕外的愚者在等你。想好问题，选一张牌。';
  $('#positions').hidden=!three;
  $('#positions').innerHTML=positions.map((label,k)=>`<span class="${k<picks.length?'filled':k===picks.length?'next':''}"><i></i>${label}</span>`).join('');
  $('#random').innerHTML='<i>'+icon('spark')+'</i>'+(three?'抽取'+positions[picks.length]:'随机抽牌')+'<i>'+icon('spark')+'</i>';
  $('#shuffle').innerHTML='<i>'+icon('shuffle')+'</i>'+(picks.length?'重新开始':'重新洗牌');
  $$('#modes button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.count===amount));
}
function startRound(){
  picks=[];deal();updatePrompt();
  cards.forEach(c=>{c.classList.remove('taken');c.disabled=false});
}
$$('#modes button').forEach(b=>b.onclick=()=>{
  if(busy||amount===+b.dataset.count)return;
  amount=+b.dataset.count;rustle();startRound();
});
startRound();
$('#shuffle').onclick=async()=>{
  if(busy)return;
  lock(true);rustle(.7);
  fan.classList.add('stack');
  await pause(470);startRound();fan.classList.remove('stack');
  await pause(470);lock(false);
};
$('#random').onclick=()=>{
  const available=cards.map((c,i)=>i).filter(i=>!cards[i].disabled && (!matchMedia('(max-width:620px)').matches || (i>0&&i<8)));
  return draw(available[rand(available.length)]);
};
async function draw(i){
  if(busy||modal.open||cards[i].disabled)return;
  lock(true);
  cards[i].classList.add('chosen');rustle();
  const reveal=document.body.dataset.scene==='beryl'&&picks.length+1===amount;
  if(reveal)flash(document.body);
  await pause(reveal?465:370);
  if(!$('#draw').hidden && !modal.open){
    const entry={id:hand[i],rev:rand(2),at:Date.now()};
    picks.push(entry);
    if(picks.length<amount){
      cards[i].disabled=true;cards[i].classList.add('taken');
      updatePrompt();
    }else{
      load();
      saved.pity??={misses:0,plain:0};
      for(const chosen of picks){
        chosen.tier=tierRoll(saved.pity);
        const code=chosen.id+'-'+chosen.tier;
        saved.counts[code]=(saved.counts[code]||0)+1;
      }
      const record=amount===3?{at:entry.at,cards:picks}:entry;
      saved.history.unshift(record); saved.history=saved.history.slice(0,50);
      save();startRound();
      if(record.cards)spreadResult(record,true);
      else reading(record,'new');
      if(reveal)modal.animate([{opacity:0,filter:'brightness(2)'},{opacity:1,filter:'brightness(1)'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:480});
    }
  }
  cards[i].classList.remove('chosen');lock(false);
}
const symbols=[
'M110 141L110 216M83 209Q110 222 137 209M110 160Q82 160 87 143Q96 129 110 160Q124 129 133 143Q138 160 110 160',
'M82 188C49 148 111 149 135 176C172 218 113 215 86 185C66 164 83 140 110 178S160 201 147 173',
'M129 138A48 48 0 1 0 147 212A44 44 0 0 1 129 138',
'M86 211L75 159 97 177 110 146 123 177 145 159 134 211ZM86 199H134',
'M110 139V222M88 166H132M79 223H141M84 213H136M90 181H130L125 208H95Z',
'M110 142V220M85 162H135M92 181H128M101 146H119M96 219H124',
'M110 217C97 199 64 182 76 160Q89 140 110 165Q131 140 144 160C156 182 123 199 110 217Z',
'M75 180H145M110 145V215M85 155L135 205M135 155L85 205M145 180A35 35 0 1 1 75 180A35 35 0 1 1 145 180Z',
'M81 181L91 144L110 161L129 144L139 181L110 220ZM95 181L103 184M125 181L117 184M104 196L110 201L116 196Z',
'M86 163H134L129 215H91ZM82 163L110 142L138 163M87 217H133M110 174L118 190L110 205L102 190Z',
'M152 180A42 42 0 1 1 68 180A42 42 0 1 1 152 180ZM110 141L120 171L149 180L120 189L110 219L100 189L71 180L100 171Z',
'M110 140V216M88 217H132M75 155H145M83 155L66 189H100ZM137 155L120 189H154ZM66 189Q83 211 100 189M120 189Q137 211 154 189',
'M76 145H144M110 145V175L87 158L110 145M110 175V199M84 180L110 191L136 180M120 212A10 10 0 1 0 100 212A10 10 0 1 0 120 212',
'M89 215L129 147M82 143Q138 139 150 182Q112 147 82 143ZM74 219H146',
'M78 146H142Q144 184 110 187Q76 184 78 146ZM110 187V217M89 218H131M85 162H135',
'M75 151L145 151L110 218ZM110 139L76 198H144ZM90 141L81 128M130 141L139 128',
'M83 215L90 170H130L137 215ZM110 178L101 195L117 190L108 215M85 152L79 133L99 143L110 128L120 143L141 133L135 152Z',
'M110 133L120 168L155 180L120 192L110 227L100 192L65 180L100 168ZM81 151L139 209M139 151L81 209',
'M119 138A43 43 0 1 0 149 201A43 43 0 0 1 119 138ZM132 151L135 165L148 168L135 171L132 185L129 171L116 168L129 165Z',
'M136 180A26 26 0 1 1 84 180A26 26 0 1 1 136 180ZM110 137V148M110 212V223M67 180H78M142 180H153M80 150L88 158M132 202L140 210M80 210L88 202M132 158L140 150',
'M85 160H135L120 182V215H100V182ZM93 215H127M110 130V147M78 136L89 149M142 136L131 149',
'M150 180A40 40 0 1 1 70 180A40 40 0 1 1 150 180ZM110 140Q72 180 110 220Q148 180 110 140ZM70 180H150M78 158Q110 170 142 158M78 202Q110 190 142 202'
];
function face(id,tier,rev=0){
  const custom=artwork[id+'-'+tier];
  if(custom){
    const edition=editions.get(id);
    const overhang=edition&&tier>=2;
    return `<span aria-hidden="true" class="face artwork ${edition.style} tier${tier} ${rev?'reversed':''} ${overhang?'extended':''}"><span class="print" style="--picture:url('${custom}');${overhang?edition.frame:''}"><img alt="" src="${custom}"></span></span>`;
  }
  const d=deck[id],color=['#dac8a6','#ade1df','#efd280','#fff3d6'][tier];
  const plate=`<svg xmlns="http://www.w3.org/2000/svg" width="660" height="1140" viewBox="0 0 220 380" preserveAspectRatio="none">${etching(id,tier)}
  <g stroke="${color}" fill="none">
  <rect x="2" y="2" width="216" height="376" stroke-width="4" rx="9"/>
  <rect x="10" y="10" width="200" height="360" rx="5"/>
  <path d="M10 60L60 10M160 10L210 60M10 320L60 370M160 370L210 320M23 65V315H197V65Z"/>
  <ellipse cx="110" cy="180" rx="76" ry="106"/>
  ${repeat(48,i=>`<path d="M110 117V${i%3?109:101}" transform="rotate(${7.5*i} 110 180)"/>`)}
  <circle cx="110" cy="180" r="59"/>
  <path d="${symbols[id]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M65 293L110 265L155 293M110 252L116 265L110 278L104 265Z"/>
  </g><g fill="${color}" text-anchor="middle" font-family="Georgia,serif">
  <text x="110" y="48" font-size="24">${d[0]}</text>
  <text x="110" y="305" font-size="14" letter-spacing="2">${d[2].toUpperCase()}</text>
  <text x="110" y="348" font-size="21" letter-spacing="3">${d[1]}</text>
  </g></svg>`;
  return `<span aria-hidden="true" class="face tier${tier} ${rev?'reversed':''}"><img alt="" class="plate" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(plate)}"></span>`;
}
const owned=(id,t)=>saved.counts[id+'-'+t]||0;
function show(html){
  modal.classList.toggle('wide',html.includes('class="spread-result"'));
  inside.innerHTML=html;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function reading(entry,mode){
  const {id,tier,rev}=entry,d=deck[id],offset=rev?6:3;
  const fresh=mode==='new',album=mode==='album';
  const label=temporary?'仅本次可见':fresh?(owned(id,tier)===1?'首次收录':'已收入收藏册'):album?'已收集':'往幕回放';
  show(`<div class="reading tier${tier}">
  <div class="art">${face(id,fresh?skin(id,tier):tier,rev)}</div>
  <div><div class="eyebrow">${tiers[tier]} · ${label}${fresh?badge(id,tier):""} × ${owned(id,tier)}</div>
  <h2 id="dialogTitle">${d[1]}<span>${rev?'逆位':'正位'}</span></h2>
  <div class="key">${d[offset]}</div>
  <p class="meaning">${d[offset+1]}</p>
  <p class="tip">✧　${d[offset+2]}</p>
  ${album?`<div class="versions">${tiers.map((t,j)=>`<button data-tier="${j}" aria-pressed="${tier===j}" ${owned(id,j)?'':'disabled'}>${t}</button>`).join('')}</div>`:''}
  <div class="controls">${fresh?'<button class="gold" id="again">再抽一次</button><button class="neutral" id="album">查看收藏</button>':
  `<button class="neutral" id="other">查看${rev?'正':'逆'}位</button><button class="gold" id="back">返回${album?'收藏':'记录'}</button>`}</div>
  </div></div>`);
  if(album)cardOptions(id,tier);else addPoster([entry]);
  if(fresh){
    $('#again').onclick=()=>{modal.close();$('#shuffle').click()};
    $('#album').onclick=()=>{modal.close();filter=-1;location.hash='collection'};
  }else{
    $('#back').onclick=()=>modal.close();
    $('#other').onclick=()=>reading({...entry,rev:1-rev},mode);
    $$('[data-tier]').forEach(btn=>btn.onclick=()=>reading({...entry,tier:+btn.dataset.tier},mode));
  }
}
$('#modal .close').onclick=()=>modal.close();
modal.onclick=e=>{
  if(e.target!==modal)return;
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) modal.close();
};
const sceneryKey='hourglass.scenery.v1';
const needed=5;
const scenes={beryl:"于已知之隙",morpankh:'行至摩卢旁卡',london:'伦敦暮色'};
function setScene(id){
  if(id==='beryl'&&deck.reduce((n,_,i)=>n+owned(i,3),0)<needed)id='london';
  document.body.dataset.scene=Object.prototype.hasOwnProperty.call(scenes,id)?id:'london';
}
try{setScene(localStorage.getItem(sceneryKey))}catch{setScene('london')}
addEventListener('storage',e=>{if(e.key===sceneryKey)setScene(e.newValue)});
$('#scenery').onclick=()=>{
  if(busy)return;
  load();
  const n=glints();
  show(`<div class="scenes"><div class="kicker">SCENERY</div><h2 id="dialogTitle">占卜背景</h2>
  <div class="premium"><i></i><section><strong>于已知之隙</strong><p>闪卡 ${Math.min(n,needed)} / ${needed}　${n>=needed?'已解锁':'集齐 5 张免费解锁'}</p><small>重复、兑换均计入，不消耗闪卡</small><div><button id="tryCrystal">动效预览</button><button data-land="beryl" ${n<needed?'disabled':''}>${n<needed?'未解锁':document.body.dataset.scene==='beryl'?'使用中':'使用背景'}</button></div></section></div>
  <div>${Object.entries(scenes).filter(([id])=>id!=='beryl').map(([id,name])=>`<button data-land="${id}" aria-pressed="${document.body.dataset.scene===id}"><i></i>${name}</button>`).join('')}</div></div>`);
  $('#tryCrystal').onclick=previewCrystal;
  $$('[data-land]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.land;
    setScene(id);modal.close();
    try{localStorage.setItem(sceneryKey,id);notify('已切换至「'+scenes[id]+'」')}catch{notify('背景仅本次有效')}
  });
};
function probabilityPanel(){
  const {misses=0,plain=0}=saved.pity||{};
  const {high,foil}=chances(saved.pity);
  const rates=[(1000-high)*80/985,(1000-high)*18.5/985,high*(100-foil)/1000,high*foil/1000];
  return `<section class="pity"><strong>下一抽 · 典藏及以上 ${high/10}%</strong>
  <div class="odds">${tiers.map((t,i)=>`<span class="tier${i}">${t}<br>${+rates[i].toFixed(2)}%</span>`).join('')}</div>
  <p>连续未出典藏及以上　${misses} 抽<br>连续未升级的典藏　${plain} / 9 张</p>
  <strong>${foil===100?'下次抽中典藏必定升级为闪卡':'抽中典藏后，有 10% 的概率升级为闪卡'}</strong></section>`;
}
$('#help').onclick=()=>show(`<div class="help">
<div class="kicker"><b></b> GUIDE <b></b></div><h2 id="dialogTitle">观演指南</h2>
<p>二十一张牌登台，还有一位愚者站在幕外。司辰，这一回，你想问时间什么？</p><p><strong>独幕占卜</strong>　点选牌背或让系统随机抽牌。每轮从 22 张大阿尔卡那中发牌，正逆位机会相同。</p>
<p><strong>时光三幕</strong>　想好一个问题与时间范围，依次抽三张牌，途中不放回。左侧看过去的影响，中间看当前的处境，右侧看延续这一方向的可能趋势。你仍能改变接下来的选择。</p>
<p>三张抽齐后一起翻开并收藏，记作一次占卜。中途切换牌阵或重新开始会放弃未完成的选择。解读时点选领域或牌面即可切换视角。</p>
<p><strong>卡面收藏</strong>　每次抽到的牌都会自动收藏。每张牌有四个等级，共 88 种卡面。正逆位共用同一卡面，等级不影响牌意。</p>
${probabilityPanel()}
<p><strong>典藏保底</strong>　基础概率为普通 80%、稀有 18.5%、典藏及以上 1.5%。连续 50 抽未出典藏及以上，第 51 抽起每抽增加 2.5 个百分点，普通与稀有按原比例下调。最迟第 90 抽必出，抽到典藏或闪卡后重置。</p>
<p><strong>闪卡保底</strong>　连续 9 张典藏未升级，第 10 张典藏必为闪卡。获得闪卡后重新累计，普通与稀有不打断进度。</p>
<p>两种牌阵共享保底。三牌抽齐后按顺序逐张结算，放弃未完成的牌阵不计次数。进度随收藏保存在当前浏览器。</p>
<p>收藏册默认展示已获得的最高等级。点开已收集的牌可以切换版本，所有卡面可在炼金工坊逐级兑换，自选目标。</p>
<small>数据仅保存在当前浏览器，清除网站数据会重置收藏。解读仅供娱乐与自我探索。</small></div>`);
function collection(){
  const total=Object.values(saved.counts).filter(n=>n>0).length;
  const n=deck.filter((_,i)=>owned(i,filter)).length;
  $('#progress').textContent=filter<0?'已收集 '+total+' / 88 种卡面':tiers[filter]+' · 已收集 '+n+' / 22 种卡面';
  $('#filters').innerHTML=['全部',...tiers].map((t,i)=>`<button aria-pressed="${filter===i-1}">${t}</button>`).join('');
  $$('#filters button').forEach((b,i)=>b.onclick=()=>{filter=i-1;collection()});
  $('#grid').innerHTML=deck.map((d,id)=>{
    const tier=filter<0?[3,2,1,0].find(t=>owned(id,t)):filter;
    const count=owned(id,tier);
    return `<button class="tile" data-grade="${tier}" ${count?'':'disabled'}>${count?face(id,tier):'<span class="back"></span>'}<span>${d[1]}</span><small>${count?tiers[tier]+' × '+count:'未收集'}</small></button>`;
  }).join('');
  $$('.tile').forEach((b,id)=>b.onclick=()=>reading({id,tier:+b.dataset.grade,rev:0},'album'));
}
function historyList(){
  $('#log').innerHTML=saved.history.map(({id,tier,rev,at,cards})=>{
    const date=new Date(at).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
    if(cards)return `<button class="row"><span class="mini">${cards.map(c=>face(c.id,c.tier,c.rev)).join('')}</span><div><strong>时光三幕 · 三牌</strong><small>${cards.map(c=>deck[c.id][1]+(c.rev?'（逆）':'（正）')).join(' ')}</small></div><time>${date}</time></button>`;
    return `<button class="row">${face(id,tier,rev)}<div><strong>${deck[id][1]} · ${rev?'逆位':'正位'}</strong><small>${tiers[tier]}　${deck[id][rev?6:3]}</small></div><time>${date}</time></button>`;
  }).join('')||'<div class="empty"><p>剧场尚未开幕，第一幕由你落笔。</p><button class="gold" id="begin">去抽牌</button></div>';
  $$('.row').forEach((b,i)=>b.onclick=()=>{const record=saved.history[i];record.cards?spreadResult(record,false):reading(record,'history')});
  if($('#begin'))$('#begin').onclick=()=>location.hash='draw';
}
function navigate(){
  const hash=location.hash.slice(1),page=['collection','history'].includes(hash)?hash:'draw';
  modal.close();
  document.body.classList.toggle('inner',page!=='draw');
  $$('main>section').forEach(s=>s.hidden=s.id!==page);
  $$('nav a').forEach(a=>a.dataset.page===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  load();
  if(page==='collection')collection();
  if(page==='history')historyList();
  window.scrollTo(0,0);
}
addEventListener('hashchange',navigate);
addEventListener('storage',e=>{if(e.key===key&&!modal.open)navigate()});
navigate();
if(temporary)notify('浏览器存储不可用，收藏仅本次有效');

// 独立的预览只改变展示状态，不调用抽取和存档流程。
const gallery=$('#gallery');
let variant=3, upsideDown=false, paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let subject=editions.keys().next().value;
$('#subjects').innerHTML=[...editions.keys()].sort((a,b)=>a-b).map(id=>`<button data-subject="${id}">${deck[id][1]}</button>`).join('');
function selectSubject(id){
  subject=id;
  const [number,name,english]=deck[id];
  gallery.dataset.style=editions.get(id).style;
  $('#previewTitle').textContent=name;
  $('#arcanaName').textContent=number+' · '+english.toUpperCase();
  $$('#subjects button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.subject===id));
  $('#variants').innerHTML=tiers.map((tier,i)=>`<button aria-label="预览${name}·${tier}">${face(id,i)}<span>${tier}</span></button>`).join('');
  $$('#variants button').forEach((b,i)=>b.onclick=()=>{variant=i;paintPreview()});
  paintPreview();
}
$$('#subjects button').forEach(b=>b.onclick=()=>selectSubject(+b.dataset.subject));
function paintPreview(){
  $('#exhibit').innerHTML=face(subject,variant,+upsideDown);
  $('#edition').textContent=tiers[variant]+' · '+['白色哑光',editions.get(subject).trim,subject!=null&&editions.get(subject).style==='etching'?'星纹浮雕':'立体破框','动态流光'][variant];
  $$('#variants button').forEach((b,i)=>b.setAttribute('aria-pressed',i===variant));
  $('#orientation').textContent=upsideDown?'查看正位':'查看逆位';
  $('#motion').hidden=variant!==3;
  updateMotion();
}
function updateMotion(){
  gallery.classList.toggle('paused',paused);
  $('#motion').textContent=paused?'播放流光':'暂停流光';
}
$('#motion').onclick=()=>{paused=!paused;updateMotion()};
$('#orientation').onclick=()=>{upsideDown=!upsideDown;paintPreview()};
function previewCard(){
  variant=3;upsideDown=false;selectSubject(subject);gallery.showModal();gallery.scrollTop=0;
}
$('#previewCard').onclick=previewCard;
$('#gallery .close').onclick=()=>gallery.close();
$('#toDraw').onclick=()=>{gallery.close();if($('#draw').hidden)location.hash='draw'};
gallery.onclick=e=>{if(e.target===gallery)gallery.close()};
if(location.hash==='#preview'){
  try{
    if(location.hash==='#preview'||!localStorage.getItem('hourglass.gallery.preview.v2')){
      previewCard();localStorage.setItem('hourglass.gallery.preview.v2','1');
    }
  }catch{if(!gallery.open)previewCard()}
}


const costs=[8,12,8];

$('#forge').onclick=()=>workshop();
function workshop(t=0,warning=''){
  load();
  const cost=costs[t], stock=deck.map((_,i)=>owned(i,t));
  const total=stock.reduce((a,b)=>a+b,0), used=stock.map(()=>0);
  let target=deck.findIndex((_,i)=>!owned(i,t+1));
  if(target<0)target=0;
  show(`<div class="lab"><div class="kicker">ALCHEMY</div><h2 id="dialogTitle">炼金工坊</h2>
  <div class="recipes">${costs.map((n,i)=>`<button aria-pressed="${i===t}">${tiers[i]} × ${n}<br>换${tiers[i+1]} × 1</button>`).join('')}</div>
  <p>同品阶可混合使用，仅剩一张也可使用，用完后该卡面会从收藏中移除。兑换不影响抽牌保底。</p>
  <div class="bench"><div><div class="supply">可用 ${total} 张<button id="fill">自动选取</button></div>
  <div id="stock">${stock.map((n,i)=>n?`<div data-stock="${i}"><span>${deck[i][1]} × ${n}</span><button aria-label="减少${deck[i][1]}">−</button><b>0</b><button aria-label="增加${deck[i][1]}">＋</button></div>`:'').join('')||'<p>暂无'+tiers[t]+'卡</p>'}</div></div>
  <div id="circle" aria-live="polite"></div>
  <div><div id="reward"></div><select aria-label="选择兑换目标" id="target">${deck.map(([num,name],i)=>`<option value="${i}">${num} · ${name}（${owned(i,t+1)?'已有':'未收集'}）</option>`).join('')}</select></div></div>
  <p id="summary" aria-live="polite"></p><button class="gold" id="convert">核对兑换</button></div>`);
  const sum=()=>used.reduce((a,b)=>a+b,0);
  const rows=$$('#stock [data-stock]');
  function sync(){
    const n=sum();
    $('#circle').textContent=n+' / '+cost;
    $('#convert').disabled=n!==cost;
    $('#fill').disabled=!total;
    $('#fill').textContent=n?'清空选择':'自动选取';
    $('#summary').textContent=warning||(total<cost?'还缺 '+(cost-total)+' 张'+tiers[t]+'卡':'选取 '+cost+' 张'+tiers[t]+'卡，换取一张'+tiers[t+1]+'卡');
    rows.forEach(row=>{
      const i=+row.dataset.stock;
      row.querySelector('b').textContent=used[i];
      row.children[1].disabled=!used[i];
      row.children[3].disabled=n===cost||used[i]>=stock[i];
    });
  }
  $$('.recipes button').forEach((b,i)=>b.onclick=()=>workshop(i));
  rows.forEach(row=>[1,3].forEach(k=>row.children[k].onclick=()=>{used[row.dataset.stock]+=k-2;sync()}));
  $('#fill').onclick=()=>{
    let left=sum()?0:cost;
    stock.forEach((n,i)=>{used[i]=Math.min(n,left);left-=used[i]});
    sync();
  };
  $('#target').value=target;
  $('#target').onchange=()=>{target=+$('#target').value;$('#reward').innerHTML=face(target,t+1)};
  $('#target').onchange();sync();
  $('#convert').onclick=()=>{
    if(sum()!==cost)return;
    const details=used.map((n,i)=>n?deck[i][1]+' × '+n:'').filter(Boolean).join('、');
    const name=deck[target][1]+' · '+tiers[t+1];
    show(`<div class="lab"><h2 id="dialogTitle">确认兑换</h2><p>消耗 ${cost} 张${tiers[t]}卡</p><p>${details}</p><h3>获得 ${name} × 1</h3><p>兑换后无法撤销。${used.some((n,i)=>n&&n===owned(i,t))?"本次会用掉部分卡面的最后一张。":""}</p><div class="recipes"><button id="cancelTrade">取消</button><button id="confirmTrade">确认炼成</button></div></div>`);
    $('#cancelTrade').onclick=()=>workshop(t);
    $('#confirmTrade').onclick=e=>{
      e.currentTarget.disabled=true;
      load();
      if(used.some((n,i)=>n&&owned(i,t)<n))return workshop(t,'库存已变化，请重新选择。');
      used.forEach((n,i)=>{if(n)saved.counts[i+'-'+t]-=n});
      saved.counts[target+'-'+(t+1)]=owned(target,t+1)+1;
      save();filter=-1;collection();
      show(`<div class="lab done"><h2 id="dialogTitle">炼成 · ${name}</h2><div id="reward">${face(target,t+1)}</div><p>已收录 × ${owned(target,t+1)}${temporary?' · 仅本次有效':''}</p><div class="recipes"><button id="finishTrade">返回收藏册</button><button id="moreTrade">继续兑换</button></div></div>`);
      $('#finishTrade').onclick=()=>modal.close();
      $('#moreTrade').onclick=()=>workshop(t);
    };
  };
}
