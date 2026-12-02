const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({characters:{rook:{cost:1},tiger:{cost:5}}});vm.runInContext(fs.readFileSync(require.resolve('../balance.js'),'utf8'),c);
test('interest uses banked tens and is capped; XP buying improves capacity',()=>{
 for(const [g,v] of [[9,0],[10,1],[29,2],[50,4]])assert.equal(c.interest({gold:g}),v);
 const r={exp:24,gold:10,phase:'route'};assert.equal(c.deploymentCap(r),5);assert.ok(c.purchaseExp(r));assert.equal(c.deploymentCap(r),6);assert.equal(r.gold,6);
});
test('living survivors determine loss; major bosses remove all HP',()=>{
 const r={act:0,hp:37},room={kind:'battle',floor:0},e={hp:3,id:'rook',atk:70};
 const loss=c.defeatDamage(r,room,[e]);assert.equal(c.defeatDamage(r,room,[e,{...e,hp:0}]),loss);
 assert.ok(c.defeatDamage(r,room,[e,e])>loss);assert.ok(c.defeatDamage({...r,act:2},{kind:'elite',floor:11},[{...e,id:'tiger',stars:3}])>loss);
 assert.equal(c.defeatDamage(r,{kind:'boss'},[e]),37);assert.equal(c.combatSpeed(19.99),1);assert.equal(c.combatSpeed(20),2);
});
