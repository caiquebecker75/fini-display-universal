/* ===== interações da Fini: quadros, 3D com escolha do modelo, vídeos ===== */
(function(){
  'use strict';
  var html=document.documentElement,pdf=html.classList.contains('pdf'),cel=function(){return html.classList.contains('cel');};
  var qs=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  function vendo(sec,liga,desliga){
    var on=false,vis=false;
    function chk(){var a=sec.classList.contains('ativa')||(cel()&&vis);if(a&&!on){on=true;liga();}else if(!a&&on){on=false;desliga&&desliga();}}
    new MutationObserver(chk).observe(sec,{attributes:true,attributeFilter:['class']});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;chk();},{threshold:.2}).observe(sec);
    chk();
  }
  var CORES=['#FE2E7A','#19A9E5','#8A1FA0','#FF5FA8','#E01232','#FFD900'];
  /* quadros da placa: trocam sozinhos e o brilho do fundo acompanha */
  qs('.quadros').forEach(function(f){
    var sec=f.closest('.tela'),im=qs('img',f),k=0,tm=0;
    function m(n){k=n;im.forEach(function(i,j){i.classList.toggle('on',j===n);});sec.style.setProperty('--halo',CORES[n]);}
    if(pdf){m(sec.classList.contains('ilhaled')?2:0);return;}
    vendo(sec,function(){m(0);tm=setInterval(function(){m((k+1)%im.length);},+f.dataset.troca||2000);},function(){clearInterval(tm);});
  });
  /* arte do LED desenhada ao vivo */
  var pronto=null;function arte(){return pronto||(pronto=window.Arte.carrega('assets/led/'));}
  var FR=47.5/128;
  /* 3D: só carrega quando a tela chega */
  var lib=false;function carrega3d(){if(lib)return;lib=true;var s=document.createElement('script');s.type='module';s.src='assets/3d/model-viewer.min.js';document.head.appendChild(s);}
  /* escolha do display: um 3D só, que troca de modelo, com preço, medida e QR do escolhido */
  qs('.escolha').forEach(function(sec){
    var $=function(i){return document.getElementById(i);},mv=$('ecV'),fig=mv.closest('figure'),im=$('ecI'),f='torre',v='led',viu=false,alvo=[],raf=0,ult=0,t0=performance.now();
    var M={'torre-impressa':['62 × 65 × 170','180 pacotes','1 módulo','torre-imp-esq'],'torre-led':['62 × 65 × 170','180 pacotes','1 módulo','torre-led-esq-0'],'ilha-impressa':['111 × 112 × 170','540 pacotes','4 módulos','ilha-imp-esq'],'ilha-led':['111 × 112 × 170','540 pacotes','4 módulos','ilha-led-esq-0'],'baixo-impresso':['62 × 65 × 90','70 pacotes','1 módulo baixo','baixo-esq']};
    function id(){return f==='baixo'?'baixo-impresso':f+'-'+v;}
    function mostra(){var k=id(),m=M[k],led=k.slice(-3)==='led';sec.classList.toggle('led',led);sec.classList.toggle('escuro',led);if(sec.classList.contains('ativa'))html.dataset.fundo=led?'escuro':'claro';
      qs('[data-f]',sec).forEach(function(b){b.classList.toggle('on',b.dataset.f===f);});qs('[data-v]',sec).forEach(function(b){b.classList.toggle('on',(b.dataset.v==='led')===led);b.disabled=f==='baixo'&&b.dataset.v==='led';});
      $('ecM').textContent=m[0];$('ecP').textContent=m[1];$('ecR').textContent=m[2];$('ecQ').src='assets/qr/'+k+'.svg';$('ecL').href='https://projetos.75lab.com.br/ar/fini-display-universal/?modelo='+k;
      im.src='assets/render/'+m[3]+'.webp';im.alt='Display da Fini escolhido';alvo=[];fig.classList.remove('tres');if(viu)mv.src='assets/3d/'+k+'.glb';}
    qs('[data-f]',sec).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();f=b.dataset.f;mostra();});});
    qs('[data-v]',sec).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();v=b.dataset.v;mostra();});});
    if(pdf){mv.remove();return;}
    [['camera-controls',''],['auto-rotate',''],['auto-rotate-delay','1200'],['rotation-per-second','16deg'],['interaction-prompt','none'],['shadow-intensity','1'],['shadow-softness','.9'],['environment-image','assets/3d/supermercado.hdr'],['tone-mapping','neutral'],['min-camera-orbit','auto 30deg auto'],['max-camera-orbit','auto 90deg auto'],['touch-action','pan-y'],['disable-zoom','']].forEach(function(a){mv.setAttribute(a[0],a[1]);});
    ['pointerdown','click','wheel'].forEach(function(ev){mv.addEventListener(ev,function(e){e.stopPropagation();});});
    mv.addEventListener('load',function(){alvo=[];
      if(id().slice(-3)==='led')[['LED-lateral','lateral',384,1344],['LED-testeira','testeira',f==='ilha'?2112:1536,192]].forEach(function(a){var m=mv.model.materials.filter(function(x){return x.name===a[0];})[0];if(!m)return;var t=mv.createCanvasTexture(),c=t.source.element;c.width=a[2];c.height=a[3];m.emissiveTexture.setTexture(t);alvo.push({c:c,t:t,tipo:a[1]});});
      fig.classList.add('tres');});
    function d(n){var t=(n-t0)/1000;alvo.forEach(function(a){var g=a.c.getContext('2d'),w=a.c.width,h=a.c.height;g.setTransform(1,0,0,-1,0,h); /* o glTF lê a textura de baixo para cima */Arte.led(g,w,h,t,a.tipo,f==='ilha'?95.8/176:FR);a.t.source.update();});
      if(alvo.length)sec.style.setProperty('--halo',CORES[Math.max(0,[4,6,8,10,12,14].findIndex(function(x){return t%14<x;}))]);}
    vendo(sec,function(){mostra();carrega3d();if(!viu){viu=true;mv.src='assets/3d/'+id()+'.glb';}else if(mv.loaded)fig.classList.add('tres');arte().then(function(){cancelAnimationFrame(raf);(function p(n){raf=requestAnimationFrame(p);if(n-ult<40)return;ult=n;d(n);})(performance.now());});},function(){cancelAnimationFrame(raf);});
  });
  /* vídeo: começa quando a tela entra */
  qs('.filme').forEach(function(sec){var v=sec.querySelector('video');if(pdf)return;
    vendo(sec,function(){try{v.currentTime=0;}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){});},function(){v.pause();});});
  /* animações do móvel: a lista de passos acompanha o vídeo, e clicar em um passo leva até ele */
  qs('.mexe').forEach(function(sec){
    var v=sec.querySelector('video'),b=qs('.mx-p button',sec),ini=b.map(function(x){return +x.dataset.i;}),raf=0;
    if(pdf){var im=new Image();im.src=v.dataset.pdf;im.alt='';sec.insertBefore(im,v);v.remove();return;}
    b.forEach(function(x,k){x.addEventListener('click',function(e){e.stopPropagation();v.currentTime=ini[k]+.01;v.play();});});
    function p(){raf=requestAnimationFrame(p);var t=v.currentTime,T=v.duration||13,k=0;ini.forEach(function(x,j){if(t>=x)k=j;});b.forEach(function(x,j){x.classList.toggle('on',j===k);x.style.setProperty('--p',(j<k?100:j>k?0:Math.min(100,(t-ini[k])/((ini[k+1]||T)-ini[k])*100))+'%');});}
    vendo(sec,function(){try{v.currentTime=0;}catch(e){}var q=v.play();if(q&&q.catch)q.catch(function(){});p();},function(){v.pause();cancelAnimationFrame(raf);});
  });
})();
