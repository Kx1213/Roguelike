const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
test('prospective range agrees with combat distance on all fifty deployment tiles',()=>{
 const context=vm.createContext({document:{addEventListener(){}},window:{addEventListener(){}}});
 for(const f of ['roster.js','animals.js','worlds.js','battle.js','animal-battle.js','heroes.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),context);
 vm.runInContext("const tiles=Array.from({length:100},()=>({dataset:{}})),characters=allHeroes,current={units:[]},run={pieces:{p:{hero:'brindle'}}};pieceDrag={key:'p'}",context);
 for(const hero of ['brindle','rook'])for(let y=5;y<10;y++)for(let x=0;x<10;x++){
  const [actual,expected]=vm.runInContext(`run.pieces.p.hero='${hero}';previewReach({x:${x},y:${y}});[tiles.map(t=>t.dataset.reach),tiles.map((_,i)=>{const d=distance({x:${x},y:${y}},{x:i%10,y:Math.floor(i/10)}),r=characters['${hero}'].stats[9];return d&&d<=r?(r===1?'melee':'ranged'):undefined})]`,context);
  assert.deepEqual(actual,expected);
 }
 vm.runInContext('previewReach(null)',context);
 assert.equal(vm.runInContext('tiles.some(t=>t.dataset.reach)',context),false);
});
