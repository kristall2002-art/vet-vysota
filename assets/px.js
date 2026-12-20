/* Параллакс первого экрана (образец «в сети» parallax-vet-obrazets, Сергей 20.12). Слои двигаются от прокрутки,
   на компьютере — ещё от мыши, на Android — от наклона телефона (на iPhone разрешение на датчики не спрашиваем).
   Кадры считаются только при прокрутке и движении; без движения («меньше движения», версия для слабовидящих) — всё стоит. */
(function(){
  'use strict';
  var d=document,H=d.documentElement,sc=d.querySelector('.pxs');if(!sc)return;
  var st=sc.querySelector('.pxstage'),q=function(c){return sc.querySelector('.px-'+c)};
  var back=q('back'),paws=q('paws'),mid=q('mid'),near=q('near'),ground=q('ground'),txt=sc.querySelector('.pxtxt');
  var first=d.querySelector('.pxfirst'),hdr=d.querySelector('.hdr');
  var mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
  var tx=0,ty=0,mx=0,my=0,raf=0,hh=74,still=true;
  function isStill(){return mq.matches||H.getAttribute('data-hc')==='1'}
  function setHH(){hh=hdr?hdr.offsetHeight:74;sc.style.setProperty('--hh',hh+'px')}
  function mode(){
    still=isStill();
    H.classList.toggle('pxno',still);H.classList.toggle('pxmove',!still);
    if(still){[back,paws,mid,near,ground,txt,first].forEach(function(e){if(e){e.style.transform='';e.style.opacity=''}});if(first)first.classList.add('on')}
    else ask();
  }
  function ask(){if(!raf&&!still)raf=requestAnimationFrame(frame)}
  function frame(){
    raf=0;if(still)return;
    var r=sc.getBoundingClientRect(),vh=st.clientHeight,vw=st.clientWidth;
    var p=clamp((hh-r.top)/Math.max(1,r.height-vh),0,1);
    mx+=(tx-mx)*.08;my+=(ty-my)*.08;
    if(r.bottom>-50){
      back.style.transform='translate3d('+(mx*-10)+'px,'+(-p*vh*.03+my*-6)+'px,0) scale('+(1+p*.04)+')';
      paws.style.transform='translate3d('+(mx*-22)+'px,'+(-p*vh*.16+my*-12)+'px,0) scale('+(1+p*.14)+')';
      mid.style.transform='translate3d('+(mx*-36)+'px,'+(-p*vh*.30+my*-12)+'px,0) scale('+(1+p*.22)+')';
      near.style.transform='translate3d('+(mx*-70+p*vw*.05)+'px,'+(-p*vh*.58+my*-22)+'px,0) scale('+(1+p*.5)+')';
      ground.style.transform='translate3d('+(mx*-90)+'px,'+(-p*vh*.92+my*-28)+'px,0)';
      txt.style.transform='translate3d('+(mx*-10)+'px,'+(-p*vh*.40)+'px,0)';
      txt.style.opacity=(1-clamp(p/.4,0,1)).toFixed(3);
      if(first){var o=clamp((p-.5)/.4,0,1);first.style.opacity=o.toFixed(3);first.style.transform='translateY('+((1-o)*40)+'px)';first.classList.toggle('on',p>.6)}
    }
    if(Math.abs(tx-mx)>.002||Math.abs(ty-my)>.002)ask();
  }
  addEventListener('scroll',ask,{passive:true});
  addEventListener('resize',function(){setHH();ask()});
  if(window.matchMedia&&matchMedia('(pointer: fine)').matches)
    addEventListener('pointermove',function(e){tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;ask()},{passive:true});
  else if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission!=='function')
    addEventListener('deviceorientation',function(e){if(e.gamma==null)return;tx=clamp(e.gamma/22,-1,1);ty=clamp((e.beta-50)/22,-1,1);ask()});
  if(mq.addEventListener)mq.addEventListener('change',mode);
  d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-a="hc"]'))setTimeout(mode,0)});

  /* компьютер: один жест колеса / стрелка / PageDown / пробел плавно доводит до конца сцены, обратно так же */
  if(window.matchMedia&&matchMedia('(pointer: fine)').matches){
    var busy=false,lockUntil=0;
    var endY=function(){return sc.getBoundingClientRect().top+scrollY+sc.offsetHeight-st.offsetHeight-hh};
    var go=function(to,ms){
      busy=true;var from=scrollY,t0=performance.now();
      var step=function(t){var k=clamp((t-t0)/ms,0,1),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,from+(to-from)*e);
        if(k<1)requestAnimationFrame(step);else{busy=false;lockUntil=performance.now()+350;scrollTo(0,to)}};
      requestAnimationFrame(step);
    };
    var handle=function(dir){
      if(still)return false;
      if(busy||performance.now()<lockUntil)return true;
      var y=scrollY,end=endY();
      if(dir>0&&y<end-4){go(end,900);return true}
      if(dir<0&&y>0&&y<=end+4){go(0,900);return true}
      return false;
    };
    addEventListener('wheel',function(e){if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX)||e.deltaY===0)return;if(handle(e.deltaY>0?1:-1))e.preventDefault()},{passive:false});
    addEventListener('keydown',function(e){
      if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT|BUTTON/.test((e.target&&e.target.tagName)||''))return;
      if(d.querySelector('#rec.on'))return;
      var k=e.key,dir=0;
      if(k==='ArrowDown'||k==='PageDown'||(k===' '&&!e.shiftKey))dir=1;else if(k==='ArrowUp'||k==='PageUp'||(k===' '&&e.shiftKey))dir=-1;
      if(dir&&handle(dir))e.preventDefault();
    });
  }

  setHH();mode();
  var shown=false,show=function(){if(shown)return;shown=true;H.classList.add('pxready');setHH();ask()};
  var imgs=[].slice.call(st.querySelectorAll('img'));
  Promise.all(imgs.map(function(im){return im.complete&&im.naturalWidth?1:new Promise(function(res){im.addEventListener('load',res,{once:true});im.addEventListener('error',res,{once:true})})}))
    .then(function(){return d.fonts&&d.fonts.ready?d.fonts.ready:1}).then(show);
  setTimeout(show,3500);
})();
