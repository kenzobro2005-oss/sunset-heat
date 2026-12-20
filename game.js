'use strict';
const $ = id => document.getElementById(id);
const world = $('world'), ctx = world.getContext('2d',{alpha:false});
const backdrop = document.createElement('canvas');
let c = ctx, W, H, X, Y, seed;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const round = Math.round;
function rect(x,y,w,h,color) {
  c.fillStyle = color;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function poly(color,...points) {
  c.fillStyle = color;
  c.beginPath();
  for(let i=0; i<points.length; i+=2) c.lineTo(round(points[i]),round(points[i+1]));
  c.closePath(); c.fill();
}
function grad(y,h,...colors) {
  const g = c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function glow(x,y,r,color) {
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  rect(x-r,y-r,2*r,2*r,g);
}
// Each hex pair encodes a row of a 5 by 7 arcade letter.
const glyphs = {
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e',
 '2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e',
 '6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
 '$':'040f140e051e04','+':'0004041f040400',' ':'00000000000000'
};
function letters(s,x,y,u,v,color,slant=0,pad=0,weight=0) {
  for(let k=0;k<s.length;k++)for(let j=0;j<7;j++){
    const b=parseInt(glyphs[s[k]].substr(j*2,2),16);
    for(let i=0;i<5;i++) if(b & (16>>i)) {
      for(let r=0;r<v;r++){
        const shift=round((v*7-j*v-r)*slant);
        rect(x+(k*6+i)*u+shift-pad,y+j*v+r-pad,u+2*pad+weight,1+pad*2,color);
      }
    }
  }
}
function title(target,s,logo=false) {
  const old=c;
  target.width=logo?242:(s.length*6-1)*5+24; target.height=logo?104:57;
  c=target.getContext('2d');
  function row(t,x,y,u,v,palette){
    const draw=(color,offset,pad=0)=>letters(t,x,y+offset,u,v,color,.24,pad,Math.floor(u*.52));
    draw('#231034',7,3);draw('#62205b',5,2);draw('#210e39',2,2);
    draw('#200e38',0,2);draw(grad(y,v*7,...palette),0);
  }
  if(logo){
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const y=58+i*8,x=120+side*91-i*2;
      poly('#270e38',x,y-2,x+side*(27-i*4),y-2,x+side*(22-i*4),y+6,x,y+6);
      rect(x+(side<0?-24+4*i:0),y,24-4*i,4,['#ffbc66','#ff7759','#f92c74'][i]);
    }
    row('SUNSET',28,2,5,6,['#fffdee','#fff8e7','#ffe779','#ffb34a']);
    row('HEAT',32,44,7,7,['#ffb55b','#ff6557','#ff306c','#fa137d']);
    for(const [x,y] of [[40,6],[205,30],[164,72],[74,44]]){
      rect(x-5,y,11,1,'white');rect(x,y-6,1,13,'white');rect(x-1,y-1,3,3,'white');
    }
  } else row(s,5,3,5,6,['#fffdda','#ffdc54','#ff5f65']);
  target.setAttribute('aria-label',s);c=old;
}
title($('logo'),'SUNSET HEAT',true);
function button(label) {
  const old=c, el=$('buttonText');el.width=(label.length*6-1)*3+1;el.height=21;
  c=el.getContext('2d');letters(label,0,0,3,3,'#271338',0,0,1);c=old;
  $('go').setAttribute('aria-label',label.toLowerCase());
}
function palm(x,base,h,side) {
  const ink='#170f32',shine='#4a1a48';
  const bend=h*.13*side;
  function trunk(t){return x+bend*t*t}
  for(let j=0;j<h;j++){
    const w=h*.033*(1-.6*j/h);
    rect(trunk(j/h)-w,base-j,w*2+1,1,ink);
    if(j%7<4&&w>1)rect(trunk(j/h)+side*w*.55,base-j,1,1,shine);
  }
  const ox=x+bend,oy=base-h;
  for(const s of [-1,1])for(let n=0;n<5;n++) {
    const length=[.47,.44,.32,.15,.26][n]*h*(s===side?1:.93);
    const rise=[.05,.18,.28,.34,-.02][n]*h;
    const drop=[.19,.12,.04,.03,.30][n]*h;
    const path=t=>[ox+s*t*length,oy-rise*Math.sin(t*1.83)+drop*t*t];
    for(let i=0;i<length;i++){
      const t=i/length,[a,b]=path(t);
      const l=(1-t*.86)*h*.079*(1+Math.sin(i*2.7)*.42);
      rect(a,b,2,Math.max(2,l*.56),ink);
      if(i%3===0)poly(ink,a,b,a+s*3,b,a+s*l*.63,b+l*1.6);
    }
  }
}
function landscape(){
  seed=3993;
  backdrop.width=W;backdrop.height=H;c=backdrop.getContext('2d');
  rect(0,0,W,Y+1,grad(0,Y,'#100d32','#412060','#a23678','#f96473','#ffb362'));
  for(let i=0;i<W*.27;i++){
    const x=rnd()*W,y=rnd()*Y*.77;
    rect(x,y,1,1,'#ffead4aa');
    if(i%12===0){rect(x-1,y,3,1,'#ffecc277');rect(x,y-2,1,5,'#ffecc277')}
  }
  const r=round(Math.min(H*.158,W*.231)),sy=Y-r*.61;
  glow(X,sy,r*2.35,'#ffaf51cc');
  for(let i=0;i<36;i++){
    const x=rnd()*W,y=Y*(.52+.41*rnd()),size=10+rnd()*W*.15;
    for(let j=0;j<9;j++)rect(x+rnd()*size*.8,y+rnd()*7,size*(.12+rnd()*.38),1+rnd()*2,'#ffb58145');
  }
  const sun=grad(sy-r,1.58*r,'#fffab2','#ffdb63','#ff664e');
  for(let j=-r;j<=r*.61;j++){
    let w=Math.sqrt(r*r-j*j);
    if(j>-r*.26 && (j+r)%8<1+Math.floor((j/r+.26)*3.5))continue;
    rect(X-w,sy+j,w*2,1,sun);
  }
  for(let i=0;i<5;i++){
    const x=X+r*(.72+i*.19),y=sy-r*(.72+.11*Math.sin(i*5));
    rect(x-2,y,2,1,'#411737');rect(x,y+1,1,1,'#411737');rect(x+1,y-1,2,1,'#411737');
  }
  // Three silhouettes of the waterfront and its window lights.
  for(let k=0;k<3;k++){
    for(let x=-4;x<W;){
      const w=round(4+rnd()*(9+k*6)),d=Math.abs(x-X)/r;
      const h=round((.12+rnd()*.64)*r*Math.min(1.32,d*.86)*[1,1.23,.73][k]+2);
      const y=Y-h, color=['#bd4366','#6b285b','#321949'][k];
      rect(x,y,w,h,color);rect(x,y,w,1,'#ff997766');
      if(rnd()<.48){rect(x+2,y-3,w*.49,3,color);rect(x+3,y-8,1,6,color);rect(x+3,y-8,1,1,'#ffbac0')}
      if(k)for(let i=2;i<w-1;i+=3)for(let j=y+4;j<Y-1;j+=4)if(rnd()<.47)rect(x+i,j,2,1,rnd()<.6?'#ff986d':'#fc4b98');
      if(k===2&&w>11)rect(x+1,y+1,1,h-1,'#ed438688');
      x+=w+round(rnd()*4);
    }
  }
  rect(0,Y,W,H-Y,grad(Y,H*.22,'#ff7090','#873e87','#362356','#150f33'));
  for(let i=0;i<2*W;i++) {
    const x=rnd()*W, y=Y+rnd()*H*.16;
    rect(x,y,1+rnd()*21,1,rnd()<.5?'#ffa17877':'#401c5766');
  }
  for(const s of [-1,1]){
    palm(X+s*W*.463,Y+H*.075,Math.min(H*.352,W*.52),-s);
    palm(X+s*W*.359,Y+H*.033,Math.min(H*.21,W*.34),-s);
    palm(X+s*W*.293,Y+H*.011,Math.min(H*.119,W*.2),-s);
  }
  c=ctx;
}
function resize(){
  H=round(Math.max(300,Math.min(490,innerHeight/1.85)));
  W=round(H*innerWidth/innerHeight);X=round(W/2);Y=round(H*.49);
  world.width=W;world.height=H;c=ctx;c.imageSmoothingEnabled=false;
  landscape();
}
addEventListener('resize',resize);resize();
// Cars use a 116 x 47 grid. Mirror the body panels, then add details.
function car(body,light,dark,police=false,hero=false){
  const old=c,el=document.createElement('canvas');
  el.width=124;el.height=53;c=el.getContext('2d');
  c.translate(62,0);
  const ink='#100c25', glass='#30183e';
  for(const s of [1,-1]){
    c.save();c.scale(s,1);
    rect(33,32,20,19,ink);
    rect(35,47,16,1,'#321643');
    poly(ink,-1,3,29,3,34,5,45,19,54,20,57,26,56,41,52,46,-1,46);
    poly(body,-1,4,28,4,33,6,43,19,52,21,54,24,54,39,49,43,-1,43);
    poly(light,-1,4,29,4,32,6,32,7,26,6,-1,6);
    poly(ink,-1,6,27,6,31,8,39,18,-1,18);
    poly(grad(7,11,'#984067','#281e45','#13172e'),-1,7,26,7,30,9,36,17,-1,17);
    poly('#f3668459',13,7,23,7,15,16,5,16);
    for(let j=0;j<4;j++)rect(-1,9+j*2,31+j*2,1,ink);
    poly(light,32,7,35,9,44,19,49,20,40,20);
    rect(42,16,5,2,ink);rect(45,13,11,4,ink);rect(46,13,9,3,body);rect(46,13,9,1,light);
    poly(dark,35,19,46,17,53,20,56,26,55,37,48,35);
    rect(-1,19,43,2,dark);rect(43,19,7,1,light);
    if(hero){
      rect(33,16,4,6,ink);rect(-1,14,49,3,ink);rect(-1,14,50,1,body);rect(47,13,3,5,ink);
    }
    rect(-1,21,54,2,light);rect(-1,23,55,2,body);
    rect(-1,25,55,10,ink);rect(-1,35,55,4,body);rect(-1,39,53,2,dark);
    rect(15,26,37,8,'#591539');
    if(hero){
      for(let i=0;i<3;i++){
        const a=17+12*i;
        rect(a,27,10,6,'#ff1255');rect(a+1,28,8,2,'#ffedbd');rect(a+1,31,8,1,'#ff8671');
      }
    }else{rect(21,27,30,5,'#ff2553');rect(24,28,26,2,'#ffc88a')}
    rect(15,36,38,1,light);
    poly(ink,-1,38,21,38,26,41,54,41,49,46,-1,46);
    rect(29,42,15,4,'#9084ac');rect(30,43,13,3,ink);rect(27,40,19,1,glass);
    for(let j=0;j<4;j++)rect(6+j*4,41,2,4,'#34274b');
    rect(46,37,6,1,'#ff5797');
    c.restore();
  }
  rect(-14,27,28,10,'#201327');rect(-12,28,24,8,hero?'#ffca66':'#ecddc4');
  if(hero){
    rect(-16,27,32,10,ink);rect(-15,28,30,8,'#ffcb65');
    letters('KENZO',-14,28,1,1,'#201327');
  }else rect(-8,30,16,3,'#574975');
  if(police){
    rect(-19,0,38,5,ink);rect(-17,0,15,4,'#ff1640');rect(2,0,15,4,'#328bff');
    rect(-18,13,36,9,ink);letters('POLICE',-17,14,1,1,'white');
  }
  c=old;return el;
}
const playerCar=car('#1fe2d7','#c6fff1','#0b779a',false,true);
const patrol=car('#e3e2ed','#fff','#554e7c',true);
const traffic=[car('#f48e29','#ffe989','#ad314a'),car('#9e53df','#ffa4fc','#572499'),car('#fa4055','#ffbc7f','#951841')];
function vehicle(sprite,x,y,w){
  const h=round(w*53/124);
  rect(x-w*.48,y-4,w*.96,6,'#0f0b21cc');
  if(sprite===playerCar){
    glow(x,y,w*.58,'#00fce966');
    rect(x-w*.29,y-3,w*.58,2,'#40fff3aa');
  }
  c.drawImage(sprite,round(x-w/2),round(y-h),round(w),h);
  for(const side of [-1,1]){
    glow(x+side*w*.29,y-h*.44,w*.17,'#ff144872');
    if(sprite===patrol){
      const col=Math.sin(now*.009)*side>0?(side===1?'#299dff':'#ff163d'):'#ffffff44';
      glow(x+w*.09*side,y-h,w*.4,col);rect(x+w*.09*side-w*.04,y-h,w*.08,2,col);
    }
  }
}
function cash(x,y,w){
  c.save();c.translate(round(x),round(y-w*.19));c.scale(w/30,w/30);
  glow(0,0,26,'#57ff9799');
  rect(-15,-10,30,20,'#0b322f');rect(-13,-8,26,16,'#9dff85');rect(-13,5,26,3,'#29a66d');
  rect(-11,-6,22,10,'#0d9361');rect(-9,-4,18,6,'#54e887');
  rect(-5,-9,10,16,'#fff9ae');rect(-5,5,10,3,'#ffac3c');
  letters('$',-2,-5,1,1,'#196945');
  c.restore();
}
let mode='menu',now=0,offset=0,elapsed=0,bank=0,lives=3,lane=0,pos=0,
    entities=[],effects=[],immune=0,nextRow=0,best=0,shake=0,muted=true,audio;
try{best=Number(localStorage.getItem('sunset-heat-best'))||0}catch{}
const amount=n=>'$'+n.toLocaleString('en-US');
function spacing(){return Math.min(W*.277,H*.355)}
function road(){
  const depth=H-Y, width=mode==='menu'||mode==='help'?Math.min(W*.8,H*1.05):spacing()*2.21,start=Math.min(10,spacing()*.12);
  const half=t=>start+t*(width-start);
  const sy=t=>Y+t*depth;
  function band(a,b,color,top=0,bot=1){
    poly(color,X+half(top)*a,sy(top),X+half(top)*b,sy(top),
         X+half(bot)*b,sy(bot),X+half(bot)*a,sy(bot));
  }
  band(-1.25,1.25,grad(Y,depth,'#6e2959','#311d49','#190f32'));
  band(-1,1,grad(Y,depth,'#9c476d','#432452','#291941','#140f2d'));
  band(-.2,.2,grad(Y,depth,'#ff995959','#ff608316','#fe497a00'));
  for(const side of [-1,1]){
    band(side*.96,side*.98,'#ff948d');band(side*.99,side*1.04,'#f44877');
    band(side*1.1,side*1.23,'#1e1538');band(side*1.12,side*1.14,'#97619e');
    band(side*1.2,side*1.23,'#ff7594');
    // Passing dashes, shoulder markings and glowing roadside reflectors.
    for(let i=0;i<13;i++){
      const t=(i+offset%1)/13, a=t*t*t, b=(t+.038)**3;
      band(.327*side,.344*side,'#ffd5aa',a,b);
      band(.99*side,1.04*side,'#ffdca4',a,b);
      if(i%2===0){
        const x=X+side*half(a)*1.18,y=sy(a),h=1+H*.09*a;
        rect(x-h*.09,y-h,h*.18+1,h,'#1a1338');
        rect(x-h*.1,y-h,h*.2+1,h*.26+1,'#ff9977');
        glow(x,y-h,h*.68,'#ff216f80');
      }
    }
    for(let i=0;i<4;i++){
      const t=((i+offset/4%1)/4)**3;
      const x=X+side*half(t)*1.35,y=sy(t),h=H*(.034+t*.63);
      if(x< -h||x>W+h)continue;
      rect(x-1,y-h,Math.max(1,h*.024),h,'#160e31');
      poly('#160e31',x,y-h,x-side*h*.22,y-h*1.07,x-side*h*.36,y-h*1.07,x-side*h*.36,y-h*1.04,x-side*h*.22,y-h*1.04,x,y-h*.97);
      rect(x-side*.29*h-h*.07,y-h*1.04,h*.14+1,2,'#ffefac');
      glow(x-side*.29*h,y-h*1.04,h*.22,'#ff784e88');
    }
  }
}
function draw(){
  c.save();
  if(shake>0)c.translate(round(Math.sin(now*.1)*3*shake),0);
  c.drawImage(backdrop,0,0);road();
  if(mode==='menu'||mode==='help'){
    const w=round(Math.min(W*.59,H*.48));
    const bottom=round(H*.733);
    for(let s of [-1,1]){
      glow(X+w*.27*s,bottom,w*.32,'#f8376766');
      poly('#fa32672e',X+s*w*.17,bottom,X+s*w*.38,bottom,X+s*w*.72,H,X+s*w*.29,H);
    }
    vehicle(playerCar,X,bottom,w);
  }else{
    const space=spacing();
    const px=X+space*pos,py=H*.83;
    let drawn=false;
    function player(){
      drawn=true;
      if(immune<=0||Math.floor(now/90)%2===0)vehicle(playerCar,px,py,space*.84);
    }
    for(const e of entities){
      const t=e.z*e.z;
      const x=X+e.lane*space*(.08+.92*t),y=Y+(py-Y)*t;
      const w=space*(.08+.92*t);
      if(t>1&&!drawn)player();
      if(e.type==='cash')cash(x,y,w*.48);
      else vehicle(e.sprite,x,y,w*.81);
    }
    if(!drawn)player();
    for(const f of effects){
      const x=X+space*f.lane;
      for(let i=0;i<12;i++){
        const a=i*2.4,r=space*f.age*(.6+i%3*.2);
        rect(x+r*Math.cos(a),py-space*.2+r*Math.sin(a),2,2,i%2?f.color:'#fff6ba');
      }
      letters(f.text,x-22,py-space*.46-f.age*50,2,2,f.color);
    }
    if(immune>1.22)rect(0,0,W,H,'#ff305333');
  }
  c.restore();
}
// Brief filtered noise effects only. Audio stays off until explicitly enabled.
function noise(duration,frequency,volume){
  if(muted||!audio)return;
  const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**2;
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  source.buffer=buffer;filter.type='lowpass';filter.frequency.value=frequency;gain.gain.value=volume;
  source.connect(filter).connect(gain).connect(audio.destination);source.start();
}
$('sound').onclick=()=>{
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume();muted=!muted;
    $('sound').setAttribute('aria-pressed',String(!muted));
    $('sound').setAttribute('aria-label',muted?'Enable sound effects':'Mute sound effects');
    $('speaker').setAttribute('d',muted?'M15 9l2-2 2 3 3-3 2 2-3 3 3 3-2 2-3-3-2 3-2-2 2-3z':'M15 7h2v2h2v6h-2v2h-2V7zm4-4h2v2h2v14h-2v2h-2v-3h2V6h-2z');
    noise(.19,650,.55);
  }catch{$('sound').hidden=true}
};
const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
let lastHUD='';
function hud(){
  const snapshot=[mode,bank,best,Math.ceil(60-elapsed),lives].join('/');
  if(lastHUD===snapshot)return;
  lastHUD=snapshot;
  $('money').textContent=amount(mode==='menu'||mode==='help'?best:bank);
  const remaining=Math.ceil(60-elapsed);
  $('clock').textContent=remaining===60?'01:00':'00:'+String(remaining).padStart(2,'0');
  $('health').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);
  $('health').setAttribute('aria-label',lives+' lives left');
}
function show(state){
  mode=state;
  const run=state==='play',menu=state==='menu',help=state==='help',pause=state==='pause';
  $('controls').hidden=!run;$('menu').hidden=run;$('pause').hidden=!run;
  $('help').hidden=!menu;$('status').hidden=menu||help;
  $('logo').hidden=!menu;$('result').hidden=menu||run;
  $('label').textContent=menu||help?'BEST':'CASH';
  hud();
  if(run)return;
  button(menu?'START ENGINE':help?'GOT IT':pause?'RESUME':'PLAY AGAIN');
  $('instructions').textContent=menu?'Grab cash. Dodge cops. Survive 60s.':(touch?'Tap either side to steer':'Steer with ← → or A / D');
  if(!menu){
    const text=help?'HOW TO PLAY':pause?'PAUSED':state==='win'?'ESCAPED':'BUSTED';
    title($('resultTitle'),text);
    $('summary').innerHTML=help?'Collect green cash bundles.<br>Dodge traffic and police.<br>Three hits end your run.':pause?'Make it to 00:00 to escape.':'Cash '+amount(bank)+' &nbsp; Best '+amount(best);
  }
}
function start(){
  if(mode==='help')return show('menu');
  if(mode==='pause')return show('play');
  if(mode==='play')return;
  elapsed=bank=lane=pos=immune=shake=nextRow=0;lives=3;entities=[];effects=[];
  noise(.48,420,.68);show('play');
}
function end(state){
  if(bank>best){
    best=bank;
    try{localStorage.setItem('sunset-heat-best',String(best))}catch{}
  }
  shake=0;immune=0;show(state);
}
function move(d){
  if(mode!=='play')return;
  lane=Math.max(-1,Math.min(1,lane+d));
  noise(.11,420,.22);
}
function pauseGame(){
  if(mode==='play')show('pause');
  else if(mode==='pause')show('play');
}
$('pause').onclick=pauseGame;
$('help').onclick=()=>show('help');
$('go').onclick=start;
$('left').onclick=()=>move(-1);
$('right').onclick=()=>move(1);
world.onpointerdown=e=>move(e.clientX<innerWidth/2?-1:1);
addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='Space'||e.code==='Enter'){
    if(e.target.tagName==='BUTTON'&&e.target!==$('go')&&e.target.matches(':focus-visible'))return;
    e.preventDefault();start();
  }
  if(['KeyA','ArrowLeft'].includes(e.code))move(-1);
  if(['KeyD','ArrowRight'].includes(e.code))move(1);
  if(['KeyP','Escape'].includes(e.code))mode==='help'?show('menu'):pauseGame();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')show('pause')});
