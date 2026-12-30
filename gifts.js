function complete(id){return tiers.every((_,t)=>owned(id,t)>0)}
function skin(id,t){return complete(id)?saved.skins?.[id]??t:t}
function badge(id,t){return skin(id,t)===t?'':' · 展示'+tiers[skin(id,t)]}
function cardOptions(id,t){
 const full=complete(id)
 $('#inside .versions').insertAdjacentHTML('afterend',`<div class="gifting"><label>抽牌外观 <select id="skin" ${full?'':'disabled'}><option value="-1">${full?'跟随实际品阶':'集齐四阶后开启'}</option>${tiers.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')}</select></label></div>`)
 $('#skin').value=full?saved.skins?.[id]??-1:-1
 $('#skin').onchange=e=>{
  load()
  if(!complete(id))return modal.close()
  saved.skins??={}
  if(+e.target.value<0)delete saved.skins[id]
  else saved.skins[id]=+e.target.value
  save()
 }

}
