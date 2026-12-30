window.TAROT_API='https://guide.arcana1999.workers.dev/ask';
function followUp(cards){
 const trigger=document.createElement('button')
 trigger.className='neutral';trigger.textContent='继续追问';trigger.setAttribute('aria-haspopup','dialog')
 inside.querySelector('.controls').prepend(trigger)
 const d=document.createElement('dialog')
 d.className='follow';d.setAttribute('aria-label','继续追问')
 d.innerHTML='<header><strong>继续追问</strong><button aria-label="返回解读">返回解读 ×</button></header><div class="thread" aria-live="polite"></div><div class="ask"><div class="topics"></div><div class="targets"></div><div class="choices"></div><small>按原牌与正逆位解读 · 不另抽牌 · 关闭本次解读后清空</small></div>'
 const find=s=>d.querySelector(s),thread=find('.thread'),three=cards.length===3
 let v=0,k=three?1:0
 
 const prompts=['我忽略了什么？','下一步可以怎么做？','怎样判断有进展？','正逆位有何区别？']
 function choices(selector,labels,selected,run){
 const box=find(selector);box.replaceChildren()
 labels.forEach((label,i)=>{const b=document.createElement('button');b.textContent=label
 if(selected!==null)b.setAttribute('aria-pressed',i===selected)
 b.onclick=()=>run(i);box.append(b)})
 }
 function refresh(){
 choices('.topics',views,v,i=>{v=i;refresh()})
 choices('.targets',cards.map((c,i)=>(three?positions[i]+' · ':'')+deck[c.id][1]),k,i=>{k=i;refresh()})
 choices('.choices',three?[...prompts,'这三张牌有什么联系？']:prompts,null,i=>{input.value=three&&i===4?'这三张牌有什么联系？':prompts[i];input.focus()})
 }
 const history=[]
 const form=document.createElement('form')
 form.innerHTML='<textarea rows="2" maxlength="400" required aria-label="输入追问" placeholder="例如：我想换工作，但担心重蹈覆辙，牌里有什么提醒？"></textarea><button>发送</button>'
 const input=form.querySelector('textarea'),send=form.querySelector('button'),status=find('small')
 status.textContent='发送后将提交牌阵、问题及近四轮对话给 DeepSeek，请勿填写隐私。仅供娱乐。'
 status.before(form)
 const add=(label,text)=>{
 const article=document.createElement('article'),tag=document.createElement('strong'),body=document.createElement('p')
 tag.textContent=label;body.textContent=text;article.append(tag,body);thread.append(article);thread.scrollTop=thread.scrollHeight;return body
 }
 let controller
 form.onsubmit=async e=>{
 e.preventDefault()
 const question=input.value.trim()
 if(!question||send.disabled)return
 if(!window.TAROT_API){status.textContent='DeepSeek 追问尚未开通，问题未发送。';return}
 const title=views[v]+' · '+(three?positions[k]+' · ':'')+namesFor(cards[k])
 if(!thread.childElementCount)thread.textContent=''
 add('你 ｜ '+title,question)
 const output=add('贝丽尔 · AI 解读','正在解读…')
 controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),35000)
 send.disabled=input.disabled=true
 try{
 const r=await fetch(window.TAROT_API||'/ask',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({cards:cards.map(({id,rev})=>({id,rev})),focus:k,topic:v,question,history})})
 if(!r.ok)throw Error(String(r.status))
 const {answer}=await r.json()
 if(typeof answer!=='string'||!answer.trim())throw Error()
 output.textContent=answer
 history.push({q:title+' '+question,a:answer.slice(0,1500)})
 if(history.length>4)history.shift()
 input.value=''
 }catch(err){output.textContent=err.message==='429'?'追问太快，请稍后重试。':'暂时无法连接 AI。问题已保留，可稍后重新发送。'}
 finally{clearTimeout(timer);send.disabled=input.disabled=false;thread.scrollTop=output.parentElement.offsetTop-thread.offsetTop}
 }
 modal.addEventListener('close',()=>controller?.abort(),{once:true})
 find('header button').onclick=()=>d.close()
 trigger.onclick=()=>{
 const view=[...inside.querySelectorAll('.views button')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
 const target=[...inside.querySelectorAll('.oracle')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
 if(three){if(view>=0)v=view;k=target>=0?target:1}
 if(!thread.childElementCount)thread.textContent='想再了解哪一点？直接输入你的问题，或选一个提示修改后发送。'
 refresh();document.body.append(d);d.showModal()
 }
 d.onclose=()=>{d.remove();trigger.focus()}
 modal.addEventListener('close',()=>d.remove(),{once:true})
}