addEventListener('blur',()=>{if(mode==='play')show('pause')});
// Leave a clear route through every row. Depth is shared so rows never overlap.
function spawn(){
  const lanes=[-1,0,1];
  const pick=()=>lanes.splice(Math.floor(Math.random()*lanes.length),1)[0];
  const safe=elapsed<.5?lanes.splice(1,1)[0]:pick();
  if(elapsed<.5||Math.random()<.78)entities.unshift({lane:safe,type:'cash',z:0});
  const count=elapsed>12&&Math.random()<.5?2:1;
  for(let i=0;i<count;i++){
    const sprite=elapsed<.5||Math.random()<.48?patrol:traffic[Math.floor(Math.random()*3)];
    entities.unshift({lane:pick(),type:'car',sprite,z:0});
  }
}
function update(dt){
  elapsed=Math.min(60,elapsed+dt);
  const speed=.396+.0046*elapsed;
  offset+=dt*speed*7;
  nextRow-=dt*speed;
  if(nextRow<=0){spawn();nextRow+=.475}
  pos+=Math.sign(lane-pos)*Math.min(Math.abs(lane-pos),dt*7.8);
  immune=Math.max(0,immune-dt);shake=Math.max(0,shake-dt*4);
  effects=effects.filter(f=>(f.age+=dt)<.56);
  for(const e of entities){
    e.z+=dt*speed;
    if(e.z<.928||e.z>1.062||e.done)continue;
    const money=e.type==='cash';
    if(Math.abs(e.lane-pos)>(money ? .53 : .61))continue;
    e.done=true;
    if(money){
      bank+=100;
      effects.push({lane:e.lane,text:'+$100',age:0,color:'#89ff96'});
      noise(.14,4800,.18);
    }else if(!immune){
      lives--;immune=1.4;shake=1;
      effects.push({lane:e.lane,text:'HIT',age:0,color:'#ff8478'});
      noise(.43,1200,.67);
      if(!lives)return end('loss');
    }
  }
  entities=entities.filter(e=>e.z<1.52&&!e.done);
  if(elapsed>=60)return end('win');
}
let last=0;
function animate(t){
  const dt=Math.min(.25,(t-last)/1000);last=t;
  if(mode==='play'){
    now=t;
    for(let step=0;step<dt&&mode==='play';step+=.016)update(Math.min(.016,dt-step));
    hud();
  }else if(mode==='menu')offset+=dt*.53;
  draw(); requestAnimationFrame(animate);
}
show('menu');requestAnimationFrame(animate);
