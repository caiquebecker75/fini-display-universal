(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const html=document.documentElement,stage=$('#stage'),telas=$$('.tela'),prog=$('#prog i'),cont=$('#cont'),fala=$('#fala'),sum=$('#sumario'),caixa=$('#caixa');
  const modoPdf=new URLSearchParams(location.search).has('pdf');
  if(modoPdf)html.classList.add('pdf');
  const total=telas.length,dd=n=>String(n).padStart(2,'0');let atual=-1,verFala=false;

  /* celular: abaixo de 900 px as telas viram blocos empilhados */
  const ehCel=()=>!modoPdf&&Math.min(innerWidth,screen.width||innerWidth)<900;
  function escala(){
    html.classList.toggle('cel',ehCel());
    if(html.classList.contains('cel')){stage.style.transform='';return;}
    stage.style.transform='scale('+Math.min(innerWidth/1600,innerHeight/900)+')';
  }
  addEventListener('resize',escala);addEventListener('orientationchange',escala);escala();

  /* números que contam */
  function contar(el){
    const alvo=parseFloat(el.dataset.conta),casas=+el.dataset.casas||0,fmt=v=>el.hasAttribute('data-milhar')?Math.round(v).toLocaleString('pt-BR'):v.toFixed(casas).replace('.',',');
    if(modoPdf||html.classList.contains('cel')){el.textContent=fmt(alvo);return;}
    const t0=performance.now();(function p(t){const f=Math.min(1,(t-t0)/1200);el.textContent=fmt(alvo*(1-Math.pow(1-f,3)));if(f<1)requestAnimationFrame(p);})(t0);
  }

  /* abas com temporizador: abrem sozinhas, uma por vez; o primeiro clique de verdade para tudo */
  const grupos=$$('[data-abas]').map(g=>{
    const bts=$$('.aba',g),pns=$$('.painel',g);
    const st={g,bts,pns,i:0,timer:null,parado:false};
    function mostra(i){st.i=i;g.dataset.on=i;bts.forEach((b,k)=>{b.classList.toggle('on',k===i);b.style.setProperty('--t','0s');b.classList.remove('corre');});pns.forEach((p,k)=>p.classList.toggle('on',k===i));
      pns[i]&&pns[i].querySelectorAll('[data-conta]').forEach(contar);}
    st.mostra=mostra;
    st.agenda=function(){clearTimeout(st.timer);if(st.parado||modoPdf)return;
      const txt=(pns[st.i]&&pns[st.i].textContent||'').trim().split(/\s+/).length;const ms=Math.max(5000,Math.min(14000,txt*260));
      const b=bts[st.i];if(b){b.style.setProperty('--t',ms+'ms');void b.offsetWidth;b.classList.add('corre');}
      st.timer=setTimeout(()=>{mostra((st.i+1)%bts.length);st.agenda();},ms);};
    st.para=function(){st.parado=true;clearTimeout(st.timer);bts.forEach(b=>b.classList.remove('corre'));g.classList.add('parado');};
    bts.forEach((b,k)=>b.addEventListener('click',e=>{e.stopPropagation();st.para();mostra(k);}));
    mostra(0);return st;
  });
  function iniciaTimers(t){grupos.forEach(st=>{if(t.contains(st.g)&&!st.parado){st.mostra(0);st.agenda();}else clearTimeout(st.timer);});}
  /* o primeiro clique de verdade dentro da tela para os temporizadores dela */
  telas.forEach(t=>t.addEventListener('pointerdown',()=>grupos.forEach(st=>{if(t.contains(st.g))st.para();})));

  /* PDF: uma página por botão (fonte/gerar-pdf.mjs) */
  window.__pdfEstados=function(){const t=telas[atual];const st=grupos.find(s=>t.contains(s.g));return st?st.bts.length:0;};
  window.__pdfEstado=function(k){const t=telas[atual];grupos.filter(s=>t.contains(s.g)).forEach(st=>{st.para();st.mostra(Math.min(k,st.bts.length-1));});};

  /* passos: blocos .passo aparecem um por clique antes de ir para a próxima tela */
  function avanca(){
    const t=telas[atual];
    if(t&&!modoPdf&&!html.classList.contains('cel')&&!trocando){const p=t.querySelector('.passo:not(.on)');if(p){p.classList.add('on');marcaPassos(t);return;}}
    ir(atual+1);
  }
  function marcaPassos(t){const ps=t.querySelectorAll('.passo');const on=t.querySelectorAll('.passo.on').length;cont.dataset.passos=ps.length&&on<ps.length?'•'.repeat(ps.length-on):'';}
  window.__avanca=avanca;
  const wipe=$('#wipe');let trocando=false;
  function ir(n){
    n=Math.max(0,Math.min(total-1,n));if(n===atual||trocando)return;
    if(atual<0||modoPdf||html.classList.contains('cel')||matchMedia('(prefers-reduced-motion:reduce)').matches){troca(n);return;}
    trocando=true;const cap=telas[n].classList.contains('cap');
    wipe.classList.remove('vai','capitulo');void wipe.offsetWidth;wipe.classList.toggle('capitulo',cap);wipe.classList.add('vai');stage.classList.add('cine');
    const cobre=cap?520:380,sai=cap?1150:860;
    setTimeout(()=>{troca(n,sai-cobre-120);},cobre);
    setTimeout(()=>{wipe.classList.remove('vai');stage.classList.remove('cine');trocando=false;},sai);
  }
  /* espera: a tela aparece por baixo da cortina e só começa a animar quando a cortina sai, para os infográficos serem vistos */
  function troca(n,espera){
    const ant=atual>=0?telas[atual]:null;
    if(ant){ant.classList.remove('ativa','visivel');ant.classList.add('saindo');setTimeout(()=>ant.classList.remove('saindo'),700);}
    const frente=n>atual;atual=n;const t=telas[n];
    t.querySelectorAll('.passo').forEach(p=>p.classList.toggle('on',!frente));marcaPassos(t);
    if(espera>0){t.classList.add('visivel');setTimeout(()=>{if(atual===n)entra(t);},espera);}else entra(t);
    prog.style.width=((n+1)/total*100)+'%';cont.textContent=dd(n+1)+' / '+dd(total);
    $('#ant').disabled=n===0;$('#prox').disabled=n===total-1;
    html.dataset.fundo=t.classList.contains('escuro')||t.classList.contains('capa')||t.classList.contains('q-tema-escuro')||t.classList.contains('vermelho')||t.classList.contains('ap')||t.classList.contains('azul')?'escuro':(t.classList.contains('amarelo')?'amarelo':'claro');
    $$('#sumLista button').forEach(b=>b.classList.toggle('atual',+b.dataset.i===n));
    history.replaceState(null,'','#'+(n+1));mostrarFala();marcaFio(t);
  }
  function marcaFio(t){const p=+(t.dataset.parte||0);$$('#fio li').forEach(li=>{const k=+li.dataset.p;li.classList.toggle('on',k===p);li.classList.toggle('feito',k<p);});$('#fio').classList.toggle('some',!p);}
  function entra(t){
    t.classList.remove('visivel');t.classList.add('ativa');
    t.querySelectorAll('[data-conta]').forEach(el=>{if(!el.closest('.painel'))contar(el);});
    iniciaTimers(t);
  }
  function mostrarFala(){const r=telas[atual].querySelector('aside.roteiro');fala.textContent=r?r.textContent.trim():'';fala.classList.toggle('on',verFala&&!!fala.textContent);}

  $('#ant').addEventListener('click',e=>{e.stopPropagation();ir(atual-1);});
  $('#prox').addEventListener('click',e=>{e.stopPropagation();avanca();});
  /* data-ir: número da tela ou o nome em data-tela */
  const alvo=v=>{const k=telas.findIndex(t=>t.dataset.tela===v);return k>=0?k:+v;};
  $$('[data-ir]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();ir(alvo(b.dataset.ir));}));
  /* data-aba-ir: um botão dentro de um painel abre outra aba do mesmo grupo */
  $$('[data-aba-ir]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const st=grupos.find(s=>s.g.contains(b));if(st){st.para();st.mostra(+b.dataset.abaIr);}}));
  addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1),10);if(!isNaN(n))ir(n-1);});

  /* sumário (tecla M) */
  const lista=$('#sumLista');let cap='';
  telas.forEach((t,i)=>{
    if(t.dataset.capitulo&&t.dataset.capitulo!==cap){cap=t.dataset.capitulo;const h=document.createElement('li');h.className='cap';h.textContent=cap;lista.appendChild(h);}
    const li=document.createElement('li'),b=document.createElement('button');b.innerHTML='<b>'+dd(i+1)+'</b>'+t.dataset.titulo;b.dataset.i=i;
    b.addEventListener('click',e=>{e.stopPropagation();sum.classList.remove('aberto');setTimeout(()=>ir(i),60);});li.appendChild(b);lista.appendChild(li);});
  $$('[data-sumario]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();sum.classList.add('aberto');}));
  $('.fechar',sum).addEventListener('click',e=>{e.stopPropagation();sum.classList.remove('aberto');});
  sum.addEventListener('click',e=>e.stopPropagation());

  /* toda imagem amplia */
  $$('[data-amplia]').forEach(i=>i.addEventListener('click',e=>{e.stopPropagation();$('#cxImg').src=i.dataset.amplia||i.src;$('#cxImg').alt=i.alt||'';caixa.classList.add('aberta');}));
  caixa.addEventListener('click',e=>{e.stopPropagation();caixa.classList.remove('aberta');});

  addEventListener('keydown',e=>{
    if(caixa.classList.contains('aberta')){if(e.key==='Escape')caixa.classList.remove('aberta');return;}
    if(sum.classList.contains('aberto')){if(e.key==='Escape'||e.key==='m'||e.key==='M')sum.classList.remove('aberto');return;}
    if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();avanca();}
    else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();ir(atual-1);}
    else if(e.key==='Home')ir(0);else if(e.key==='End')ir(total-1);
    else if('nNrR'.includes(e.key)&&e.key.length===1){verFala=!verFala;mostrarFala();}
    else if(e.key==='m'||e.key==='M')sum.classList.add('aberto');
  });
  /* toque: deslizar */
  let x0=null;addEventListener('touchstart',e=>{x0=e.target.closest&&e.target.closest('model-viewer,[data-cmp],video')?null:e.touches[0].clientX;},{passive:true});
  addEventListener('touchend',e=>{if(x0===null||html.classList.contains('cel'))return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>60)ir(dx<0?atual+1:atual-1);x0=null;});

  /* cursor em dois tons, visível sobre amarelo, vermelho, fotos e fundo escuro */
  if(matchMedia('(pointer:fine)').matches&&!modoPdf){
    document.body.classList.add('tem-mouse');const c=$('#cursor'),a=$('#anel');let x=0,y=0,ax=0,ay=0;
    addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;c.style.transform='translate('+x+'px,'+y+'px)';a.classList.toggle('gr',!!e.target.closest('a,button,[data-amplia],.aba,.mes'));},{passive:true});
    (function p(){ax+=(x-ax)*.22;ay+=(y-ay)*.22;a.style.transform='translate('+ax+'px,'+ay+'px)';requestAnimationFrame(p);})();
  }
  /* luz que segue o mouse */
  if(!modoPdf)addEventListener('mousemove',e=>{const r=stage.getBoundingClientRect();stage.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');stage.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');},{passive:true});

  /* celular: tela entra quando aparece na rolagem */
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&html.classList.contains('cel')){en.target.classList.add('vista');en.target.querySelectorAll('[data-conta]').forEach(contar);}}),{threshold:.15});telas.forEach(t=>io.observe(t));}

  const n0=parseInt(location.hash.slice(1),10);ir(isNaN(n0)?0:n0-1);
})();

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

