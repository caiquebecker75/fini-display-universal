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
    if(pulaVirada){pulaVirada();return;}
    if(window.__filme&&window.__filme())return;   /* a abertura está passando: o clique pula para o fim dela */
    const t=telas[atual];
    if(t&&!modoPdf&&!html.classList.contains('cel')&&!trocando){const p=t.querySelector('.passo:not(.on)');if(p){p.classList.add('on');marcaPassos(t);return;}}
    ir(atual+1);
  }
  function marcaPassos(t){const ps=t.querySelectorAll('.passo');const on=t.querySelectorAll('.passo.on').length;cont.dataset.passos=ps.length&&on<ps.length?'•'.repeat(ps.length-on):'';}
  window.__avanca=avanca;
  const wipe=$('#wipe');let trocando=false;
  /* data-teaser: uma frase sozinha na tela antes de uma virada. Só indo para a frente, uma vez, e um clique pula */
  const virada=$('#virada'),jaViu={};let pulaVirada=null;
  const direto=new URLSearchParams(location.search).has('direto');
  function viraTela(n){
    jaViu[n]=1;trocando=true;$('p',virada).innerHTML=telas[n].dataset.teaser;virada.className='vai';html.dataset.virada='1';let fim=0;
    const t1=setTimeout(()=>pulaVirada&&pulaVirada(),2900);
    pulaVirada=()=>{if(fim)return;fim=1;clearTimeout(t1);pulaVirada=null;virada.className='vai sai';delete html.dataset.virada;troca(n,260);setTimeout(()=>{virada.className='';trocando=false;},620);};
  }
  virada.addEventListener('click',e=>{e.stopPropagation();if(pulaVirada)pulaVirada();});
  function ir(n){
    n=Math.max(0,Math.min(total-1,n));if(n===atual||trocando)return;
    if(atual<0||modoPdf||html.classList.contains('cel')||matchMedia('(prefers-reduced-motion:reduce)').matches){troca(n);return;}
    if(n===atual+1&&telas[n].dataset.teaser&&!jaViu[n]&&!direto){viraTela(n);return;}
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

/* ===== aluguel e leitura por câmera: gráficos, simulador e simulações ===== */
(function(){
  'use strict';
  var html=document.documentElement,pdf=html.classList.contains('pdf'),cel=function(){return html.classList.contains('cel');};
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var BRL=function(v){return 'R$\u00a0'+Math.round(v).toLocaleString('pt-BR');},NUM=function(v){return Math.round(v).toLocaleString('pt-BR');};
  function vendo(sec,liga,desliga){var on=false,vis=false;function chk(){var a=sec.classList.contains('ativa')||(cel()&&vis);if(a&&!on){on=true;liga();}else if(!a&&on){on=false;desliga&&desliga();}}
    new MutationObserver(chk).observe(sec,{attributes:true,attributeFilter:['class']});if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;chk();},{threshold:.15}).observe(sec);chk();}
  function laco(sec,passo){var raf=0,ult=0;vendo(sec,function(){ult=performance.now();(function p(n){raf=requestAnimationFrame(p);var dt=Math.min(.06,(n-ult)/1000);ult=n;passo(dt,n/1000);})(ult);},function(){cancelAnimationFrame(raf);});}
  function sorte(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  $$('.v input[type=range]').forEach(function(i){['pointerdown','click','keydown'].forEach(function(e){i.addEventListener(e,function(x){x.stopPropagation();});});});

  /* simulador do aluguel: 499 sem LED, 1.500 com LED, por módulo */
  $$('.conta').forEach(function(sec){var v={t:60,i:10,m:6},led=0,PR=[499,1500];function c(){var mod=v.t+4*v.i,al=mod*PR[led];$('#cnT').textContent=v.t;$('#cnI').textContent=v.i;$('#cnM').textContent=v.m;$('#cnMes').textContent=BRL(al);$('#cnV').textContent=(led?'Com':'Sem')+' LED, por mês';
      $('#cnTot').textContent=NUM(v.t+v.i)+(v.t+v.i===1?' loja, ':' lojas, ')+NUM(mod)+(mod===1?' módulo. ':' módulos. ')+'Em '+v.m+(v.m>1?' meses, ':' mês, ')+BRL(al*v.m)+'.';}
    $$('input',sec).forEach(function(i){i.addEventListener('input',function(){v[i.dataset.k]=+i.value;c();});});
    $$('.al-v button',sec).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();led=+b.dataset.led;$$('.al-v button',sec).forEach(function(x){x.classList.toggle('on',x===b);});c();});});c();});

  /* o que a câmera embutida enxerga: um leque que sai de baixo da testeira e vai até o chão */
  $$('#seCampo').forEach(function(c){var g=c.getContext('2d'),az=-22*Math.PI/180,el=8*Math.PI/180,D=[Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el)],E=[D[0]*4.35,D[1]*4.35,.865+D[2]*4.35],R=[Math.cos(az),Math.sin(az),0],U=[-Math.sin(az)*Math.sin(el),Math.cos(az)*Math.sin(el),Math.cos(el)];
    function P(x,y,z){var v=[x-E[0],y-E[1],z-E[2]],p=-(v[0]*D[0]+v[1]*D[1]+v[2]*D[2]);return [480+2160*(v[0]*R[0]+v[1]*R[1]+v[2]*R[2])/p,540-2160*(v[0]*U[0]+v[1]*U[1]+v[2]*U[2])/p];}
    var C=P(-.0035,-.2385,1.4935);
    function roda(r,z){var q=[],i;for(i=0;i<=48;i++){var a=i/48*6.2832;q.push(P(r*.52*Math.cos(a),-.86+r*.34*Math.sin(a),z));}return q;}
    function traca(q){g.beginPath();q.forEach(function(e,i){i?g.lineTo(e[0],e[1]):g.moveTo(e[0],e[1]);});g.closePath();}
    function des(t){g.clearRect(0,0,1200,1300);var a=Math.min(1,t/1.3);a=a*a*(3-2*a);var q=roda(1,0).map(function(e){return [C[0]+(e[0]-C[0])*a,C[1]+(e[1]-C[1])*a];}),l=q.reduce(function(m,e){return e[0]<m[0]?e:m;}),r=q.reduce(function(m,e){return e[0]>m[0]?e:m;}),G=g.createLinearGradient(0,C[1],0,C[1]+900*a+1);
      G.addColorStop(0,'rgba(255,228,26,.60)');G.addColorStop(1,'rgba(255,228,26,.10)');g.fillStyle=G;g.beginPath();g.moveTo(C[0],C[1]);g.lineTo(l[0],l[1]);g.lineTo(r[0],r[1]);g.closePath();g.fill();
      g.fillStyle='rgba(255,228,26,.22)';traca(q);g.fill();g.strokeStyle='#FFE41A';g.lineWidth=5;g.setLineDash([18,14]);g.lineDashOffset=-t*26;g.stroke();g.setLineDash([]);
      if(a>=1){var u=(t%2.6)/2.6;g.strokeStyle='rgba(255,228,26,'+(.9*(1-u))+')';g.lineWidth=4;traca(roda(u,0));g.stroke();}
      g.fillStyle='#FFE41A';g.beginPath();g.arc(C[0],C[1],10,0,7);g.fill();}
    if(pdf){des(3.4);return;}var t0=0,sec=c.closest('.tela');laco(sec,function(dt){t0+=dt;des(t0);});new MutationObserver(function(){if(!sec.classList.contains('ativa'))t0=0;}).observe(sec,{attributes:true,attributeFilter:['class']});});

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
      if(p.est==='para'){var a='parou há '+Math.floor(p.par)+' s',b2=p.br>.6?'mão no produto':'';g.font='700 25px "Barlow",sans-serif';var w=Math.max(g.measureText(a).width,b2?g.measureText(b2).width:0)+34,hh=b2?78:46,X=x2+10,Y=y1;g.fillStyle='rgba(30,20,102,.93)';g.beginPath();g.roundRect(X,Y,w,hh,14);g.fill();g.fillStyle='#fff';g.fillText(a,X+17,Y+32);if(b2){g.fillStyle='#FFE41A';g.fillText(b2,X+17,Y+63);}}}
    function chao(){g.lineWidth=1.5;g.strokeStyle='rgba(254,46,122,.13)';for(var i=-9;i<=9;i++){var a=P(i*.6,-2.7,0),b=P(i*.6,4.2,0);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}for(i=-4;i<=7;i++){a=P(-5.4,i*.6,0);b=P(5.4,i*.6,0);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}}
    function corCalor(v){v=Math.min(1,v);return v<.5?'rgba(255,'+Math.round(214-v*180)+',60,'+(.15+v*.9)+')':'rgba(254,'+Math.round(124-(v-.5)*156)+','+Math.round(60+(v-.5)*124)+',.78)';}
    function desenha(t){
      g.clearRect(0,0,W,H);chao();
      if(verCalor){var mx=0,i,j;for(i=0;i<calor.length;i++)mx=Math.max(mx,calor[i]);mx=Math.max(mx*.55,.5);for(j=0;j<NY;j++)for(i=0;i<NX;i++){var v=calor[j*NX+i]/mx;if(v<.05)continue;var x=X0+i*CX,y=Y0+j*CX,q=[P(x,y,0),P(x+CX*1.06,y,0),P(x+CX*1.06,y+CX*1.06,0),P(x,y+CX*1.06,0)];g.fillStyle=corCalor(v);g.beginPath();q.forEach(function(e,n){n?g.lineTo(e[0],e[1]):g.moveTo(e[0],e[1]);});g.fill();}}
      var z=ZN.map(function(e){return P(e[0],e[1],0);});g.beginPath();z.forEach(function(e,n){n?g.lineTo(e[0],e[1]):g.moveTo(e[0],e[1]);});g.closePath();if(!verCalor){g.fillStyle='rgba(255,228,26,.42)';g.fill();}g.setLineDash([16,12]);g.lineWidth=4;g.strokeStyle='#FE2E7A';g.stroke();g.setLineDash([]);
      var fr=gente.filter(function(p){return !p.tras;}),tr=gente.filter(function(p){return p.tras;}),ord=function(a,b){return P(b.x,b.y,0)[3]-P(a.x,a.y,0)[3];};
      tr.sort(ord).forEach(pessoa);var k=Math.floor(t/2.4)%2,I=im[k].complete&&im[k].naturalWidth?im[k]:im[0];if(I.complete&&I.naturalWidth)g.drawImage(I,DX,0,W,H);
      if(!verCalor){var C=P(-.02,-.25,1.49),Z=[z[0],z[1]],G=g.createLinearGradient(C[0],C[1],(z[0][0]+z[1][0])/2,(z[0][1]+z[1][1])/2);G.addColorStop(0,'rgba(254,46,122,.34)');G.addColorStop(1,'rgba(254,46,122,.04)');g.fillStyle=G;g.beginPath();g.moveTo(C[0],C[1]);g.lineTo(Z[0][0],Z[0][1]);g.lineTo(Z[1][0],Z[1][1]);g.closePath();g.fill();g.fillStyle='#FE2E7A';g.beginPath();g.arc(C[0],C[1],7+2*Math.sin(t*4),0,7);g.fill();}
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
    function placar(){$('#smP').textContent=tot.p;$('#smS').textContent=tot.s;$('#smM').textContent=tot.m;$('#smT').textContent=(tot.n?Math.round(tot.t/tot.n):0)+' s';var w=tot.p/9;$('#smG').textContent=(24+1.6*Math.sin(w)).toFixed(1).replace('.',',')+' °C';$('#smU').textContent=Math.round(55+4*Math.cos(w))+'%';}
    function adianta(s){for(var i=0;i<s*20;i++)passo(.05);}
    $$('[data-sim]',sec).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();if(b.dataset.sim==='vel'){vel=vel===1?6:1;b.classList.toggle('on',vel>1);b.textContent=vel>1?'Velocidade normal':'Acelerar';}else{verCalor=!verCalor;b.classList.toggle('on',verCalor);if(verCalor&&tot.p<60)adianta(120);}});});
    adianta(34);if(pdf||location.search.indexOf('pdf')>=0){im[0].onload=function(){desenha(0);};desenha(0);placar();return;}
    laco(sec,function(dt,t){for(var i=0;i<vel;i++)passo(dt);desenha(t);placar();});});

})();

/* ===== tudo o que a câmera lê (cenas) ===== */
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
    function barras(v,f,hi,rot,cores){var n=v.length,w=1080/n;v.forEach(function(a,i){var h=a*700*suave(f*1.6-i/n*.6);g.fillStyle=cores?cores[i]:i===hi?ROSA:'rgba(30,20,102,.2)';g.beginPath();g.roundRect(60+i*w+w*.1,CH-h,w*.8,h,[18,18,0,0]);g.fill();if(rot&&rot[i]){g.fillStyle=INK;g.font='700 36px "Barlow",sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(rot[i],60+i*w+w/2,CH+56);}});}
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
      fila:function(t){var n=Math.min(6,2+Math.floor(t*1.2)),i;g.fillStyle=INK;g.beginPath();g.roundRect(960,CH-260,200,260,24);g.fill();g.fillStyle=AM;g.font='700 42px "Barlow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Caixa',1060,CH-130);for(i=n-1;i>=0;i--)gente(870-i*145,1,{s:.86,cor:['#39A9E8',ROSA,C3,C2,C4,'#5C6BC0'][i]});var m=n>=5;chip(400,200,n+' na fila',m?'#D3122A':INK);if(m)chip(400,310,'passou do limite','#D3122A');},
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
})();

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
