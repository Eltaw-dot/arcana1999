function parseGuest(s){
 const ok=x=>{if(!x)throw Error('存档格式不正确或版本不兼容')},num=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n,obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 ok(s?.format==='arcana1999-v1'&&Object.prototype.hasOwnProperty.call(scenes,s.scene)&&typeof s.scene==='string')
 const {counts,skins={},history,pity={misses:0,plain:0}}=s.data
 ok(obj(counts)&&obj(skins)&&Array.isArray(history)&&history.length<=50&&num(pity.misses,89)&&num(pity.plain,9))
 for(const [k,v] of Object.entries(counts))ok(/^([0-9]|1\d|2[01])-[0-3]$/.test(k)&&num(v,1e9)&&v)
 for(const [k,v] of Object.entries(skins))ok(/^(\d|1\d|2[01])$/.test(k)&&num(v,3)&&[0,1,2,3].every(t=>counts[k+'-'+t]))
 function card({id,tier,rev,at}){ok(num(id,21)&&num(tier,3)&&num(rev,1)&&num(at,8640000000000000));return {id,tier,rev,at}}
 return {format:s.format,scene:s.scene,data:{counts,skins,pity:{plain:pity.plain,misses:pity.misses},history:history.map(r=>{
 if(!r.cards)return card(r)
 ok(num(r.at,8640000000000000)&&Array.isArray(r.cards)&&r.cards.length===3&&new Set(r.cards.map(c=>c.id)).size===3)
 return {at:r.at,cards:r.cards.map(card)}
 })}}
}
function guestStart(){
 const undo=key+'.previous',snapshot=()=>{load();return parseGuest({format:'arcana1999-v1',scene:document.body.dataset.scene,data:saved})}
 const credit='<p class="credit">《重返未来：1999》非官方同人作品 · 非商业用途<br>角色及原画版权归深蓝互动及相应权利人所有。占卜仅供娱乐。</p>'
 $('#forge').insertAdjacentHTML('afterend',' <button class="neutral" id="backup">游客存档</button>')
 $('#backup').onclick=()=>{
 show('<div class="help guest"><div class="kicker">ARCHIVE</div><h2 id="dialogTitle">游客存档</h2><p>收藏、保底、牌面偏好、背景和最近 50 条记录保存在当前浏览器。清理网站数据或更换浏览器前，请先导出。存档含占卜记录，请妥善保管。</p><div class="controls"><button class="gold" id="out">导出存档</button><button class="neutral" id="infile">导入文件</button><button class="neutral" id="undo" hidden>恢复上次导入前的存档</button></div><input type="file" hidden accept=".json,application/json" id="file"><p role="status" id="msg"></p><button class="gold" id="applySave" hidden>确认替换当前存档</button></div>')
 const msg=$('#msg'),apply=$('#applySave'),file=$('#file')
 $('#out').onclick=()=>{try{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.download='幕外愚者-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{msg.textContent='导出失败，请检查浏览器存储权限。'}}
 function review(raw){
 const s=parseGuest(JSON.parse(raw)),n=Object.values(s.data.counts).reduce((a,b)=>a+b,0)
 msg.textContent='即将导入 '+n+' 张牌和 '+s.data.history.length+' 条记录。会覆盖当前进度，并在本机保留替换前的备份。'
 apply.hidden=false;apply.onclick=()=>{
 try{localStorage.setItem(undo,JSON.stringify(snapshot()));localStorage.setItem(key,JSON.stringify(s.data))}
 catch{msg.textContent='无法写入，请检查存储空间和权限。';return}
 saved=s.data;temporary=false;setScene(s.scene)
 try{localStorage.setItem(sceneryKey,document.body.dataset.scene)}catch{}
 startRound();collection();historyList();modal.close();notify('游客存档已恢复')
 }}
 try{$('#undo').hidden=!localStorage.getItem(undo)}catch{}
 $('#undo').onclick=()=>{apply.hidden=true;try{review(localStorage.getItem(undo))}catch{msg.textContent='备份不可用'}}
 $('#infile').onclick=()=>{apply.hidden=true;file.value='';file.click()}
 file.onchange=async()=>{const f=file.files[0];if(!f)return;try{if(f.size>500000)throw Error();review(await f.text())}catch{msg.textContent='文件无效，请选择本网站导出的 JSON 存档。'}}
 }
 $('#help').addEventListener('click',()=>inside.insertAdjacentHTML('beforeend',credit))
 try{if(location.hash||localStorage.getItem(key+'.intro')||saved.history.length)return}catch{return}
 show('<div class="help guest"><div class="kicker">PROLOGUE</div><h2 id="dialogTitle">21又1：幕外愚者</h2><p>在心里留一个问题。选一张牌，读此刻的提示，或依次抽三张，回看过去、现在与未来。</p><p>抽完可切换解读主题，也能把结果保存成图片。想留下收集进度，请到「收藏册」导出游客存档。</p><button class="gold" id="beginGuest">揭开帷幕</button>'+credit+'</div>')
 $('#beginGuest').onclick=()=>modal.close()
 modal.addEventListener('close',()=>{try{localStorage.setItem(key+'.intro','1')}catch{}},{once:true})
}
addEventListener('DOMContentLoaded',guestStart)
function addPoster(cards){followUp(cards);
 const button=document.createElement('button');button.className='neutral';button.textContent='生成分享图';inside.querySelector('.controls').append(button)
 button.onclick=async()=>{
 button.disabled=true
 try{
 const trio=cards.length===3,imgs=[...inside.querySelectorAll(trio?'.oracle img':'.art img')]
 const lines=[...inside.querySelectorAll(trio?'#story h3,#story p,#story strong,#story .key':'.key,.meaning,.tip')].map(e=>e.textContent)
 await Promise.all(imgs.map(im=>im.decode()))
 if(!button.isConnected||!modal.open)return
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=1080;c.font='34px serif'
 const rows=[]
 for(const line of lines){
 let row=''
 for(const ch of line){if(c.measureText(row+ch).width>900){rows.push(row);row=''}row+=ch}
 rows.push(row,'')}
 const h=canvas.height=1050+rows.length*49
 const g=c.createLinearGradient(0,0,940,h);g.addColorStop(0,'#283744');g.addColorStop(.52,'#161624');g.addColorStop(1,'#102a30');c.fillStyle=g;c.fillRect(0,0,1080,h)
 c.fillStyle='#eddda637';for(let i=0;i<430;i++)c.fillRect((i*327.1)%1080,i*i*2.57%h,2,2)
 c.strokeStyle='#b89b69';for(const a of [32,40])c.strokeRect(a,a,1080-2*a,h-2*a)
 function label(t,x,y,size,color='#ebd299'){c.font=size+'px serif';c.fillStyle=color;c.textAlign='center';c.fillText(t,x,y,940)}
 label('✧   21又1 · 幕外愚者   ✧',540,112,42)
 cards.forEach(({id,rev,tier},i)=>{
 const x=trio?230+i*310:540,im=imgs[i],k=Math.min((trio?302:540)/im.naturalWidth,540/im.naturalHeight)
 c.save();c.translate(x,418);if(rev)c.rotate(Math.PI);c.scale(k,k);c.drawImage(im,-im.naturalWidth/2,-im.naturalHeight/2);c.restore()
 label((trio?['过去','现在','未来'][i]+' · ':'')+deck[id][1],x,740,35)
 label((rev?'逆位':'正位')+' · '+tiers[tier],x,792,29,'#d6cfc4')
 })
 rows.forEach((r,i)=>label(r,540,885+i*49,34,i?'#f4eee0':'#ebd299'))
 label('非官方同人  ·  原画归原权利人所有  ·  仅供娱乐',540,h-115,25)
 label(location.host+location.pathname,540,h-73,24)
 const img=new Image();img.alt='本次占卜分享图';img.src=canvas.toDataURL('image/png')
 const d=document.createElement('dialog');d.className='poster';d.setAttribute('aria-label','保存分享图')
 d.innerHTML='<button class="neutral">返回解读</button>　<a download="幕外愚者.png">保存图片</a><p>手机可长按图片保存</p>'
 d.querySelector('a').href=img.src;d.querySelector('button').onclick=()=>d.close();d.append(img);document.body.append(d);d.onclose=()=>d.remove();d.showModal()
 }catch{button.textContent='图片加载失败，点击重试'}finally{button.disabled=false}
 }
}
for(const id of [0,5,10,14,19])editions.set(id,{style:'etching',trim:'鎏金星图'})
function etching(id,tier){
 const tint=({0:'#417f86',5:'#985043',10:'#50559a',14:'#397793',19:'#bd6428'})[id],ink=tier?'#f1cf86':'#fffaf0'
 const radial=(n,path)=>Array.from({length:n},(_,i)=>'<path transform="rotate('+360*i/n+' 110 180)" d="'+path+'"/>').join('')
 return `<defs><radialGradient id="sky"><stop stop-color="${tint}"/><stop offset="1" stop-color="#101523"/></radialGradient></defs>
 <rect width="220" height="380" rx="9" fill="url(#sky)" stroke="${ink}" stroke-width="7"/>
 <g stroke="${ink}" fill="none" stroke-width=".6">${radial(24,'M110 103Q155 90 110 80Q65 90 110 103Z')}
 ${radial(12,'M110 108L113 86L110 74L107 86Z')}
 ${tier>=2?radial(8,'M110 119Q152 136 110 148Q68 136 110 119Z'):''}
 <circle cx="110" cy="180" r="55" fill="#111a2b" fill-opacity=".8"/>
 ${Array.from({length:75},(_,i)=>'<circle cx="'+(25+i*71%170)+'" cy="'+(69+i*i*17%216)+'" r=".5"/>').join('')}</g>`
}

