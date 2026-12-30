
(function(){
var G=window.Game;
if(!G)return;
var objects=[],lane=1,cartX=480,light=45,shield=false,inv=0,spawn=0,travel=0,swipeX=0,swiping=false,lastLevel=1;
var C={bg:'#101B32',surface:'#1C2D49',text:'#F4FAFF',muted:'#AEC2D5',gold:'#FFB629',pale:'#FFE08A'};
function poly(c,pts,fill,stroke){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function spawnRow(){
 var obstacle=Math.floor(Math.random()*3),free=[0,1,2].filter(function(n){return n!==obstacle});
 var kind=G.util.pick(['rock','crate','spikes']);
 objects.push({lane:obstacle,z:0,type:kind,phase:Math.random()*6});
 var chosen=G.util.pick(free),r=Math.random();
 objects.push({lane:chosen,z:0,type:r<.19?'oil':r<.29?'shield':'crystal',phase:Math.random()*6});
}
function place(o){
 var t=Math.max(0,Math.min(1,o.z));
 var perspective=.18+t*.82;
 return {x:480+(o.lane-1)*(45+220*t),y:160+300*t,scale:perspective};
}
function shift(dir){lane=Math.max(0,Math.min(2,lane+dir))}
function effect(o,p){
 if(o.type==='rock'||o.type==='crate'||o.type==='spikes'){
  if(inv>0)return;
  if(shield){shield=false;inv=.8;G.audio.play('power');G.fx.burst(p.x,p.y,C.pale,20,180);G.fx.text(p.x,p.y-40,'حماية',C.pale)}
  else{inv=1.3;G.fx.burst(p.x,p.y,C.muted,20,180);G.loseLife()}
 }else if(o.type==='crystal'){
  G.addScore(10);G.audio.play('coin');G.fx.burst(p.x,p.y,C.gold,14,130);G.fx.text(p.x,p.y-30,'+10',C.pale)
 }else if(o.type==='oil'){
  light=Math.min(60,light+9);G.audio.play('power');G.fx.burst(p.x,p.y,C.pale,15,130);G.fx.text(p.x,p.y-30,'+9 ضوء',C.pale)
 }else{
  shield=true;G.audio.play('power');G.fx.burst(p.x,p.y,C.text,15,130);G.fx.text(p.x,p.y-30,'درع',C.text)
 }
}
function drawCrystal(c,x,y,s,phase){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.sin(phase)*.12);
 ellipse(c,0,20,24,6,'rgba(0,0,0,.25)');
 var grad=c.createLinearGradient(-20,-30,20,20);grad.addColorStop(0,C.text);grad.addColorStop(.45,C.pale);grad.addColorStop(1,C.gold);
 poly(c,[[0,-36],[23,-12],[17,13],[0,30],[-17,13],[-23,-12]],grad,C.pale);
 poly(c,[[0,-36],[0,30],[-17,13],[-23,-12]],'rgba(255,255,255,.25)');
 c.strokeStyle='rgba(16,27,50,.6)';c.lineWidth=2;c.beginPath();c.moveTo(1,-25);c.lineTo(-5,-6);c.lineTo(3,0);c.lineTo(-2,19);c.stroke();
 c.restore()
}
function drawObject(c,o){
 var p=place(o),s=p.scale;
 if(o.type==='crystal'){drawCrystal(c,p.x,p.y,s,G.time*3+o.phase);return}
 c.save();c.translate(p.x,p.y);c.scale(s,s);
 ellipse(c,0,18,34,9,'rgba(0,0,0,.32)');
 if(o.type==='rock'){
  var g=c.createLinearGradient(-35,-35,35,18);g.addColorStop(0,'#73889B');g.addColorStop(.55,'#34485E');g.addColorStop(1,C.bg);
  poly(c,[[-34,10],[-30,-13],[-14,-34],[10,-38],[32,-18],[36,9],[17,22],[-19,21]],g,C.muted);
  poly(c,[[-30,-13],[-14,-34],[10,-38],[2,-16]],'rgba(244,250,255,.16)');
  poly(c,[[2,-16],[32,-18],[36,9],[12,4]],'rgba(16,27,50,.25)');
  c.strokeStyle='rgba(244,250,255,.45)';c.lineWidth=2;c.beginPath();c.moveTo(-10,-23);c.lineTo(-2,-8);c.lineTo(-11,2);c.stroke();
  ellipse(c,-20,4,3,2,'rgba(244,250,255,.4)')
 }else if(o.type==='crate'){
  poly(c,[[-30,-30],[18,-30],[31,-20],[31,18],[-19,18],[-30,8]],'#52677A',C.muted);
  poly(c,[[-30,-30],[18,-30],[31,-20],[-18,-20]],'#8193A2');
  c.strokeStyle=C.bg;c.lineWidth=6;c.strokeRect(-18,-20,49,38);c.beginPath();c.moveTo(-15,-17);c.lineTo(27,15);c.moveTo(27,-17);c.lineTo(-15,15);c.stroke();
  ellipse(c,-13,-15,2,2,C.pale);ellipse(c,26,13,2,2,C.pale)
 }else if(o.type==='spikes'){
  poly(c,[[-35,15],[-25,-5],[-16,4],[-8,-28],[1,3],[12,-35],[19,3],[29,-14],[36,15]],'#64798B',C.muted);
  poly(c,[[-8,-28],[-3,7],[1,3]],C.text);
  poly(c,[[12,-35],[16,9],[19,3]],C.pale);
  poly(c,[[-35,15],[36,15],[30,22],[-30,22]],C.bg);
  c.fillStyle=C.gold;c.fillRect(-24,14,48,3)
 }else if(o.type==='oil'){
  c.translate(0,Math.sin(G.time*4+o.phase)*4);
  poly(c,[[-18,-20],[18,-20],[22,-12],[22,17],[-22,17],[-22,-12]],C.gold,C.pale);
  c.fillStyle=C.bg;c.fillRect(-11,-29,22,9);c.fillRect(-6,-33,12,5);
  poly(c,[[0,-12],[-8,2],[0,10],[8,2]],C.bg);
  c.fillStyle=C.pale;c.fillRect(-16,-15,4,22)
 }else{
  c.translate(0,Math.sin(G.time*4+o.phase)*4);
  poly(c,[[0,-32],[26,-22],[24,4],[14,18],[0,27],[-14,18],[-24,4],[-26,-22]],C.text,C.pale);
  poly(c,[[0,-25],[19,-17],[17,2],[0,19],[-17,2],[-19,-17]],C.surface);
  poly(c,[[0,-18],[5,-6],[16,-4],[7,3],[9,13],[0,7],[-9,13],[-7,3],[-16,-4],[-5,-6]],C.gold)
 }
 c.restore()
}
function drawCart(c){
 c.save();c.translate(cartX,456+Math.sin(travel*.08)*2);
 if(inv>0&&Math.floor(inv*10)%2===0)c.globalAlpha=.45;
 ellipse(c,0,38,69,14,'rgba(0,0,0,.42)');
 if(shield){c.strokeStyle='rgba(255,224,138,.8)';c.lineWidth=4;c.beginPath();c.ellipse(0,-4,76,62,0,0,Math.PI*2);c.stroke()}
 var lamp=c.createRadialGradient(0,-33,2,0,-33,95);lamp.addColorStop(0,'rgba(255,224,138,.35)');lamp.addColorStop(1,'rgba(255,182,41,0)');c.fillStyle=lamp;c.fillRect(-100,-130,200,180);
 poly(c,[[-59,-19],[59,-19],[48,26],[-48,26]],'#425B70',C.muted);
 poly(c,[[-59,-19],[59,-19],[51,-4],[-51,-4]],'#7890A0');
 poly(c,[[-42,-8],[42,-8],[34,15],[-34,15]],C.surface);
 c.fillStyle=C.gold;c.fillRect(-49,18,98,6);
 [-35,35].forEach(function(x){ellipse(c,x,28,13,13,C.bg);ellipse(c,x,28,8,8,C.muted);ellipse(c,x,28,3,3,C.bg)});
 c.fillStyle=C.bg;c.fillRect(-18,-35,36,26);c.fillStyle=C.gold;c.fillRect(-13,-31,26,20);
 poly(c,[[0,-28],[-7,-16],[0,-19],[7,-16]],C.pale);
 c.fillStyle=C.text;c.fillRect(-5,-39,10,5);
 c.restore()
}
function drawBackground(c){
 var bg=c.createLinearGradient(0,0,0,540);bg.addColorStop(0,'#101B32');bg.addColorStop(.55,'#1C2D49');bg.addColorStop(1,'#101B32');c.fillStyle=bg;c.fillRect(0,0,960,540);
 var glow=c.createRadialGradient(480,150,10,480,150,360);glow.addColorStop(0,'rgba(255,224,138,.17)');glow.addColorStop(1,'rgba(255,182,41,0)');c.fillStyle=glow;c.fillRect(0,0,960,540);
 for(var i=0;i<8;i++){
  var x=((i*166-travel*.08)%1200+1200)%1200-120;
  poly(c,[[x,205],[x+38,96],[x+90,194],[x+126,115],[x+170,220]],'rgba(174,194,213,.07)');
  poly(c,[[x+22,180],[x+38,96],[x+55,145]],'rgba(255,224,138,.08)')
 }
 for(var j=0;j<6;j++){
  var x2=((j*230-travel*.22)%1400+1400)%1400-180;
  poly(c,[[x2,0],[x2+30,0],[x2+75,115],[x2+39,82]],'rgba(16,27,50,.7)');
  poly(c,[[x2+170,540],[x2+210,350],[x2+260,540]],'rgba(174,194,213,.08)')
 }
 poly(c,[[382,162],[578,162],[930,540],[30,540]],'#14243A');
 poly(c,[[425,162],[535,162],[750,540],[210,540]],'rgba(174,194,213,.045)');
 c.lineWidth=5;c.strokeStyle='rgba(174,194,213,.45)';
 [-1,0,1,2].forEach(function(i){c.beginPath();c.moveTo(480+(i-0.5)*46,162);c.lineTo(480+(i-.5)*220,540);c.stroke()});
 for(var k=0;k<12;k++){
  var z=((k/12+travel*.0009)%1),y=162+378*z,w=95+700*z;
  c.strokeStyle='rgba(174,194,213,'+(.08+z*.22)+')';c.lineWidth=1+z*6;c.beginPath();c.moveTo(480-w/2,y);c.lineTo(480+w/2,y);c.stroke()
 }
 for(var n=0;n<5;n++){
  var yy=((n*130+travel*.35)%650)-50;
  poly(c,[[30,yy],[55,yy-35],[70,yy+8],[50,yy+26]],'rgba(255,224,138,.13)');
  poly(c,[[900,yy+35],[920,yy],[945,yy+44],[920,yy+63]],'rgba(244,250,255,.1)')
 }
}
function drawHud(c){
 c.save();c.direction='rtl';c.textAlign='right';c.font='bold 17px system-ui, sans-serif';c.fillStyle=C.text;c.fillText('ضوء المصباح',920,35);
 c.fillStyle='rgba(16,27,50,.8)';c.fillRect(690,46,230,14);
 c.fillStyle=C.gold;c.fillRect(693,49,224*Math.max(0,light)/60,8);
 c.strokeStyle='rgba(244,250,255,.25)';c.strokeRect(690,46,230,14);
 c.textAlign='left';c.font='bold 15px system-ui, sans-serif';c.fillStyle=shield?C.pale:C.muted;c.fillText(shield?'الدرع جاهز':'اجمع الزيت والدرع',40,38);c.restore()
}
G.define({
 id:'mine-flame',lives:3,width:960,height:540,
 init:function(){objects=[];lane=1;cartX=480;light=45;shield=false;inv=0;spawn=.8;travel=0;swipeX=0;swiping=false;lastLevel=1;objects.push({lane:0,z:.35,type:'crystal',phase:0},{lane:2,z:.55,type:'rock',phase:1})},
 update:function(dt){
  var input=G.input,p=input.pointer;
  if(input.pressed('left'))shift(-1);
  if(input.pressed('right'))shift(1);
  if(p.pressed){swipeX=p.x;swiping=true}
  if(swiping&&p.down&&Math.abs(p.x-swipeX)>55){shift(p.x>swipeX?1:-1);swipeX=p.x}
  if(!p.down)swiping=false;
  cartX+=(480+(lane-1)*220-cartX)*Math.min(1,dt*14);
  inv=Math.max(0,inv-dt);light-=dt;
  if(light<=0){light=0;G.over(false);return}
  var level=1+Math.floor(G.time/25);
  if(level>lastLevel){lastLevel=level;G.nextLevel()}
  var speed=Math.min(.48,.19+G.time*.002);
  travel+=dt*(100+speed*400);
  spawn-=dt;
  if(spawn<=0){spawnRow();spawn=Math.max(1.15,2.3-G.time*.008)}
  for(var i=objects.length-1;i>=0;i--){
   var o=objects[i];o.z+=speed*dt;
   if(o.z>=.97){
    if(o.lane===lane)effect(o,place(o));
    objects.splice(i,1);
    if(G.state!=='play')return
   }
  }
 },
 draw:function(c){
  drawBackground(c);
  var ordered=objects.slice().sort(function(a,b){return a.z-b.z});
  ordered.forEach(function(o){drawObject(c,o)});
  drawCart(c);drawHud(c)
 }
});
})();
