/* ===== lançamento: abertura no escuro, vídeo da câmera e preço revelado ===== */
(function(){
  'use strict';
  var html=document.documentElement,pdf=html.classList.contains('pdf'),cel=function(){return html.classList.contains('cel');};
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,direto=/[?&]direto/.test(location.search);

  /* abertura: display apagado, três perguntas, a placa acende. Um clique pula */
  (function(){
    var sec=$('.capa'),ps=$$('.cp-film p',sec),tms=[];
    if(pdf||cel()||calmo||direto||!sec.classList.contains('ativa')||/#([2-9]|1\d)/.test(location.hash))return;
    sec.classList.add('abre');html.dataset.virada='1';
    function acende(){tms.forEach(clearTimeout);tms=[];if(!sec.classList.contains('abre'))return;sec.classList.remove('abre');sec.classList.add('acende');delete html.dataset.virada;ps.forEach(function(p){p.className='';});}
    ps.forEach(function(p,i){tms.push(setTimeout(function(){p.className='on';},700+i*2500),setTimeout(function(){p.className='foi';},2850+i*2500));});
    tms.push(setTimeout(acende,700+ps.length*2500+500));
    window.__filme=function(){if(!sec.classList.contains('abre')||!sec.classList.contains('ativa'))return false;acende();return true;};
    sec.addEventListener('click',window.__filme);
    new MutationObserver(function(){if(!sec.classList.contains('ativa'))acende();}).observe(sec,{attributes:true,attributeFilter:['class']});
  })();

  /* vídeo da câmera: os números acompanham o que o sistema mediu. Trechos com a mão no produto, em segundos */
  $$('.visao').forEach(function(sec){
    var v=$('video',sec),li=$$('.vi-p li',sec),bar=$('.vi-b',sec),M=[[.2,1.92],[7.28,10.16],[12.56,13.36]],DUR=18.4,raf=0,tm=0,vis=false,on=false;
    M.forEach(function(m){var u=document.createElement('u');u.style.left=m[0]/DUR*100+'%';bar.appendChild(u);m.u=u;});
    function n1(x){return x.toFixed(1).replace('.',',');}
    function pinta(t,fase){var k=0,s=0;M.forEach(function(m){if(t>=m[0]){k++;s+=Math.min(t,m[1]+.04)-m[0];}m.u.style.width=Math.max(0,Math.min(t,m[1])-m[0])/DUR*100+'%';});var liga=t>=2.7;
      $('#viT').textContent=liga?n1(t):'0,0';$('#viM').textContent=liga?k:0;$('#viV').textContent=liga&&k===1?'vez':'vezes';$('#viS').textContent=liga?n1(s):'0,0';
      bar.style.setProperty('--p',(liga?Math.min(100,t/DUR*100):0)+'%');sec.classList.toggle('le',liga);li.forEach(function(x,j){x.classList.toggle('on',fase==='tudo'||j===fase);});}
    if(pdf){var im=new Image();im.src=v.dataset.pdf;im.alt='';v.replaceWith(im);pinta(DUR,'tudo');return;}
    function toca(){clearTimeout(tm);sec.classList.remove('some');try{v.currentTime=0;}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){});}
    function p(){raf=requestAnimationFrame(p);if(sec.classList.contains('some'))return;var t=v.currentTime;pinta(t,t<2.2?0:1);}
    v.addEventListener('ended',function(){pinta(DUR,2);sec.classList.add('some');tm=setTimeout(function(){if(on)toca();},5200);});
    function chk(){var a=sec.classList.contains('ativa')||(cel()&&vis);if(a===on)return;on=a;if(a){toca();p();}else{v.pause();clearTimeout(tm);cancelAnimationFrame(raf);}}
    new MutationObserver(chk).observe(sec,{attributes:true,attributeFilter:['class']});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;chk();},{threshold:.25}).observe(sec);
    chk();
  });

  /* preço: enquanto a camada escura está na frente, o menu fica claro */
  $$('.rv').forEach(function(r){var sec=r.closest('.tela');if(pdf)return;
    function chk(){if(sec.classList.contains('ativa')||sec.classList.contains('visivel'))html.dataset.fundo=$('.p2',r).classList.contains('on')?'amarelo':'escuro';}
    var o=new MutationObserver(chk);o.observe(sec,{attributes:true,attributeFilter:['class']});$$('.passo',r).forEach(function(x){o.observe(x,{attributes:true,attributeFilter:['class']});});
    r.addEventListener('click',function(e){e.stopPropagation();if(!cel())window.__avanca();});});
})();
