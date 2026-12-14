/* ===== interações da Fini: quadros, placa de LED ao vivo, 3D girável, liga e desliga, comparador ===== */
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
  /* tela do filme: testeira e lateral no mesmo tempo, com a linha do tempo embaixo */
  qs('.roteiro-led').forEach(function(sec){
    var cs=qs('canvas',sec),tl=sec.querySelector('.rl-l'),li=qs('li',tl),t0=0,raf=0,ult=0,INI=[0,4,6,8,10,12];
    function d(t){cs.forEach(function(c){Arte.led(c.getContext('2d'),c.width,c.height,t,c.dataset.led,95.8/176);});tl.style.setProperty('--p',(t/14*100)+'%');li.forEach(function(l,i){l.classList.toggle('on',t>=INI[i]&&t<(INI[i+1]||14));});}
    li.forEach(function(l,i){l.addEventListener('click',function(e){e.stopPropagation();t0=performance.now()-INI[i]*1000;});});
    if(pdf){arte().then(function(){d(7.3);});return;}
    vendo(sec,function(){arte().then(function(){t0=performance.now();(function p(n){raf=requestAnimationFrame(p);if(n-ult<33)return;ult=n;d(((n-t0)/1000%14+14)%14);})(t0);});},function(){cancelAnimationFrame(raf);});
  });
  /* 3D: só carrega quando a tela chega */
  var lib=false;function carrega3d(){if(lib)return;lib=true;var s=document.createElement('script');s.type='module';s.src='assets/3d/model-viewer.min.js';document.head.appendChild(s);}
  qs('model-viewer[data-src]').forEach(function(mv){
    var sec=mv.closest('.tela'),fig=mv.closest('figure');if(pdf){mv.remove();return;}
    var cam=mv.getAttribute('camera-orbit');
    [['camera-controls',''],['auto-rotate',''],['auto-rotate-delay','1200'],['rotation-per-second','16deg'],['interaction-prompt','none'],['shadow-intensity','1'],['shadow-softness','.9'],['environment-image','assets/3d/supermercado.hdr'],['tone-mapping','neutral'],['min-camera-orbit','auto 30deg auto'],['max-camera-orbit','auto 90deg auto'],['touch-action','pan-y'],['disable-zoom','']].forEach(function(a){mv.setAttribute(a[0],a[1]);});
    ['pointerdown','click','wheel'].forEach(function(ev){mv.addEventListener(ev,function(e){e.stopPropagation();});});
    mv.addEventListener('load',function(){if(mv.hasAttribute('data-vivo'))vivo(mv,sec);fig.classList.add('tres');});
    vendo(sec,function(){carrega3d();if(!mv.src)mv.setAttribute('src',mv.dataset.src);else mv.setAttribute('camera-orbit',cam);});
  });
  /* placa de LED viva no 3D: o filme entra como textura e o botão corta e devolve a energia */
  function vivo(mv,sec){
    if(mv._vivo)return;mv._vivo=true;
    var bt=sec.querySelector('.forca'),tx=bt.querySelector('b'),sm=bt.querySelector('small'),alvo=[];
    [['LED-lateral','lateral',384,1344],['LED-testeira','testeira',1536,192]].forEach(function(a){
      var m=mv.model.materials.filter(function(x){return x.name===a[0];})[0];if(!m)return;
      var t=mv.createCanvasTexture(),c=t.source.element;c.width=a[2];c.height=a[3];m.emissiveTexture.setTexture(t);alvo.push({c:c,t:t,tipo:a[1]});});
    var ligada=true,tR=-99,t0=performance.now(),raf=0,ult=0,NORMAL=4;
    function d(n){
      var u=(n-tR)/1000,t=(n-t0)/1000,cena;
      alvo.forEach(function(a){var g=a.c.getContext('2d'),w=a.c.width,h=a.c.height;g.setTransform(1,0,0,-1,0,h); /* o glTF lê a textura de baixo para cima */
        if(!ligada){g.fillStyle='#000';g.fillRect(0,0,w,h);}
        else if(tR>0&&u<NORMAL)Arte.religa(g,w,h,u,a.tipo,FR);
        else Arte.led(g,w,h,t,a.tipo,FR);
        a.t.source.update();});
      cena=Math.max(0,[4,6,8,10,12,14].findIndex(function(x){return t%14<x;}));
      sec.style.setProperty('--halo',tR>0&&u<NORMAL?CORES[0]:CORES[cena]);
      if(ligada&&tR>0){var r=u<NORMAL;tx.textContent=r?'Voltou na imagem normal':'Placa ligada';sm.textContent=r?'O filme segue sozinho':'Clique para desligar';}
    }
    bt.addEventListener('click',function(e){e.stopPropagation();ligada=!ligada;sec.classList.toggle('off',!ligada);bt.setAttribute('aria-pressed',ligada);
      if(ligada){tR=performance.now();t0=tR+NORMAL*1000;}else{tx.textContent='Placa desligada';sm.textContent='Clique para ligar de novo';}});
    arte().then(function(){vendo(sec,function(){(function p(n){raf=requestAnimationFrame(p);if(n-ult<40)return;ult=n;d(n);})(performance.now());},function(){cancelAnimationFrame(raf);});});
  }
  /* vídeo: começa quando a tela entra */
  qs('.filme').forEach(function(sec){var v=sec.querySelector('video');if(pdf)return;
    vendo(sec,function(){try{v.currentTime=0;}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){});},function(){v.pause();});});
  /* comparador */
  qs('[data-cmp]').forEach(function(c){
    var sec=c.closest('.tela'),raf=0,mexeu=false,arr=false;
    function poe(p){c.style.setProperty('--x',Math.max(0,Math.min(100,p))+'%');}
    function pos(e){var r=c.getBoundingClientRect();return (e.clientX-r.left)/r.width*100;}
    c.addEventListener('pointerdown',function(e){e.stopPropagation();arr=mexeu=true;cancelAnimationFrame(raf);c.setPointerCapture(e.pointerId);poe(pos(e));});
    c.addEventListener('pointermove',function(e){if(arr)poe(pos(e));});c.addEventListener('pointerup',function(){arr=false;});c.addEventListener('click',function(e){e.stopPropagation();});
    if(pdf){poe(50);return;}
    vendo(sec,function(){if(mexeu)return;var t0=performance.now();(function p(t){var k=(t-t0)/1000;poe(k<1.2?50:50+36*Math.sin((k-1.2)*.9));raf=requestAnimationFrame(p);})(t0);},function(){cancelAnimationFrame(raf);});
  });
})();
