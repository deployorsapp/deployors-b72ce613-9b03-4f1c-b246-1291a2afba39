
(function(){
'use strict';
var canvas=document.getElementById('game');
if(!canvas||!canvas.getContext)return;
var c=canvas.getContext('2d');
if(!c)return;
var W=960,H=540;
var ui={
score:document.getElementById('score'),level:document.getElementById('level'),lives:document.getElementById('lives'),
menu:document.getElementById('menuScreen'),pause:document.getElementById('pauseScreen'),over:document.getElementById('overScreen'),
final:document.getElementById('finalScore')
};
var game={state:'menu',score:0,level:1,lives:3,time:0,light:45,lane:1,x:480,shield:false,inv:0,spawn:1,fireWait:0,flash:0,travel:0,objects:[],shots:[],particles:[],firing:false};
var colors={bg:'#101b32',surface:'#1c2d49',text:'#f4faff',muted:'#aec2d5',gold:'#ffb629',pale:'#ffe08a',enemy:'#c97d78'};
function polygon(points,fill,stroke){c.beginPath();c.moveTo(points[0][0],points[0][1]);for(var i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function ellipse(x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function position(o){var t=Math.max(0,Math.min(1,o.z));return{x:480+(o.lane-1)*(45+220*t),y:160+300*t,s:.18+t*.82}}
function hud(){ui.score.textContent=game.score;ui.level.textContent=game.level;ui.lives.textContent=game.lives}
function show(state){game.state=state;ui.menu.hidden=state!=='menu';ui.pause.hidden=state!=='pause';ui.over.hidden=state!=='over';hud()}
function reset(){game.score=0;game.level=1;game.lives=3;game.time=0;game.light=45;game.lane=1;game.x=480;game.shield=false;game.inv=0;game.spawn=1;game.fireWait=0;game.flash=0;game.travel=0;game.objects=[];game.shots=[];game.particles=[];game.firing=false;game.objects.push({lane:1,z:.2,type:'monster',hp:2,maxHp:2,phase:1,hit:0},{lane:0,z:.35,type:'crystal',phase:0},{lane:2,z:.55,type:'rock',phase:2});hud()}
function start(){reset();show('play')}
function pause(){if(game.state==='play'){game.firing=false;show('pause')}else if(game.state==='pause'){show('play')}}
function end(){game.firing=false;ui.final.textContent=game.score;show('over')}
function move(d){if(game.state==='play')game.lane=Math.max(0,Math.min(2,game.lane+d))}
function burst(x,y,color,count){for(var i=0;i<count;i++){var a=Math.random()*Math.PI*2,s=40+Math.random()*130;game.particles.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.35+Math.random()*.3,max:.65,color:color})}}
function spawnRow(){
var lane=Math.floor(Math.random()*3),free=[0,1,2].filter(function(n){return n!==lane});
var type=Math.random()<Math.min(.72,.45+game.time*.003)?'monster':pick(['rock','crate','spikes']);
var hp=2+Math.min(2,Math.floor(game.time/55));
game.objects.push({lane:lane,z:0,type:type,hp:hp,maxHp:hp,phase:Math.random()*6,hit:0});
var r=Math.random();
game.objects.push({lane:pick(free),z:0,type:r<.19?'oil':r<.29?'shield':'crystal',phase:Math.random()*6});
}
function collision(o){
var p=position(o);
if(o.type==='monster'||o.type==='rock'||o.type==='crate'||o.type==='spikes'){
if(game.inv>0)return;
if(game.shield){game.shield=false;game.inv=.8;burst(p.x,p.y,colors.pale,18)}
else{game.lives--;game.inv=1.3;burst(p.x,p.y,colors.enemy,20);if(game.lives<=0)end()}
}else if(o.type==='crystal'){game.score+=10;burst(p.x,p.y,colors.gold,12)}
else if(o.type==='oil'){game.light=Math.min(60,game.light+9);burst(p.x,p.y,colors.pale,12)}
else if(o.type==='shield'){game.shield=true;burst(p.x,p.y,colors.text,12)}
}
function update(dt){
game.time+=dt;game.level=1+Math.floor(game.time/25);game.light-=dt;
game.inv=Math.max(0,game.inv-dt);game.fireWait=Math.max(0,game.fireWait-dt);game.flash=Math.max(0,game.flash-dt);
game.x+=(480+(game.lane-1)*220-game.x)*Math.min(1,dt*14);
if(game.light<=0){game.light=0;end();return}
if(game.firing&&game.fireWait<=0){game.shots.push({lane:game.lane,z:.92});game.fireWait=.23;game.flash=.08;burst(game.x,390,colors.pale,4)}
var speed=Math.min(.48,.19+game.time*.002);
game.travel+=dt*(100+speed*400);game.spawn-=dt;
if(game.spawn<=0){spawnRow();game.spawn=Math.max(1.15,2.3-game.time*.008)}
for(var i=0;i<game.objects.length;i++){game.objects[i].z+=speed*dt;if(game.objects[i].hit>0)game.objects[i].hit-=dt}
for(var j=game.shots.length-1;j>=0;j--){
var shot=game.shots[j],old=shot.z;shot.z-=dt*1.15;var target=null;
for(var k=0;k<game.objects.length;k++){
var candidate=game.objects[k];
if(candidate.type==='monster'&&candidate.lane===shot.lane&&candidate.z<=old+.04&&candidate.z>=shot.z-.04&&(!target||candidate.z>target.z))target=candidate;
}
if(target){
var hit=position(target);target.hp--;target.hit=.12;burst(hit.x,hit.y-15*hit.s,colors.pale,8);
if(target.hp<=0){game.score+=25;burst(hit.x,hit.y,colors.enemy,20);game.objects.splice(game.objects.indexOf(target),1)}
game.shots.splice(j,1);
}else if(shot.z<0)game.shots.splice(j,1);
}
for(var n=game.objects.length-1;n>=0;n--){var item=game.objects[n];if(item.z>=.97){if(item.lane===game.lane)collision(item);game.objects.splice(n,1);if(game.state!=='play')break}}
for(var q=game.particles.length-1;q>=0;q--){var p=game.particles[q];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt;if(p.t<=0)game.particles.splice(q,1)}
hud();
}
function background(){
var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101b32');g.addColorStop(.55,'#1c2d49');g.addColorStop(1,'#101b32');c.fillStyle=g;c.fillRect(0,0,W,H);
var glow=c.createRadialGradient(480,150,10,480,150,360);glow.addColorStop(0,'rgba(255,224,138,.17)');glow.addColorStop(1,'rgba(255,182,41,0)');c.fillStyle=glow;c.fillRect(0,0,W,H);
for(var i=0;i<8;i++){var x=((i*166-game.travel*.08)%1200+1200)%1200-120;polygon([[x,205],[x+38,96],[x+90,194],[x+126,115],[x+170,220]],'rgba(174,194,213,.07)');polygon([[x+22,180],[x+38,96],[x+55,145]],'rgba(255,224,138,.08)')}
polygon([[382,162],[578,162],[930,540],[30,540]],'#14243a');
polygon([[425,162],[535,162],[750,540],[210,540]],'rgba(174,194,213,.045)');
c.lineWidth=5;c.strokeStyle='rgba(174,194,213,.45)';
for(var l=-1;l<=2;l++){c.beginPath();c.moveTo(480+(l-.5)*46,162);c.lineTo(480+(l-.5)*220,540);c.stroke()}
for(var k=0;k<12;k++){var z=(k/12+game.travel*.0009)%1,y=162+378*z,w=95+700*z;c.strokeStyle='rgba(174,194,213,'+(.08+z*.22)+')';c.lineWidth=1+z*6;c.beginPath();c.moveTo(480-w/2,y);c.lineTo(480+w/2,y);c.stroke()}
}
function monster(o){
var p=position(o);c.save();c.translate(p.x,p.y+Math.sin(game.time*6+o.phase)*3*p.s);c.scale(p.s,p.s);
ellipse(0,23,38,9,'rgba(0,0,0,.35)');
var g=c.createLinearGradient(-32,-40,30,24);g.addColorStop(0,o.hit>0?'#fff4d2':'#cc8580');g.addColorStop(.55,'#824f5c');g.addColorStop(1,'#382e49');
polygon([[-29,15],[-35,-5],[-26,-28],[-14,-36],[14,-36],[27,-28],[35,-5],[29,15],[15,23],[-15,23]],g,'#d69a8f');
polygon([[-26,-25],[-32,-48],[-12,-34]],'#ddd0bc');polygon([[26,-25],[32,-48],[12,-34]],'#ddd0bc');
polygon([[-30,4],[-45,12],[-31,19]],'#523b4c');polygon([[30,4],[45,12],[31,19]],'#523b4c');
ellipse(-12,-11,8,7,colors.pale);ellipse(12,-11,8,7,colors.pale);ellipse(-11,-10,3,5,colors.bg);ellipse(11,-10,3,5,colors.bg);
polygon([[-14,5],[0,10],[14,5],[10,16],[-10,16]],colors.bg);polygon([[-9,6],[-4,13],[0,8],[5,13],[9,6]],colors.text);
c.fillStyle='rgba(16,27,50,.9)';c.fillRect(-35,-59,70,8);c.fillStyle='#ed8177';c.fillRect(-33,-57,66*Math.max(0,o.hp)/o.maxHp,4);c.restore();
}
function object(o){
if(o.type==='monster'){monster(o);return}
var p=position(o);c.save();c.translate(p.x,p.y);c.scale(p.s,p.s);ellipse(0,20,30,8,'rgba(0,0,0,.3)');
if(o.type==='crystal'){
c.rotate(Math.sin(game.time*3+o.phase)*.12);polygon([[0,-36],[23,-12],[17,13],[0,30],[-17,13],[-23,-12]],colors.gold,colors.pale);polygon([[0,-36],[0,30],[-17,13],[-23,-12]],'rgba(255,255,255,.3)');
}else if(o.type==='rock'){
polygon([[-34,10],[-30,-13],[-14,-34],[10,-38],[32,-18],[36,9],[17,22],[-19,21]],'#526b7e',colors.muted);polygon([[-30,-13],[-14,-34],[10,-38],[2,-16]],'rgba(244,250,255,.2)');
}else if(o.type==='crate'){
polygon([[-30,-30],[18,-30],[31,-20],[31,18],[-19,18],[-30,8]],'#52677a',colors.muted);polygon([[-30,-30],[18,-30],[31,-20],[-18,-20]],'#8193a2');c.strokeStyle=colors.bg;c.lineWidth=5;c.strokeRect(-18,-20,49,38);c.beginPath();c.moveTo(-15,-17);c.lineTo(27,15);c.moveTo(27,-17);c.lineTo(-15,15);c.stroke();
}else if(o.type==='spikes'){
polygon([[-35,15],[-25,-5],[-16,4],[-8,-28],[1,3],[12,-35],[19,3],[29,-14],[36,15]],'#64798b',colors.muted);polygon([[-35,15],[36,15],[30,22],[-30,22]],colors.bg);
}else if(o.type==='oil'){
c.translate(0,Math.sin(game.time*4+o.phase)*4);polygon([[-18,-20],[18,-20],[22,-12],[22,17],[-22,17],[-22,-12]],colors.gold,colors.pale);c.fillStyle=colors.bg;c.fillRect(-11,-29,22,9);polygon([[0,-12],[-8,2],[0,10],[8,2]],colors.bg);
}else if(o.type==='shield'){
c.translate(0,Math.sin(game.time*4+o.phase)*4);polygon([[0,-32],[26,-22],[24,4],[14,18],[0,27],[-14,18],[-24,4],[-26,-22]],colors.text,colors.pale);polygon([[0,-25],[19,-17],[17,2],[0,19],[-17,2],[-19,-17]],colors.surface);polygon([[0,-17],[5,-5],[16,-4],[7,3],[9,13],[0,7],[-9,13],[-7,3],[-16,-4],[-5,-5]],colors.gold);
}
c.restore();
}
function shot(s){var p=position(s),r=Math.max(3,7*p.s);c.save();c.translate(p.x,p.y-14*p.s);var g=c.createRadialGradient(0,0,1,0,0,r*3);g.addColorStop(0,colors.text);g.addColorStop(.3,colors.gold);g.addColorStop(1,'rgba(255,182,41,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r*3,0,Math.PI*2);c.fill();ellipse(0,0,r*.65,r*1.3,colors.pale);c.restore()}
function character(){
c.save();c.translate(game.x,454);
if(game.inv>0&&Math.floor(game.inv*10)%2===0)c.globalAlpha=.45;
ellipse(0,49,65,13,'rgba(0,0,0,.4)');
if(game.shield){c.strokeStyle='rgba(255,224,138,.8)';c.lineWidth=4;c.beginPath();c.ellipse(0,0,76,66,0,0,Math.PI*2);c.stroke()}
var stride=Math.sin(game.travel*.055)*9;
function leg(x,y,offset){c.save();c.translate(x,y);c.rotate(offset*.018);polygon([[-8,0],[8,0],[9,23],[13,30],[-9,30],[-10,23]],'#415a68','#aec2d5');c.fillStyle='#101b32';c.fillRect(-10,25,23,6);c.restore()}
leg(-33,8,stride);leg(33,8,-stride);leg(-19,17,-stride);leg(19,17,stride);
polygon([[-38,4],[-31,-24],[-18,-34],[18,-34],[31,-24],[38,4],[25,21],[-25,21]],'#607b79','#aec2d5');
polygon([[-24,-25],[-16,-36],[16,-36],[24,-25],[20,3],[-20,3]],'#354e59');
c.fillStyle=colors.gold;c.fillRect(-16,-19,32,5);
polygon([[-19,-33],[-16,-53],[-8,-61],[8,-61],[16,-53],[19,-33],[10,-26],[-10,-26]],'#718c83',colors.muted);
c.fillStyle='#101b32';c.fillRect(-13,-47,26,9);c.fillStyle=colors.pale;c.fillRect(-9,-45,6,3);c.fillRect(3,-45,6,3);
polygon([[-12,-59],[-9,-67],[9,-67],[12,-59]],colors.gold);
c.fillStyle='#101b32';c.fillRect(-5,-82,10,37);c.fillStyle='#718892';c.fillRect(-4,-80,8,29);
c.fillStyle='#263c4b';c.fillRect(-11,-54,22,14);c.fillStyle=colors.gold;c.fillRect(-8,-51,16,3);
if(game.flash>0)polygon([[0,-100],[5,-87],[15,-83],[5,-80],[0,-72],[-5,-80],[-15,-83],[-5,-87]],colors.pale);
c.restore();
}
function gameHud(){
c.save();c.direction='rtl';c.textAlign='right';c.font='bold 17px system-ui,sans-serif';c.fillStyle=colors.text;c.fillText('ضوء المصباح',920,35);c.fillStyle='rgba(16,27,50,.8)';c.fillRect(690,46,230,14);c.fillStyle=colors.gold;c.fillRect(693,49,224*Math.max(0,game.light)/60,8);c.strokeStyle='rgba(244,250,255,.25)';c.strokeRect(690,46,230,14);c.textAlign='left';c.font='bold 15px system-ui,sans-serif';c.fillStyle=game.shield?colors.pale:colors.muted;c.fillText(game.shield?'الدرع جاهز':'اجمع الزيت والدرع',40,38);c.restore();
}
function draw(){
c.clearRect(0,0,W,H);background();
var all=game.objects.map(function(o){return{kind:'object',z:o.z,data:o}}).concat(game.shots.map(function(s){return{kind:'shot',z:s.z,data:s}}));
all.sort(function(a,b){return a.z-b.z});all.forEach(function(o){if(o.kind==='shot')shot(o.data);else object(o.data)});
character();
game.particles.forEach(function(p){c.globalAlpha=Math.max(0,p.t/p.max);ellipse(p.x,p.y,3,3,p.color)});c.globalAlpha=1;gameHud();
}
function bindClick(id,fn){var el=document.getElementById(id);if(el)el.addEventListener('click',fn)}
bindClick('startButton',start);bindClick('restartPause',start);bindClick('restartOver',start);bindClick('pauseButton',pause);bindClick('resumeButton',pause);
bindClick('leftButton',function(){move(-1)});bindClick('rightButton',function(){move(1)});
var fire=document.getElementById('fireButton');
if(fire){
function down(e){e.preventDefault();if(game.state==='play'){game.firing=true;fire.classList.add('active');try{fire.setPointerCapture(e.pointerId)}catch(err){}}}
function up(){game.firing=false;fire.classList.remove('active')}
fire.addEventListener('pointerdown',down);fire.addEventListener('pointerup',up);fire.addEventListener('pointercancel',up);fire.addEventListener('lostpointercapture',up);
}
window.addEventListener('keydown',function(e){
if(e.target&&/BUTTON|INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
if(['ArrowLeft','ArrowRight','Space'].indexOf(e.code)>=0)e.preventDefault();
if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){pause();return}
if(game.state!=='play')return;
if(e.code==='ArrowLeft'&&!e.repeat)move(-1);
if(e.code==='ArrowRight'&&!e.repeat)move(1);
if(e.code==='Space')game.firing=true;
});
window.addEventListener('keyup',function(e){if(e.code==='Space')game.firing=false});
window.addEventListener('blur',function(){game.firing=false;if(game.state==='play')pause()});
document.addEventListener('visibilitychange',function(){if(document.hidden&&game.state==='play')pause()});
var swipe=null;
canvas.addEventListener('pointerdown',function(e){swipe=e.clientX;try{canvas.setPointerCapture(e.pointerId)}catch(err){}});
canvas.addEventListener('pointermove',function(e){if(swipe===null||game.state!=='play')return;var delta=e.clientX-swipe;if(Math.abs(delta)>35){move(delta>0?1:-1);swipe=e.clientX}});
canvas.addEventListener('pointerup',function(){swipe=null});canvas.addEventListener('pointercancel',function(){swipe=null});
var previous=0;
function frame(t){if(!previous)previous=t;var dt=Math.min((t-previous)/1000,.05);previous=t;if(game.state==='play')update(dt);draw();requestAnimationFrame(frame)}
reset();show('menu');requestAnimationFrame(frame);
})();
