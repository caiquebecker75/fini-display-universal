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