/* ===== aluguel e leitura por câmera: gráficos, simulador e simulações ===== */
(function(){
  'use strict';
  var html=document.documentElement,pdf=html.classList.contains('pdf'),cel=function(){return html.classList.contains('cel');};
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var BRL=function(v){return 'R$ '+Math.round(v).toLocaleString('pt-BR');},NUM=function(v){return Math.round(v).toLocaleString('pt-BR');};
  function vendo(sec,liga,desliga){var on=false,vis=false;function chk(){var a=sec.classList.contains('ativa')||(cel()&&vis);if(a&&!on){on=true;liga();}else if(!a&&on){on=false;desliga&&desliga();}}
    new MutationObserver(chk).observe(sec,{attributes:true,attributeFilter:['class']});if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;chk();},{threshold:.15}).observe(sec);chk();}
  function laco(sec,passo){var raf=0,ult=0;vendo(sec,function(){ult=performance.now();(function p(n){raf=requestAnimationFrame(p);var dt=Math.min(.06,(n-ult)/1000);ult=n;passo(dt,n/1000);})(ult);},function(){cancelAnimationFrame(raf);});}
  function sorte(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  $$('.v input[type=range]').forEach(function(i){['pointerdown','click','keydown'].forEach(function(e){i.addEventListener(e,function(x){x.stopPropagation();});});});

  /* 76 balas em 100 e 29 displays em 100 */
  $$('[data-balas]').forEach(function(g){var n=+g.dataset.balas,t=['dentadura1','beijo1','amora1','minhoca1','dentadura2','amora2','beijo2','dentadura3','amora3'],h='';for(var i=0;i<100;i++)h+='<img src="assets/led/'+t[(i*7+(i/10|0)*3)%9]+'.webp" alt="" style="--i:'+i+'"'+(i>=n?' class="n"':'')+'>';g.innerHTML=h;});
  $$('[data-displays]').forEach(function(g){var r=sorte(11),id=[];for(var i=0;i<100;i++){g.appendChild(document.createElement('i'));id.push(i);}id.sort(function(){return r()-.5;});id=id.slice(0,+g.dataset.displays);var el=$$('i',g),tm=[];
    if(pdf||cel()){id.forEach(function(k){el[k].classList.add('x');});return;}
    vendo(g.closest('.tela'),function(){id.forEach(function(k,j){tm.push(setTimeout(function(){el[k].classList.add('x');},1100+j*70));});},function(){tm.forEach(clearTimeout);tm=[];el.forEach(function(e){e.classList.remove('x');});});});

  /* plataforma: as telas se revezam até alguém clicar */
  $$('.plata').forEach(function(sec){var b=$$('.pt-b button',sec),k=0,tm=0,mao=false;function m(n){k=n;b.forEach(function(x,j){x.classList.toggle('on',j===n);});$$('.pt-n img',sec).forEach(function(i){i.classList.toggle('on',i.dataset.n===b[n].dataset.img);});}
    b.forEach(function(x,j){x.addEventListener('click',function(e){e.stopPropagation();mao=true;clearInterval(tm);m(j);});});if(pdf){m(2);return;}
    vendo(sec,function(){if(!mao)tm=setInterval(function(){m((k+1)%b.length);},3800);},function(){clearInterval(tm);});});

  /* simulador do aluguel */
  $$('.conta').forEach(function(sec){var v={t:60,i:10,m:6};function c(){var mod=v.t+4*v.i,al=mod*499,co=mod*3620;$('#cnT').textContent=v.t;$('#cnI').textContent=v.i;$('#cnM').textContent=v.m;$('#cnMes').textContent=BRL(al);
      $('#cnTot').textContent=NUM(v.t+v.i)+' lojas, '+NUM(mod)+' módulos. Em '+v.m+(v.m>1?' meses, ':' mês, ')+BRL(al*v.m)+'.';$('#cnA').textContent=BRL(co);$('#cnB').textContent=BRL(al);$('.cn-b .a i').style.setProperty('--w',co?'100%':'0%');$('.cn-b .b i').style.setProperty('--w',co?(al/co*100)+'%':'0%');}
    $$('input',sec).forEach(function(i){i.addEventListener('input',function(){v[i.dataset.k]=+i.value;c();});});c();});

  /* vídeo da leitura: roda quando a tela entra */
  $$('video[data-auto]').forEach(function(v){if(pdf)return;vendo(v.closest('.tela'),function(){var p=v.play();if(p&&p.catch)p.catch(function(){});},function(){v.pause();});});

  /* ---------- simulação: a torre vista pela câmera ---------- */
  $$('#simLoja').forEach(function(c){
    var sec=c.closest('.tela'),g=c.getContext('2d'),W=c.width,H=c.height,az=-30*Math.PI/180,el=43*Math.PI/180,D=7.4,F=35/36*W,AL=[0,-.35,.55];
    var d=[Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)],E=[AL[0]+d[0]*D,AL[1]+d[1]*D,AL[2]+d[2]*D],R=[Math.cos(az),Math.sin(az),0],U=[-Math.sin(az)*Math.sin(el),Math.cos(az)*Math.sin(el),Math.cos(el)];
    var DX=150;                                                   /* a torre fica à direita do texto */
    function P(x,y,z){var v=[x-E[0],y-E[1],z-E[2]],p=-(v[0]*d[0]+v[1]*d[1]+v[2]*d[2]);return [W/2+DX+F*(v[0]*R[0]+v[1]*R[1]+v[2]*R[2])/p,H/2-F*(v[0]*U[0]+v[1]*U[1]+v[2]*U[2])/p,F/p,p];}
    var im=[new Image(),new Image()];im[0].src='assets/render/sim-torre.webp';im[1].src='assets/render/sim-torre-1.webp';
    var r=sorte(7),gente=[],prox=0,tot={p:0,s:0,m:0,t:0},vel=1,verCalor=false,NX=64,NY=44,CX=.11,X0=-3.5,Y0=-2.9,calor=new Float32Array(NX*NY);
    var ZN=[[-1.15,-2.0],[1.15,-2.0],[1.15,-.42],[-1.15,-.42]],CORES=['#FF7FB2','#FFB300','#39A9E8','#57C785','#9B6BDF','#FF8A5B','#5C6BC0'];
    function nova(){var dir=r()<.5?1:-1,tras=false,y=tras?1.25+r()*.6:-1.9+r()*.75;var p={x:-4.6*dir,y:y,dir:dir,v:.85+r()*.45,cor:CORES[r()*CORES.length|0],calca:['#2B2560','#454B63','#5B4636'][r()*3|0],alt:.93+r()*.13,f:r()*6,tras:tras,est:'anda',par:0,contou:false,giro:dir>0?0:Math.PI,br:0};
      if(!tras&&r()<.36){p.alvo=[-.28+r()*.56,-.86-r()*.22];p.fica=3.2+r()*6.5;p.pega=r()<.5;}gente.push(p);}
    function linha(a,b,w,cor){g.strokeStyle=cor;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
    function pessoa(p){
      var h=p.alt,ca=Math.cos(p.giro),sa=Math.sin(p.giro),an=p.est==='anda'||p.est==='vai',s=an?Math.sin(p.f*7)*.26:0,b=an?Math.abs(Math.cos(p.f*7))*.02:0;
      function q(fr,la,z){return P(p.x+ca*fr-sa*la,p.y+sa*fr+ca*la,z*h+b);}
      var o=P(p.x,p.y,0),k=o[2];g.save();g.fillStyle='rgba(30,20,102,.17)';g.beginPath();g.ellipse(o[0],o[1],.3*k,.16*k,0,0,7);g.fill();g.lineCap='round';g.lineJoin='round';
      var L=[[-1,-s],[1,s]].map(function(l){return {la:l[0]*.085,s:l[1]};});
      L.forEach(function(l){var qd=q(0,l.la,.86),jo=q(l.s*.5+.02,l.la,.46),pe=q(l.s,l.la,.05),pt=q(l.s+.13,l.la,.04);linha(qd,jo,.15*k,p.calca);linha(jo,pe,.115*k,p.calca);linha(pe,pt,.085*k,'#fff');});
      function braco(la,sw,est){var om=q(0,la,1.38),co=est?q(.2*est,la*.9,1.2+.08*est):q(sw*.45,la*1.18,1.12),ma=est?q(.2+.3*est,la*.5,1.18+.14*est):q(sw*.95+.04,la*1.15,.88);linha(om,co,.1*k,p.cor);linha(co,ma,.078*k,p.cor);g.fillStyle='#E7D9F2';g.beginPath();g.arc(ma[0],ma[1],.048*k,0,7);g.fill();}
      braco(.2,-s,0);
      var ci=q(0,0,.93),pe=q(0,0,1.32);linha(ci,pe,.31*k,p.cor);linha(q(0,-.12,1.36),q(0,.12,1.36),.17*k,p.cor);
      braco(-.2,s,p.br);
      var cb=q(.03,0,1.585);linha(q(0,0,1.4),cb,.085*k,'#E7D9F2');g.fillStyle='#E7D9F2';g.beginPath();g.ellipse(cb[0],cb[1],.105*k,.128*k,0,0,7);g.fill();
      g.fillStyle=p.calca;g.beginPath();g.ellipse(cb[0],cb[1]-.035*k,.112*k,.1*k,0,Math.PI,0);g.fill();g.restore();p.topo=cb[1]-.2*k;p.base=o;p.k=k;}
    function marca(p){if(p.tras||!p.contou)return;var o=p.base,k=p.k,x1=o[0]-.36*k,x2=o[0]+.36*k,y1=p.topo,y2=o[1]+.1*k,c=p.est==='para'?'#FE2E7A':'rgba(30,20,102,.55)',l=20;
      g.strokeStyle=c;g.lineWidth=p.est==='para'?5:3;g.lineCap='round';[[x1,y1,1,1],[x2,y1,-1,1],[x1,y2,1,-1],[x2,y2,-1,-1]].forEach(function(q){g.beginPath();g.moveTo(q[0]+q[2]*l,q[1]);g.lineTo(q[0],q[1]);g.lineTo(q[0],q[1]+q[3]*l);g.stroke();});
      if(p.est==='para'){var a='parou há '+Math.floor(p.par)+' s',b2=p.br>.6?'mão no produto':'';g.font='700 25px "Space Grotesk",sans-serif';var w=Math.max(g.measureText(a).width,b2?g.measureText(b2).width:0)+34,hh=b2?78:46,X=x2+10,Y=y1;g.fillStyle='rgba(30,20,102,.93)';g.beginPath();g.roundRect(X,Y,w,hh,14);g.fill();g.fillStyle='#fff';g.fillText(a,X+17,Y+32);if(b2){g.fillStyle='#FFE41A';g.fillText(b2,X+17,Y+63);}}}
    function chao(){g.lineWidth=1.5;g.strokeStyle='rgba(254,46,122,.13)';for(var i=-9;i<=9;i++){var a=P(i*.6,-2.7,0),b=P(i*.6,4.2,0);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}for(i=-4;i<=7;i++){a=P(-5.4,i*.6,0);b=P(5.4,i*.6,0);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}}
    function corCalor(v){v=Math.min(1,v);return v<.5?'rgba(255,'+Math.round(214-v*180)+',60,'+(.15+v*.9)+')':'rgba(254,'+Math.round(124-(v-.5)*156)+','+Math.round(60+(v-.5)*124)+',.78)';}
    function desenha(t){
      g.clearRect(0,0,W,H);chao();
      if(verCalor){var mx=0,i,j;for(i=0;i<calor.length;i++)mx=Math.max(mx,calor[i]);mx=Math.max(mx*.55,.5);for(j=0;j<NY;j++)for(i=0;i<NX;i++){var v=calor[j*NX+i]/mx;if(v<.05)continue;var x=X0+i*CX,y=Y0+j*CX,q=[P(x,y,0),P(x+CX*1.06,y,0),P(x+CX*1.06,y+CX*1.06,0),P(x,y+CX*1.06,0)];g.fillStyle=corCalor(v);g.beginPath();q.forEach(function(e,n){n?g.lineTo(e[0],e[1]):g.moveTo(e[0],e[1]);});g.fill();}}
      var z=ZN.map(function(e){return P(e[0],e[1],0);});g.beginPath();z.forEach(function(e,n){n?g.lineTo(e[0],e[1]):g.moveTo(e[0],e[1]);});g.closePath();if(!verCalor){g.fillStyle='rgba(255,228,26,.42)';g.fill();}g.setLineDash([16,12]);g.lineWidth=4;g.strokeStyle='#FE2E7A';g.stroke();g.setLineDash([]);
      var fr=gente.filter(function(p){return !p.tras;}),tr=gente.filter(function(p){return p.tras;}),ord=function(a,b){return P(b.x,b.y,0)[3]-P(a.x,a.y,0)[3];};
      tr.sort(ord).forEach(pessoa);var k=Math.floor(t/2.4)%2,I=im[k].complete&&im[k].naturalWidth?im[k]:im[0];if(I.complete&&I.naturalWidth)g.drawImage(I,DX,0,W,H);
      fr.sort(ord).forEach(pessoa);fr.forEach(marca);}
    function passo(dt){
      prox-=dt;if(prox<=0){nova();prox=1.1+r()*1.9;}
      gente.forEach(function(p){p.f+=dt;var ax,ay,q;
        if(p.est==='anda'){p.x+=p.dir*p.v*dt;if(p.alvo&&Math.abs(p.x-p.alvo[0])<1.1&&p.dir*(p.alvo[0]-p.x)>0)p.est='vai';}
        else if(p.est==='vai'){ax=p.alvo[0]-p.x;ay=p.alvo[1]-p.y;q=Math.hypot(ax,ay);p.giro=Math.atan2(ay,ax);if(q<.05){p.est='para';p.giro=Math.PI/2;tot.s++;}else{p.x+=ax/q*p.v*.8*dt;p.y+=ay/q*p.v*.8*dt;}}
        else if(p.est==='para'){p.par+=dt;var f=p.par/p.fica,alvo=p.pega&&f>.35&&f<.75?1:0;if(alvo&&!p.tocou&&p.br>.6){p.tocou=true;tot.m++;}p.br+=(alvo-p.br)*Math.min(1,dt*5);if(p.par>=p.fica){tot.t+=p.par;tot.n=(tot.n||0)+1;p.est='anda';p.alvo=null;p.br=0;p.giro=p.dir>0?0:Math.PI;}}
        if(!p.tras&&!p.contou&&p.x>-1.15&&p.x<1.15&&p.y>-2.05&&p.y<-.4){p.contou=true;tot.p++;}
        var ix=Math.floor((p.x-X0)/CX),iy=Math.floor((p.y-Y0)/CX);for(var a=-2;a<=2;a++)for(var b=-2;b<=2;b++){var m=ix+a,n=iy+b;if(m>=0&&m<NX&&n>=0&&n<NY)calor[n*NX+m]+=dt*Math.exp(-(a*a+b*b)/2.4);}});
      gente=gente.filter(function(p){return Math.abs(p.x)<4.9;});}
    function placar(){$('#smP').textContent=tot.p;$('#smS').textContent=tot.s;$('#smM').textContent=tot.m;$('#smT').textContent=(tot.n?Math.round(tot.t/tot.n):0)+' s';}
    function adianta(s){for(var i=0;i<s*20;i++)passo(.05);}
    $$('[data-sim]',sec).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();if(b.dataset.sim==='vel'){vel=vel===1?6:1;b.classList.toggle('on',vel>1);b.textContent=vel>1?'Velocidade normal':'Acelerar';}else{verCalor=!verCalor;b.classList.toggle('on',verCalor);if(verCalor&&tot.p<60)adianta(120);}});});
    adianta(34);if(pdf||location.search.indexOf('pdf')>=0){im[0].onload=function(){desenha(0);};desenha(0);placar();return;}
    laco(sec,function(dt,t){for(var i=0;i<vel;i++)passo(dt);desenha(t);placar();});});

  /* ---------- simulação: planta da loja com o dia inteiro ---------- */
  $$('#plantaLoja').forEach(function(c){
    var sec=c.closest('.tela'),g=c.getContext('2d'),W=c.width,H=c.height,M=100,hora=18,pos=[9.2,8.15],arr=false,R=$('#clR'),NX=92,NY=59,S=20,gr=new Float32Array(NX*NY),of=document.createElement('canvas');of.width=NX;of.height=NY;var og=of.getContext('2d'),vivo=0;
    /* caminhos da loja de exemplo (metros): pontos e peso por hora do dia */
    var GOND=[[3.0,2.2,1.1,4.6],[5.6,2.2,1.1,4.6],[8.2,2.2,1.1,4.6],[10.8,2.2,1.1,4.6]],HOR=function(t,a,b){return Math.exp(-Math.pow((t-a)/b,2));};
    var CAM=[{n:'a entrada',p:[[17.6,10.4],[14.6,9.4],[12.6,8.2]],w:function(h){return 40+95*HOR(h,18,2.2)+60*HOR(h,11.5,1.8);}},{n:'o corredor da frente',p:[[13,8.1],[9.2,8.0],[5,8.1],[2,8]],w:function(h){return 30+110*HOR(h,18.2,2)+55*HOR(h,12,1.8);}},{n:'o corredor de doces',p:[[7.45,8],[7.45,5],[7.45,1.2]],w:function(h){return 12+78*HOR(h,17.4,1.7)+24*HOR(h,12.6,1.4);}},{n:'a padaria',p:[[1.6,8],[1.5,4.5],[1.8,1.2]],w:function(h){return 14+120*HOR(h,8.4,1.5)+75*HOR(h,17.2,1.3);}},{n:'o corredor do fundo',p:[[1.8,1.1],[8,1.0],[13,1.2]],w:function(h){return 14+34*HOR(h,18,2.4)+20*HOR(h,11,2);}},{n:'o corredor de limpeza',p:[[12.6,8],[12.5,4.6],[12.6,1.3]],w:function(h){return 8+30*HOR(h,18.6,2);}},{n:'o corredor de mercearia',p:[[4.85,8],[4.85,4.6],[4.85,1.2]],w:function(h){return 10+42*HOR(h,18.4,2)+20*HOR(h,11,1.6);}},{n:'a fila do caixa',p:[[14.2,3.0],[14.2,5.2],[14.6,7.4],[15.6,9.2]],w:function(h){return 26+125*HOR(h,18.7,1.7)+62*HOR(h,12.3,1.5);}}];
    function dist(x,y,a,b){var vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)));return Math.hypot(x-a[0]-vx*t,y-a[1]-vy*t);}
    function campo(x,y,h){var s=0;CAM.forEach(function(k){var m=9;for(var i=0;i<k.p.length-1;i++)m=Math.min(m,dist(x,y,k.p[i],k.p[i+1]));s+=k.w(h)*Math.exp(-m*m/.62);});return s;}
    function perto(x,y){var b=null,q=9;CAM.forEach(function(k){for(var i=0;i<k.p.length-1;i++){var m=dist(x,y,k.p[i],k.p[i+1]);if(m<q){q=m;b=k;}}});return b;}
    function cor(v){var P=[[43,30,130],[120,40,170],[254,46,122],[255,150,60],[255,228,26]],i=Math.min(3,Math.floor(v*4)),f=v*4-i;return P[i].map(function(a,k){return a+(P[i+1][k]-a)*f;});}
    var tor=new Image();tor.src='assets/render/torre-imp-esq.webp';
    function mapa(){var im=og.createImageData(NX,NY);for(var j=0;j<NY;j++)for(var i=0;i<NX;i++){var v=Math.min(1,campo((i+.5)/5,(j+.5)/5,hora)/190),q=(j*NX+i)*4,k;v=Math.pow(v,.8);k=cor(v);im.data[q]=k[0];im.data[q+1]=k[1];im.data[q+2]=k[2];im.data[q+3]=Math.min(255,v*330);}og.putImageData(im,0,0);}
    function ret(x,y,w,h,t){g.fillStyle='#F6EDF7';g.beginPath();g.roundRect(x*M,y*M,w*M,h*M,14);g.fill();if(t){g.save();g.translate((x+w/2)*M,(y+h/2)*M);if(h>w)g.rotate(-Math.PI/2);g.fillStyle='#4A4183';g.font='600 30px "Space Grotesk",sans-serif';g.textAlign='center';g.fillText(t,0,10);g.restore();}}
    function des(t){g.fillStyle='#231873';g.beginPath();g.roundRect(0,0,W,H,56);g.fill();g.save();g.clip();g.imageSmoothingQuality='high';g.drawImage(of,0,0,W,H);
      GOND.forEach(function(a,i){ret(a[0],a[1],a[2],a[3],['Mercearia','Doces e biscoitos','Doces e biscoitos','Limpeza'][i]);});ret(0,1.6,.75,6,'Padaria');ret(2.6,0,10.8,.5,'Frios e bebidas');
      [0,1,2].forEach(function(i){ret(15.5,2.4+i*1.9,1.8,.75,'Caixa');});g.fillStyle='#fff';g.font='600 30px "Space Grotesk",sans-serif';g.textAlign='right';g.fillText('Entrada',17.9*M,11.5*M);
      /* quem passa, em pontos */
      CAM.forEach(function(k,n){var q=Math.round(k.w(hora)/22);for(var i=0;i<q;i++){var f=((t*.045*(1+(i%3)*.25)+i/q+n*.13)%1),L=k.p.length-1,s=Math.min(L-1,Math.floor(f*L)),u=f*L-s,a=k.p[s],b=k.p[s+1],o=((i*37%10)/10-.5)*.7,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc((a[0]+dx*u-dy/l*o)*M,(a[1]+dy*u+dx/l*o)*M,8,0,7);g.fill();}});
      var X=pos[0]*M,Y=pos[1]*M,pu=(t%1.6)/1.6;g.strokeStyle='rgba(255,255,255,'+(1-pu)+')';g.lineWidth=7;g.beginPath();g.arc(X,Y,80+pu*70,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(X,Y,80,0,7);g.fill();if(tor.complete&&tor.naturalWidth)g.drawImage(tor,X-72,Y-210,144,275);g.restore();}
    function dados(){var v=campo(pos[0],pos[1],hora),k=perto(pos[0],pos[1]),mh=8,mv=0;for(var h=8;h<=21;h+=.5){var q=campo(pos[0],pos[1],h);if(q>mv){mv=q;mh=h;}}$('#clN').textContent=NUM(v);$('#clH').textContent=Math.floor(hora)+'h';$('#clF').textContent='Perto d'+k.n+'. O melhor horário desse ponto é por volta das '+Math.round(mh)+'h, com '+NUM(mv)+' pessoas por hora.';}
    function anda(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W/M,y=(e.clientY-r.top)/r.height*H/M;x=Math.max(1.2,Math.min(17.4,x));y=Math.max(.9,Math.min(11.1,y));GOND.concat([[15.5,2.4,1.8,4.6]]).forEach(function(a){if(x>a[0]-.35&&x<a[0]+a[2]+.35&&y>a[1]-.35&&y<a[1]+a[3]+.35){var L=x-a[0]+.35,D=a[0]+a[2]+.35-x;x=L<D?a[0]-.36:a[0]+a[2]+.36;}});pos=[x,y];dados();}
    c.addEventListener('pointerdown',function(e){e.stopPropagation();arr=true;vivo=1;c.setPointerCapture(e.pointerId);anda(e);});c.addEventListener('pointermove',function(e){if(arr)anda(e);});c.addEventListener('pointerup',function(){arr=false;});c.addEventListener('click',function(e){e.stopPropagation();});
    R.addEventListener('input',function(){vivo=1;hora=+R.value;mapa();dados();});mapa();dados();des(0);tor.onload=function(){des(0);};if(pdf)return;
    laco(sec,function(dt,t){if(!vivo){hora=8+(t*1.1)%13;R.value=hora;mapa();dados();}des(t);});});

  /* antes e depois: a mesma conta de confiança do sistema (duas proporções, 95%) */
  $$('.antes').forEach(function(sec){var v={n:200,a:18,b:23};function c(){var n=v.n*7,x1=Math.round(n*v.a/100),x2=Math.round(n*v.b/100),p=(x1+x2)/(2*n),z=p>0&&p<1?(x2-x1)/n/Math.sqrt(p*(1-p)*2/n):0,d=v.b-v.a,m=Math.max(v.a,v.b,30),V=$('#anV');
      $('#anN').textContent=NUM(v.n);$('#anA').textContent=v.a+'%';$('#anB').textContent=v.b+'%';$('#anX').textContent=NUM(x1);$('#anY').textContent=NUM(x2);$('.an-g .a').style.setProperty('--h',(v.a/m*86)+'%');$('.an-g .b').style.setProperty('--h',(v.b/m*86)+'%');
      V.classList.toggle('ok',Math.abs(z)>=1.96&&d>0);V.textContent=d===0?'Ficou igual. O LED não mudou quem para.':Math.abs(z)>=1.96?(d>0?'Subiu '+d+' pontos. A diferença é confiável.':'Caiu '+(-d)+' pontos. A diferença é confiável.'):'Mudou '+Math.abs(d)+(Math.abs(d)>1?' pontos':' ponto')+', mas ainda pode ser acaso. Vale medir mais dias.';}
    $$('input',sec).forEach(function(i){i.addEventListener('input',function(){v[i.dataset.k]=+i.value;c();});});c();});

  /* privacidade: a pessoa vira pontos, os pontos viram número */
  $$('#rgPonto').forEach(function(c){var g=c.getContext('2d'),r=sorte(3),pts=[],i;
    function dentro(x,y){return Math.hypot((x-450)/74,(y-150)/90)<1||(y>250&&y<560&&Math.abs(x-450)<150-Math.max(0,290-y)*1.2)||(y>=560&&y<860&&(Math.abs(x-385)<56||Math.abs(x-515)<56))||(y>270&&y<560&&(Math.abs(x-272)<32||Math.abs(x-628)<32));}
    while(pts.length<1500){var x=220+r()*460,y=50+r()*820;if(dentro(x,y))pts.push([x,y,r(),r()]);}
    var of=document.createElement('canvas');of.width=of.height=900;var o=of.getContext('2d');o.font='400 560px "Titan One",sans-serif';o.textAlign='center';o.textBaseline='middle';function alvo(){o.clearRect(0,0,900,900);o.fillText('+1',440,470);var d=o.getImageData(0,0,900,900).data,l=[];for(var y=0;y<900;y+=8)for(var x=0;x<900;x+=8)if(d[(y*900+x)*4+3]>120)l.push([x,y]);return l;}var A=null;
    function des(f){if(!A||!A.length)A=alvo();g.clearRect(0,0,900,900);pts.forEach(function(p,i){var a=A[(i*7919)%A.length]||[450,450],k=Math.max(0,Math.min(1,(f-p[2]*.35)/.65));k=k*k*(3-2*k);var x=p[0]+(a[0]-p[0])*k+Math.sin(k*3.14)*(p[3]-.5)*220,y=p[1]+(a[1]-p[1])*k-Math.sin(k*3.14)*80;g.fillStyle=k>.5?'#FFE41A':'#fff';g.beginPath();g.arc(x,y,6.5,0,7);g.fill();});}
    (document.fonts&&document.fonts.load?document.fonts.load('560px "Titan One"'):Promise.resolve()).then(function(){A=null;if(pdf){des(1);return;}var t0=0;var sec=c.closest('.tela');laco(sec,function(dt,t){if(!t0||!sec.classList.contains('ativa')&&!cel())t0=t;var u=((t-t0)%8);des(u<1.6?0:u<3.6?(u-1.6)/2:u<6.4?1:Math.max(0,1-(u-6.4)/1.6));});});});
})();

