const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function game(){
 const data=new Map(),c=vm.createContext({localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
 for(const f of ['roster','animals','worlds','balance','battle','animal-battle','campaign','command','equipment'])vm.runInContext(fs.readFileSync(require.resolve('../'+f+'.js'),'utf8'),c);
 vm.runInContext('let runKey="guest";const characters=allHeroes',c);return c;
}
test('commander eligibility is persistent, account scoped, and independent of passive unlocks',()=>{
 const c=game(),r=c.newExpedition();r.act=1;
 c.updateCommandRecord(r,{kind:'boss'},true,false);
 assert.ok(c.commanderAvailable('comeback',c.commandProfile()));assert.ok(!c.commandProfile()['passive-snowball']);
 c.updateCommandRecord(r,{kind:'battle'},false,true);assert.ok(c.commandProfile()['passive-snowball']);
 r.act=2;c.updateCommandRecord(r,{kind:'boss'},true,true);assert.ok(c.commandProfile()['unlock-adaptive']);
 vm.runInContext('runKey="different-account"',c);assert.deepEqual(Object.keys(c.commandProfile()),[]);
});
test('stake is paid once, forfeited on defeat, and cooldown spans stops',()=>{
 const c=game(),r=c.newExpedition();r.phase='battle';r.passive=true;
 assert.ok(c.armCommander(r));assert.equal(r.gold,5);assert.ok(!c.armCommander(r));c.rewardCommand(r,false);
 assert.equal(r.gold,5);assert.ok(!c.commandReady(r));r.depth=3;assert.ok(c.armCommander(r));c.rewardCommand(r,true);
 assert.equal(r.gold,9);for(let i=0;i<6;i++)c.rewardCommand(r,true);assert.equal(r.winChain,3);
});
