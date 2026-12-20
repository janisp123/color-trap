const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const dir = join(__dirname, '..');
const html = fs.readFileSync(join(dir,'index.html'),'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const state = (code, globals={}) => {
  const marker = "$('start').addEventListener('click',start);reset();nextPrompt();makeBoard();render();\nbindLanguages();";
  assert.ok(script.includes(marker));
  const body = script.replace(marker, code);
  vm.runInNewContext(body,{assert,...globals});
};

test('every board keeps five colours, four shapes and one-tap answers',()=>state(`
reset();
for (const elapsed of [0,90000,180000]) {
 g.elapsed=elapsed;
 for(const rules of [['word'],['ink'],['shape'],['word','shape'],['shape','ink']]) {
  g.ruleSet=rules;
  for(let i=0;i<100;i++){
   nextPrompt();const tiles=makeTiles(),valid=tiles.filter(matches);
   assert.equal(tiles.length,9);
   assert.equal(new Set(tiles.map(t=>t.ink)).size,5);
   assert.equal(new Set(tiles.map(t=>t.shape)).size,4);
   assert(valid.length>=2&&valid.length<=3);
   if(rules.length===2){
    assert.equal(valid.length,2);
    assert(tiles.some(t=>t.ink===requiredColor()&&t.shape!==g.shape));
    assert(tiles.some(t=>t.ink!==requiredColor()&&t.shape===g.shape));
   }
  }
 }
}
`));
test('five-minute run preserves thresholds, points and warning',()=>state(`
reset();assert.equal(stage(),1);g.elapsed=90000;assert.equal(stage(),2);
g.elapsed=180000;assert.equal(stage(),3);assert.equal(RUN_MS,300000);
assert.equal(timeBonus(1),0);assert.equal(timeBonus(2),3000);assert.equal(timeBonus(3),3000);
assert.equal(pointsFor(3,3),42);assert.equal(penaltyFor(3),45);
g.active=true;g.warmup=10;g.nextSwitch=g.elapsed+1000;
assert(warningAt(g.elapsed));assert(!warningAt(g.elapsed-1));
`));
test('release has no test panel and the script, card and translations are present',()=>{
 assert.doesNotMatch(html,/testToggle|testPanel|testStage|testRules|testSlow/);
 assert.doesNotMatch(html,/shapeSize|class="shape-size"|\.big-shapes|data-copy="bigger"/);
 assert.match(html,/<details class="build-info"><summary aria-label="Build information"/);
 assert.match(html,/id="publicBuild"><!-- public-build-label -->Unstamped preview/);
 assert.match(html,/id="publicRevision"><!-- public-build-revision -->Not a published release/);
 const hash=crypto.createHash('sha256').update(script).digest('base64');
 assert.ok(html.includes('sha256-'+hash));
 assert.ok(html.includes('property="og:image"'));
 assert.ok(fs.statSync(join(dir,'social','color-trap-v1.jpg')).size>10000);
 state("assert.deepEqual(Object.keys(copy),['en','ru','lv']);for(const lang of ['ru','lv']) assert.deepEqual(Object.keys(copy[lang]).sort(),Object.keys(copy.en).sort());");
});


test('public build embeds its offline favicon',()=>{
 const icon = html.match(/<link rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml,([^"]+)">/);
 assert.ok(icon);
 const svg = decodeURIComponent(icon[1]);
 assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
 assert.match(svg, /viewBox="0 0 64 64"/);
});

test('timer ticks only write when the displayed clock or warning changes',()=>{
 const writes=[];
 const interval={};
 const el=key=>{
  const attrs=new Map(), classes=new Set(), props=new Map();
  let label='',color='',hidden=false;
  return {
   get textContent(){return label},set textContent(v){label=String(v);writes.push(key+':text')},
   get hidden(){return hidden},set hidden(v){hidden=Boolean(v);writes.push(key+':hidden')},
   style:{get color(){return color},set color(v){color=v;writes.push(key+':color')},
    getPropertyValue:n=>props.get(n)??'',setProperty(n,v){props.set(n,String(v));writes.push(key+':'+n)}},
   classList:{contains:n=>classes.has(n),toggle(n,v){
    if(classes.has(n)===Boolean(v))return v;
    if(v)classes.add(n);else classes.delete(n);
    writes.push(key+':'+n);return v;
   },add:n=>classes.add(n),remove:n=>classes.delete(n)},
   getAttribute:n=>attrs.get(n)??null,setAttribute(n,v){attrs.set(n,String(v));writes.push(key+':'+n)},
   firstElementChild:{set textContent(v){writes.push(key+':symbol')}},
   addEventListener(){},append(){},replaceChildren(){writes.push(key+':children')}
  };
 };
 const elements=new Map();
 const document={
  getElementById(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id)},
  createElement:el,querySelector:()=>el('app'),querySelectorAll:()=>[]
 };
 const fakeClock={now:0};
 state(`
 start();
 assert.equal(interval.delay,100);
 writes.length=0;
 for(let i=1;i<=9;i++){ fakeClock.now=i*100; interval.tick(); }
 assert.equal(writes.length,0,'quiet ticks must not write to the DOM');
 assert.equal(g.time,29100);
 fakeClock.now=1000; interval.tick();
 assert.equal(writes.join(','),'time:text,elapsed:text');
 assert.equal($('time').textContent,'29s');
 assert.equal($('elapsed').textContent,tr('played')+' 00:01');
 g.warmup=10;g.nextSwitch=g.elapsed+1100;g.time=7100;
 writes.length=0;fakeClock.now=1100;interval.tick();
 assert.equal(writes.join(','),'ruleBox:warning,time:text');
 assert.equal($('ruleBox').classList.contains('warning'),true);
 writes.length=0;fakeClock.now=1200;interval.tick();
 assert.equal(writes.join(','),'time:color');
 writes.length=0;fakeClock.now=1300;interval.tick();
 assert.equal(writes.length,0);
 `,{document,writes,interval,fakeClock,performance:{now:()=>fakeClock.now},
   setInterval(tick,delay){Object.assign(interval,{tick,delay})},
   clearInterval(){},clearTimeout(){},setTimeout(){}});
});
