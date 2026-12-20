// Run with node test.cjs. Check the game loop without browser rendering.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements = new Map();
const paint = new Proxy({}, {get:()=>()=>({addColorStop(){}})});
function element(){ return {getContext:()=>paint,setAttribute(){}} }
const context=vm.createContext({
  innerHeight:844,innerWidth:390,navigator:{maxTouchPoints:2},
  document:{getElementById(id){
    if(!elements.has(id))elements.set(id,element());
    return elements.get(id);
  },createElement:element,addEventListener(){}},
  requestAnimationFrame(){},addEventListener(){},matchMedia:()=>({matches:true}),
  localStorage:{getItem(){return 0},setItem(){}},assert
});
const source=fs.readFileSync(fs.existsSync('game.js')?'game.js':'dist/game.js','utf8');
vm.runInContext(source,context);
vm.runInContext(`
  let state=6;
  Math.random=()=>((state=state*16807%2147483647)/2147483647);
  start();draw();pauseGame();assert.equal(mode,'pause');start();
  move(1);move(1);assert.equal(lane,1);
  move(-1);assert.equal(lane,0);
  for(let k=0;k<160;k++)update(1/60);
  assert.equal(bank,100);
  for(let k=0;k<3600&&mode==='play';k++)update(1/60);
  assert.equal(mode,'loss');assert.equal(lives,0);
  start();assert.equal(bank,0);assert.equal(lives,3);
  for(let k=0;k<3700&&mode==='play';k++){
    let group=entities.filter(e=>e.z>.67&&e.z<.93&&!e.done);
    if(group.length){
      const safe=[-1,0,1].filter(n=>!group.some(e=>e.lane===n&&e.type==='car'));
      assert.ok(safe.length);
      const target=group.find(e=>e.type==='cash')?.lane??safe[0];
      move(Math.sign(target-lane));
    }
    update(1/60);
  }
  assert.equal(mode,'win');assert.equal(elapsed,60);assert.equal(lives,3);
  assert.ok(bank>0);assert.ok(best>=bank);
  start();assert.equal(elapsed,0);assert.equal(entities.length,0);assert.equal(mode,'play');
`,context);
console.log('Passed: bounds, pause, resume, scoring, collisions, loss, clear route, escape, best score, replay.');
