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