/* ===== tudo o que a câmera lê (cenas) e qual bala saiu da prateleira ===== */
(function(){
  'use strict';
  var html=document.documentElement,pdf=html.classList.contains('pdf'),cel=function(){return html.classList.contains('cel');},$=function(s){return document.querySelector(s);};
  function laco(sec,passo){var raf=0,ult=0,on=false,vis=false;function chk(){var a=sec.classList.contains('ativa')||(cel()&&vis);if(a&&!on){on=true;ult=performance.now();(function p(n){raf=requestAnimationFrame(p);var dt=Math.max(0,Math.min(.06,(n-ult)/1000));ult=n;passo(dt,n/1000);})(ult);}else if(!a&&on){on=false;cancelAnimationFrame(raf);}}
    new MutationObserver(chk).observe(sec,{attributes:true,attributeFilter:['class']});if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;chk();},{threshold:.1}).observe(sec);chk();}
  var INK='#1E1466',ROSA='#FE2E7A',VINHO='#C70F52',AM='#FFE41A',PELE='#E7D9F2';
  function lim(x,a,b){return Math.max(a,Math.min(b,x));}function suave(x){x=lim(x,0,1);return x*x*(3-2*x);}

  var c=$('#tdCena');
  if(c){var g=c.getContext('2d'),sec=c.closest('.tela'),bt=[].slice.call(document.querySelectorAll('#tdLista button')),fr=$('#tdFrase'),k=0,t0=0,mao=false,CH=1010,tor=new Image();tor.src='assets/render/torre-imp-esq.webp';
    function ln(a,b,w,cor){g.strokeStyle=cor;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
    /* pessoa de perfil. d: 1 olha para a direita. o: {anda, br (0..1), s escala, a alfa, cor, frente} */
    function gente(x,d,o){o=o||{};var s=(o.s||1)*5,b=o.y||CH,m=o.anda?Math.sin(o.anda*6):0,cor=o.cor||'#39A9E8',ca='#2B2560';g.save();g.globalAlpha=o.a==null?1:o.a;g.lineCap='round';g.lineJoin='round';
      g.fillStyle='rgba(30,20,102,.14)';g.beginPath();g.ellipse(x,b+4,22*s,4*s,0,0,7);g.fill();
      [-1,1].forEach(function(l){var q=m*l,kx=x+d*(q*9+(o.frente?0:1))*s+(o.frente?l*5*s:0),px=x+d*(q*18-(q<0?4:0))*s+(o.frente?l*6*s:0);ln([x+(o.frente?l*4*s:0),b-44*s],[kx,b-23*s],8.5*s,ca);ln([kx,b-23*s],[px,b-5*s],6.6*s,ca);ln([px,b-3.5*s],[px+d*6*s*(o.frente?.2:1),b-3.5*s],5*s,'#fff');});
      var br=o.br||0,om=[x,b-70*s];function arm(q,r){var co=r?[x+d*15*s*r,b-(58+8*r)*s]:[x-d*q*7*s+(o.frente?q*13*s:0),b-57*s],ma=r?[x+d*31*s*r,b-(58+14*r)*s]:[x-d*q*13*s+(o.frente?q*14*s:0)+d*2*s,b-44*s];ln(om,co,6*s,cor);ln(co,ma,4.6*s,cor);g.fillStyle=PELE;g.beginPath();g.arc(ma[0],ma[1],3*s,0,7);g.fill();}
      arm(o.frente?-1:-(m||.1),0);ln([x,b-46*s],[x,b-69*s],18*s,cor);arm(o.frente?1:(m||.1),br);
      ln([x,b-76*s],[x+d*s,b-86*s],5*s,PELE);g.fillStyle=PELE;g.beginPath();g.ellipse(x+d*1.5*s,b-90*s,7*s,8.6*s,0,0,7);g.fill();if(!o.frente){g.beginPath();g.arc(x+d*8.4*s,b-89*s,1.8*s,0,7);g.fill();}g.fillStyle=ca;g.beginPath();g.ellipse(x-d*(o.frente?0:1)*s,b-92.5*s,7.8*s,7*s,0,Math.PI*(d>0?.95:1),Math.PI*(d>0?2:2.05));g.fill();g.restore();return {x:x,topo:b-104*s,s:s};}
    function chip(x,y,t,cor,tx){g.font='400 46px "Titan One",sans-serif';var w=g.measureText(t).width+56;x=lim(x,w/2+8,1192-w/2);g.fillStyle=cor||INK;g.beginPath();g.roundRect(x-w/2,y-40,w,80,40);g.fill();g.fillStyle=tx||'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+3);}
    function torre(x){if(tor.complete&&tor.naturalWidth){var h=930,w=h*tor.naturalWidth/tor.naturalHeight;g.drawImage(tor,x-w/2,CH-h+42,w,h);}}
    function alvo(x,w,cor){g.strokeStyle=cor||ROSA;g.lineWidth=8;g.lineCap='round';var a=x-w/2,b=x+w/2,y1=CH-545,y2=CH+22,l=44;[[a,y1,1,1],[b,y1,-1,1],[a,y2,1,-1],[b,y2,-1,-1]].forEach(function(q){g.beginPath();g.moveTo(q[0]+q[2]*l,q[1]);g.lineTo(q[0],q[1]);g.lineTo(q[0],q[1]+q[3]*l);g.stroke();});}
    function seta(x1,y1,x2,y2,f){g.strokeStyle=ROSA;g.lineWidth=14;g.lineCap='round';g.setLineDash([2,34]);g.beginPath();g.moveTo(x1,y1);var mx=(x1+x2)/2,my=Math.min(y1,y2)-150;for(var i=0;i<=40*f;i++){var u=i/40;g.lineTo((1-u)*(1-u)*x1+2*u*(1-u)*mx+u*u*x2,(1-u)*(1-u)*y1+2*u*(1-u)*my+u*u*y2);}g.stroke();g.setLineDash([]);}
    function barras(v,f,hi,rot,cores){var n=v.length,w=1080/n;v.forEach(function(a,i){var h=a*700*suave(f*1.6-i/n*.6);g.fillStyle=cores?cores[i]:i===hi?ROSA:'rgba(30,20,102,.2)';g.beginPath();g.roundRect(60+i*w+w*.1,CH-h,w*.8,h,[18,18,0,0]);g.fill();if(rot&&rot[i]){g.fillStyle=INK;g.font='700 36px "Space Grotesk",sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(rot[i],60+i*w+w/2,CH+56);}});}
    var C2='#9B6BDF',C3='#57C785',C4='#FF8A5B';
    var CENA={
      passou:function(t){torre(930);var n=0;[0,1.5,3].forEach(function(d,i){var x=-160+(t-d)*330;if(t>d){if(x>520)n++;gente(Math.min(x,1500),1,{anda:t+i,cor:['#39A9E8',C2,C3][i],a:lim((1360-x)/120,0,1)});}});chip(330,150,n+(n===1?' passou':' passaram'));},
      voltou:function(t){torre(930);var x=t<1.9?-160+t*400:t<3?1500:1400-(t-3)*400;if(t<1.9)gente(x,1,{anda:t});else if(t>2.2){x=-160+(t-2.2)*300;x=Math.min(x,560);gente(x,1,{anda:x<560?t:0});if(x>300){alvo(x,250);chip(x,360,'já conheço');}}chip(330,150,t>3.8?'1 pessoa, 2 visitas':'1 pessoa');},
      grupo:function(t){torre(930);var x=Math.min(440,-200+t*280),a=x<440?t:0;gente(x,1,{anda:a,cor:ROSA});gente(x+170,1,{anda:a&&a+.5,cor:C3,s:.72});if(x>=440){g.strokeStyle=INK;g.lineWidth=9;g.setLineDash([24,18]);g.beginPath();g.roundRect(x-150,CH-560,460,590,60);g.stroke();g.setLineDash([]);chip(x+80,330,'vieram juntos');}},
      caminho:function(t){torre(600);var f=lim(t/3.6,0,1),x=-60+f*1320;gente(x,1,{anda:f<1?t:0,y:CH+40});seta(80,400,1120,400,f);chip(150,470,'entrou');if(f>.8)chip(1040,470,'saiu');},
      parou:function(t){torre(930);[0,1,2,3].forEach(function(i){var d=i*.55,x=-160+(t-d)*330;if(i===2){x=Math.min(x,600);gente(x,1,{anda:x<600?t:0,cor:ROSA});if(x>=600)alvo(600,290);}else gente(x,1,{anda:t+i,cor:['#39A9E8',C2,0,C3][i],a:lim((1330-x)/140,0,1)});});chip(330,150,t>2.9?'1 em 4 parou':'4 passaram');},
      demora:function(t){torre(930);var x=Math.min(600,-60+t*200),s=Math.min(t,3.3);gente(x,1,{anda:x<600?t:0});g.strokeStyle=ROSA;g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(40,CH+70);g.lineTo(Math.max(41,x),CH+70);g.stroke();chip(330,150,s.toFixed(1).replace('.',',')+' s até parar');},
      tempo:function(t){torre(930);gente(590,1,{});alvo(590,290);var s=Math.floor(t*4);g.lineWidth=34;g.strokeStyle='rgba(30,20,102,.15)';g.beginPath();g.arc(250,270,150,0,7);g.stroke();g.strokeStyle=ROSA;g.lineCap='round';g.beginPath();g.arc(250,270,150,-1.57,-1.57+6.28*lim(t/5,0.01,1));g.stroke();g.fillStyle=INK;g.font='400 92px "Titan One",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s+' s',250,276);},
      olhou:function(t){torre(930);var v=t>1.7;gente(540,v?1:-1,{});if(v){var f=suave((t-1.7)/.7),G=g.createLinearGradient(580,0,900,0);G.addColorStop(0,'rgba(254,46,122,.55)');G.addColorStop(1,'rgba(254,46,122,0)');g.fillStyle=G;g.beginPath();g.moveTo(590,CH-448);g.lineTo(590+330*f,CH-690);g.lineTo(590+330*f,CH-190);g.fill();}chip(330,150,v?'virou para o produto':'de costas',v?ROSA:INK);},
      mao:function(t){torre(930);var b=suave((t-1)/.6)*(1-suave((t-4.4)/.5));if(b>.8){g.fillStyle='rgba(254,46,122,.3)';g.beginPath();g.arc(805,CH-362,90+Math.sin(t*6)*10,0,7);g.fill();}gente(640,1,{br:b});chip(330,150,b>.8?'mão no produto':'só olhando',b>.8?ROSA:INK);},
      fila:function(t){var n=Math.min(6,2+Math.floor(t*1.2)),i;g.fillStyle=INK;g.beginPath();g.roundRect(960,CH-260,200,260,24);g.fill();g.fillStyle=AM;g.font='700 42px "Space Grotesk",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Caixa',1060,CH-130);for(i=n-1;i>=0;i--)gente(870-i*145,1,{s:.86,cor:['#39A9E8',ROSA,C3,C2,C4,'#5C6BC0'][i]});var m=n>=5;chip(400,200,n+' na fila',m?'#D3122A':INK);if(m)chip(400,310,'passou do limite','#D3122A');},
      pico:function(t){var v=[.2,.3,.5,.62,.4,.34,.5,.78,1,.82,.45,.22];barras(v,t/1.6,8,['10h','','','13h','','','16h','','18h','','','21h']);if(t>1.6)chip(60+8.5*90,210,'18h',ROSA);},
      calor:function(t){g.save();g.translate(600,600);g.scale(1,.62);var f=suave(t/2.5);g.fillStyle='rgba(30,20,102,.92)';g.beginPath();g.roundRect(-560,-560,1120,1100,60);g.fill();g.globalCompositeOperation='lighter';[[0,120,380,1],[-260,330,240,.7],[280,300,260,.75],[-380,60,180,.4],[400,-60,170,.35]].forEach(function(p){var G=g.createRadialGradient(p[0],p[1],0,p[0],p[1],p[2]);G.addColorStop(0,'rgba(255,190,40,'+.75*p[3]*f+')');G.addColorStop(.4,'rgba(254,46,122,'+.6*p[3]*f+')');G.addColorStop(1,'rgba(90,30,170,0)');g.fillStyle=G;g.beginPath();g.arc(p[0],p[1],p[2],0,7);g.fill();});g.restore();if(tor.complete&&tor.naturalWidth){var h=560;g.drawImage(tor,600-h*tor.naturalWidth/tor.naturalHeight/2,60,h*tor.naturalWidth/tor.naturalHeight,h);}},
      equipe:function(t){torre(930);gente(590,1,{cor:'#2B2560',br:.75+.25*Math.sin(t*3)});var m=Math.min(17,Math.floor(t*6)),q=m>=15;alvo(590,290,q?'rgba(30,20,102,.35)':ROSA);chip(330,150,m+' min');if(q)chip(330,260,'equipe, fora da conta',VINHO);},
      troca:function(t){var f=t/1.4;barras([.56,0,.82],f,2,['7 dias antes','','7 dias depois']);if(t>1.6)chip(600,180,'+5 pontos',ROSA);},
      publico:function(t){var a=suave(t/1.2);gente(220,1,{frente:1,cor:ROSA,a:a});gente(470,1,{frente:1,cor:'#39A9E8',a:a});gente(720,1,{frente:1,cor:C3,s:.7,a:a});gente(960,1,{frente:1,cor:C2,a:a});g.globalAlpha=1;chip(600,160,t>1.8?'só a soma por hora':'sem rosto',t>1.8?ROSA:INK);},
      saude:function(t){var off=t>2&&t<4.2;g.save();g.translate(600,560);g.rotate(Math.sin(t*.9)*.12);g.fillStyle=INK;g.beginPath();g.roundRect(-300,-130,520,260,60);g.fill();g.fillStyle='#0d0838';g.beginPath();g.roundRect(170,-100,130,200,30);g.fill();g.fillStyle=off?'#6B648F':'#39A9E8';g.beginPath();g.arc(235,0,62,0,7);g.fill();g.fillStyle=off?'#D3122A':'#28C76F';g.beginPath();g.arc(-220,-60,22,0,7);g.fill();g.restore();g.strokeStyle=INK;g.lineWidth=44;g.lineCap='round';g.beginPath();g.moveTo(480,700);g.lineTo(480,880);g.lineTo(280,880);g.stroke();chip(600,230,off?'sem imagem':'lendo',off?'#D3122A':'#17803D');}
    };
    function poe(n){k=n;t0=-1;bt.forEach(function(b,i){b.classList.toggle('on',i===n);});fr.textContent=bt[n].dataset.d;}
    function des(t){g.clearRect(0,0,1200,1120);g.strokeStyle='rgba(30,20,102,.18)';g.lineWidth=5;g.lineCap='round';if(['calor','saude'].indexOf(bt[k].dataset.c)<0){g.beginPath();g.moveTo(20,CH+8);g.lineTo(1180,CH+8);g.stroke();}g.save();CENA[bt[k].dataset.c](t);g.restore();}
    bt.forEach(function(b,i){b.addEventListener('click',function(e){e.stopPropagation();mao=true;poe(i);});});poe(8);
    if(pdf){tor.onload=function(){des(2.6);};des(2.6);if(document.fonts&&document.fonts.load)document.fonts.load('46px "Titan One"').then(function(){des(2.6);});}
    else{poe(0);laco(sec,function(dt){t0=t0<0?0:t0+dt;if(t0>5.6){if(mao)t0=0;else poe((k+1)%bt.length);t0=Math.max(0,t0);}des(t0);});}}

  /* qual bala saiu */
  var p=$('#pdTorre');
  if(p){var q=p.getContext('2d'),im=new Image(),E=1500/1667,OX=10,OY=8,XS=[[186,308],[317,443],[449,573]],YS=[[271,455],[483,665],[690,872],[895,1076]],
      N=['Dentaduras','Minhocas','Beijos','Amoras','Ursinhos','Bananas','Mix Surpresa','Sorvetinho','Morango','Oceanitos','Sapo','Ovos Fritos'],COR=['#1E93D2','#7A1FA8','#D9177F','#C8102E','#118A45','#9CC31B','#E84C88','#1BAFB5','#D6202B','#1590AE','#43B72A','#E23B33'],
      est=N.map(function(){return 4;}),peg=[9,7,5,6,3,2,4,2,5,1,2,1],voa=[],cesta=[],ev=[],prox=.8,sr=5,marc={};
    im.src='assets/render/torre-imp-frente.webp';
    function rnd(){sr=(sr*16807)%2147483647;return sr/2147483647;}
    function cx(i){var a=XS[i%3],b=YS[i/3|0];return [a[0],b[0],a[1]-a[0],b[1]-b[0]];}
    function log(a,i,x){ev.unshift('<li><b>'+a+'</b>'+N[i]+(x||'')+'</li>');ev=ev.slice(0,4);$('#pdEv').innerHTML=ev.join('');}
    function rank(){var m=N.map(function(n,i){return [n,peg[i],COR[i]];}).sort(function(a,b){return b[1]-a[1];}).slice(0,4);$('#pdRank').innerHTML=m.map(function(a){return '<li>'+a[0]+'<b>'+a[1]+'</b><i style="--c:'+a[2]+';--w:'+a[1]/m[0][1]*100+'%"></i></li>';}).join('');}
    function pega(i,dev){if(est[i]<=0)return;est[i]--;peg[i]++;voa.push({i:i,t:0,dev:dev});marc[i]=1;log('pegou',i);rank();if(!est[i])log('faltou',i,' na prateleira');}
    function pac(i,x,y,s,r){var c=cx(i);q.save();q.translate(x,y);q.rotate(r||0);q.shadowColor='rgba(30,20,102,.35)';q.shadowBlur=26;q.shadowOffsetY=12;q.drawImage(im,c[0]+2,c[1]+2,c[2]-4,c[3]-4,-c[2]*s/2,-c[3]*s/2,c[2]*s,c[3]*s);q.restore();}
    var BX=1390,BY=1180;
    function des2(dt,t){q.clearRect(0,0,1880,1520);if(!im.complete||!im.naturalWidth)return;q.drawImage(im,OX,OY,im.naturalWidth*E,1500);
      N.forEach(function(n,i){var c=cx(i),x=OX+c[0]*E,y=OY+c[1]*E,w=c[2]*E,h=c[3]*E;if(est[i]<=0){q.fillStyle='#0C0B10';q.fillRect(x-2,y,w+4,h+2);q.strokeStyle=ROSA;q.lineWidth=5;q.setLineDash([14,11]);q.strokeRect(x+6,y+8,w-12,h-16);q.setLineDash([]);q.fillStyle='#fff';q.font='700 27px "Space Grotesk",sans-serif';q.textAlign='center';q.fillText('faltou',x+w/2,y+h/2+9);}
        if(marc[i]>0){marc[i]-=dt*.8;q.strokeStyle='rgba(255,228,26,'+lim(marc[i]*1.5,0,1)+')';q.lineWidth=9;q.strokeRect(x-2,y-2,w+4,h+4);}});
      q.strokeStyle=INK;q.lineWidth=20;q.lineCap='round';q.beginPath();q.moveTo(BX-230,BY);q.quadraticCurveTo(BX,BY-330,BX+230,BY);q.stroke();
      cesta.slice(-9).forEach(function(i,n){var a=n%5,b=n/5|0;pac(i,BX-190+a*95+b*48,BY+20-(b?34:0)+(a%2)*14,1,(a-2)*.09);});
      q.fillStyle=ROSA;q.beginPath();q.moveTo(BX-300,BY+30);q.lineTo(BX+300,BY+30);q.lineTo(BX+245,BY+290);q.quadraticCurveTo(BX+240,BY+310,BX+215,BY+310);q.lineTo(BX-215,BY+310);q.quadraticCurveTo(BX-240,BY+310,BX-245,BY+290);q.fill();q.fillStyle=VINHO;q.beginPath();q.roundRect(BX-325,BY,650,52,26);q.fill();
      q.strokeStyle='rgba(255,255,255,.35)';q.lineWidth=12;for(var j=-3;j<=3;j++){q.beginPath();q.moveTo(BX+j*74,BY+95);q.lineTo(BX+j*66,BY+262);q.stroke();}
      voa.forEach(function(v){v.t+=dt;var c=cx(v.i),x0=OX+(c[0]+c[2]/2)*E,y0=OY+(c[1]+c[3]/2)*E,x1=v.dev?930:BX-60,y1=v.dev?925:BY-20,f=suave(v.t/1.1),s=1+.75*Math.sin(Math.min(1,v.t/1.1)*Math.PI*(v.dev?.5:1));if(v.dev){if(v.t>2)f=1-suave((v.t-2)/.9),s=1+.75*f;if(v.t>2.9){v.fim=true;est[v.i]++;marc[v.i]=1;log('devolveu',v.i);return;}}else if(v.t>1.1){v.fim=true;cesta.push(v.i);log('pôs na cesta',v.i);return;}
        pac(v.i,x0+(x1-x0)*f,y0+(y1-y0)*f-Math.sin(f*Math.PI)*(v.dev?30:190),s*E,v.dev?.06*f:.4*Math.sin(f*Math.PI));if(v.dev&&v.t>.9&&v.t<2.1){q.font='700 34px "Space Grotesk",sans-serif';q.textAlign='center';var l=N[v.i],w=q.measureText(l).width+50;q.fillStyle=INK;q.beginPath();q.roundRect(x1-w/2,y1-250,w,62,31);q.fill();q.fillStyle='#fff';q.fillText(l,x1,y1-207);}});
      voa=voa.filter(function(v){return !v.fim;});}
    function onde(e){var r=p.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*1880-OX)/E,y=((e.clientY-r.top)/r.height*1520-OY)/E;for(var i=0;i<12;i++){var c=cx(i);if(x>=c[0]&&x<=c[0]+c[2]&&y>=c[1]&&y<=c[1]+c[3])return i;}return -1;}
    p.addEventListener('click',function(e){var i=onde(e);if(i>=0){e.stopPropagation();prox=5;pega(i,rnd()<.25);}});
    rank();log('pegou',3);log('devolveu',3);log('pegou',0);log('pôs na cesta',0);
    if(pdf){est[7]=0;cesta=[0,2,1,8,6];log('faltou',7,' na prateleira');im.onload=function(){des2(0,0);};des2(0,0);}
    else laco(p.closest('.tela'),function(dt,t){prox-=dt;if(prox<=0){prox=2.3;var l=[0,1,2,3,6,8,0,7,5,4,10],i=l[Math.floor(rnd()*l.length)];if(est[i]<=0){est=N.map(function(){return 4;});cesta=[];}pega(i,rnd()<.28);}des2(dt,t);});}
})();
