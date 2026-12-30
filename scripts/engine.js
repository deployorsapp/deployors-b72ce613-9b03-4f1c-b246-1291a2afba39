
(function(){
var cv=document.getElementById('game');if(!cv||!cv.getContext)return;
var ctx=cv.getContext('2d'),stage=cv.parentElement,shell=document.querySelector('.gm-shell')||document.body;
var G=window.Game={W:960,H:540,state:'menu',score:0,best:0,level:1,lives:3,time:0,muted:false,won:false};
var def={},STEP=1/60,acc=0,last=0,scale=1,keys={},pressed={},parts=[],texts=[],shakeT=0,shakeP=0,flashT=0,flashD=1,flashC='#fff',broken=false,cache={},ac=null,storeKey='deployors-game-best';
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function each(s,f){Array.prototype.forEach.call(document.querySelectorAll(s),f)}
function fail(e){if(broken)return;broken=true;setTimeout(function(){throw e},0)}
G.util={rand:function(a,b){return a+Math.random()*(b-a)},pick:function(l){return l[Math.floor(Math.random()*l.length)]},clamp:function(v,a,b){return v<a?a:v>b?b:v},lerp:function(a,b,t){return a+(b-a)*t},hit:function(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y},near:function(a,b,r){var x=a.x-b.x,y=a.y-b.y;return x*x+y*y<r*r}};
function fit(){var r=stage.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);if(!r.width)return;scale=r.width/G.W;cv.width=Math.round(G.W*scale*d);cv.height=Math.round(G.H*scale*d);ctx.setTransform(scale*d,0,0,scale*d,0,0)}
var map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Space:'a',KeyZ:'a',Enter:'a',KeyJ:'a',KeyX:'b',KeyK:'b',ShiftLeft:'b'};
function set(n,v){if(v&&!keys[n])pressed[n]=true;keys[n]=v}
addEventListener('keydown',function(e){var tag=(e.target&&e.target.tagName)||'';if(/INPUT|TEXTAREA|SELECT|BUTTON/.test(tag))return;if(e.code==='KeyP'||e.code==='Escape'){if(G.state==='play')G.pause();else if(G.state==='pause')G.resume();return}var n=map[e.code];if(!n)return;e.preventDefault();if(G.state!=='play'){if(n==='a'&&!e.repeat){if(G.state==='pause')G.resume();else G.start()}return}set(n,true)});
addEventListener('keyup',function(e){var n=map[e.code];if(n)set(n,false)});
addEventListener('blur',function(){keys={}});
each('[data-pad]',function(b){var n=b.getAttribute('data-pad');function on(e){e.preventDefault();set(n,true);b.classList.add('on')}function off(){set(n,false);b.classList.remove('on')}b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);b.addEventListener('contextmenu',function(e){e.preventDefault()})});
var ptr={x:0,y:0,down:false,pressed:false};
function point(e){var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/scale;ptr.y=(e.clientY-r.top)/scale}
cv.addEventListener('pointerdown',function(e){point(e);ptr.down=true;ptr.pressed=true;audio()});
cv.addEventListener('pointermove',point);
addEventListener('pointerup',function(){ptr.down=false});
addEventListener('pointercancel',function(){ptr.down=false});
G.input={get x(){return(keys.right?1:0)-(keys.left?1:0)},get y(){return(keys.down?1:0)-(keys.up?1:0)},down:function(n){return!!keys[n]},pressed:function(n){return!!pressed[n]},pointer:ptr};
function audio(){if(!ac){var C=window.AudioContext||window.webkitAudioContext;if(C){try{ac=new C()}catch(e){}}}if(ac&&ac.state==='suspended')ac.resume();return ac}
function tone(f,d,type,vol,to,wait){if(G.muted)return;var a=audio();if(!a)return;var t=a.currentTime+(wait||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(to,1),t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.06,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.03)}
function noise(d,vol){if(G.muted)return;var a=audio();if(!a)return;var n=Math.floor(a.sampleRate*d),buf=a.createBuffer(1,n,a.sampleRate),data=buf.getChannelData(0),i;for(i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);var s=a.createBufferSource(),g=a.createGain();g.gain.value=vol||0.08;s.buffer=buf;s.connect(g);g.connect(a.destination);s.start()}
var sfx={click:function(){tone(520,0.05,'sine',0.04)},jump:function(){tone(300,0.16,'square',0.035,620)},coin:function(){tone(880,0.07,'triangle',0.06);tone(1320,0.12,'triangle',0.06,0,0.07)},shoot:function(){tone(700,0.09,'square',0.03,220)},hit:function(){noise(0.16,0.09);tone(150,0.2,'sawtooth',0.05,55)},boom:function(){noise(0.35,0.12);tone(90,0.35,'sine',0.09,35)},power:function(){tone(440,0.09,'triangle',0.05);tone(660,0.09,'triangle',0.05,0,0.09);tone(880,0.16,'triangle',0.05,0,0.18)},win:function(){[523,659,784,1047].forEach(function(f,i){tone(f,0.16,'triangle',0.06,0,i*0.12)})},lose:function(){[392,330,262,196].forEach(function(f,i){tone(f,0.2,'sine',0.06,0,i*0.14)})}};
G.audio={tone:tone,noise:noise,play:function(n){if(sfx[n])sfx[n]()}};
G.fx={burst:function(x,y,color,n,speed){for(var i=0;i<(n||12);i++){var a=Math.random()*6.283,s=(speed||180)*(0.3+Math.random()*0.7);parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:0.35+Math.random()*0.45,r:2+Math.random()*3,c:color||'#fff'})}if(parts.length>500)parts.splice(0,parts.length-500)},shake:function(p,t){if(calm)return;shakeP=p||6;shakeT=t||0.2},flash:function(c,t){if(calm)return;flashC=c||'#fff';flashD=flashT=t||0.15},text:function(x,y,s,c){texts.push({x:x,y:y,s:String(s),c:c||'#fff',t:0})}};
function stepFx(dt){var i,p;for(i=parts.length-1;i>=0;i--){p=parts[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.vx*=0.985;if(p.t>=p.life)parts.splice(i,1)}for(i=texts.length-1;i>=0;i--){p=texts[i];p.t+=dt;p.y-=46*dt;if(p.t>=0.9)texts.splice(i,1)}if(shakeT>0)shakeT-=dt;if(flashT>0)flashT-=dt}
function render(){var i,p;ctx.clearRect(0,0,G.W,G.H);ctx.save();if(shakeT>0)ctx.translate((Math.random()-0.5)*shakeP*2,(Math.random()-0.5)*shakeP*2);if(!broken){try{if(def.draw)def.draw(ctx)}catch(e){fail(e)}}for(i=0;i<parts.length;i++){p=parts[i];ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1-p.t/p.life*0.6),0,6.283);ctx.fill()}ctx.textAlign='center';ctx.font='800 22px system-ui,sans-serif';for(i=0;i<texts.length;i++){p=texts[i];ctx.globalAlpha=1-p.t/0.9;ctx.fillStyle=p.c;ctx.fillText(p.s,p.x,p.y)}ctx.globalAlpha=1;ctx.restore();if(flashT>0){ctx.globalAlpha=Math.max(flashT/flashD,0)*0.5;ctx.fillStyle=flashC;ctx.fillRect(0,0,G.W,G.H);ctx.globalAlpha=1}}
function hud(){var v={score:G.score,best:G.best,level:G.level,lives:G.lives,time:Math.floor(G.time)},k;for(k in v){if(cache[k]!==v[k]){cache[k]=v[k];(function(k){each('[data-hud="'+k+'"]',function(el){el.textContent=String(v[k])})})(k)}}}
function show(s){G.state=s;shell.setAttribute('data-state',s);shell.setAttribute('data-result',G.won?'win':'lose');each('[data-screen]',function(el){el.hidden=el.getAttribute('data-screen')!==s});hud()}
function frame(now){requestAnimationFrame(frame);var dt=Math.min((now-last)/1000,0.1);last=now;if(G.state==='play'&&!broken){acc+=dt;var n=0;while(acc>=STEP&&n<5){G.time+=STEP;try{if(def.update)def.update(STEP)}catch(e){fail(e)}pressed={};ptr.pressed=false;stepFx(STEP);acc-=STEP;n++}if(n===5)acc=0}else if(G.state!=='pause')stepFx(dt);render();hud()}
function reset(){G.score=0;G.level=1;G.lives=def.lives||3;G.time=0;G.won=false;parts=[];texts=[];keys={};pressed={};acc=0;try{if(def.init)def.init()}catch(e){fail(e)}}
G.start=function(){audio();reset();show('play');sfx.click()};
G.pause=function(){if(G.state==='play')show('pause')};
G.resume=function(){if(G.state==='pause'){keys={};show('play')}};
G.menu=function(){reset();show('menu')};
G.addScore=function(n){G.score+=n};
G.nextLevel=function(){G.level++;sfx.power();G.fx.flash('#fff',0.2)};
G.loseLife=function(){G.lives--;sfx.hit();G.fx.shake(9,0.3);G.fx.flash('#ff3b3b',0.18);if(G.lives<=0){G.over(false);return true}return false};
G.over=function(win){if(G.state!=='play')return;G.won=!!win;if(G.score>G.best){G.best=G.score;try{localStorage.setItem(storeKey,String(G.best))}catch(e){}}if(win)sfx.win();else sfx.lose();show('over')};
G.define=function(d){def=d||{};if(def.width&&def.height){G.W=def.width;G.H=def.height}stage.style.setProperty('--gw',String(G.W));stage.style.setProperty('--gh',String(G.H));storeKey='deployors-game-best-'+(def.id||'main');try{G.best=Number(localStorage.getItem(storeKey))||0}catch(e){}fit();reset();show('menu');if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);addEventListener('resize',fit);last=performance.now();requestAnimationFrame(frame)};
document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('[data-game]'):null;if(!b)return;var a=b.getAttribute('data-game');if(a==='start'||a==='restart')G.start();else if(a==='pause')G.pause();else if(a==='resume')G.resume();else if(a==='menu')G.menu();else if(a==='mute'){G.muted=!G.muted;b.setAttribute('aria-pressed',String(G.muted));shell.setAttribute('data-muted',String(G.muted))}if(b.blur)b.blur()});
document.addEventListener('visibilitychange',function(){if(document.hidden)G.pause()});
})();
