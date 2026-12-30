function glints(){return deck.reduce((n,_,i)=>n+owned(i,3),0)}
function prism(container){
  container.innerHTML=repeat(18,i=>'<i style="left:'+((i*37+5)%99)+'%;top:'+((i*53+12)%98)+'%;--size:'+(7+i%5*4)+'px;animation-delay:-'+i*1.73+'s"></i>');
}
function flash(el){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const beam=document.createElement('div');
  beam.className='beam';el.append(beam);
  setTimeout(()=>beam.remove(),1100);
}
const demo=document.createElement('dialog');
demo.id='demo';demo.setAttribute('aria-label','于已知之隙 · 动效预览');
document.body.append(demo);
function previewCrystal(){
  modal.close();
  demo.innerHTML='<div class="cosmos"></div><div class="hoverDeck">'+fan.innerHTML+'</div><div class="sample"><small>✧　高级背景预览　✧</small><h2>于已知之隙</h2><p>试抽不计入收藏、记录或保底</p><button class="gold">试抽一张</button><button class="neutral">退出预览</button></div>';
  prism(demo.querySelector('.cosmos'));
  const choices=[...demo.querySelectorAll('.pick')];
  const test=demo.querySelector('.gold');
  function play(){
    if(test.disabled)return;
    test.disabled=true;
    demo.querySelector('.sampleCard')?.remove();
    flash(demo);
    const stage=demo.querySelector('.hoverDeck');
    setTimeout(()=>{
      if(!stage.isConnected||!demo.open)return;
      stage.hidden=true;
      stage.insertAdjacentHTML('afterend','<div class="sampleCard">'+face(17,3)+'</div>');
      test.textContent='重播光效';test.disabled=false;
    },360);
  }
  choices.forEach(b=>{b.disabled=false;b.className='pick';b.onclick=play});
  test.onclick=()=>{demo.querySelector('.hoverDeck').hidden=false;play()};
  demo.querySelector('.neutral').onclick=()=>demo.close();
  demo.showModal();
}
demo.onclose=()=>$('#scenery').click();
const artLayer=document.createElement('div');
artLayer.className='cosmos';$('.scene').append(artLayer);prism(artLayer);
