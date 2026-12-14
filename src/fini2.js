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
