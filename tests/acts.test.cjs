const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});for(const f of ['roster','animals','worlds','balance','battle','animal-battle','campaign','equipment'])vm.runInContext(fs.readFileSync(require.resolve('../'+f+'.js'),'utf8'),c);
vm.runInContext('const characters=allHeroes',c);
test('three independent seeded maps, carried roster and guaranteed contract on fresh Act III shelves',()=>{
 const r=c.newExpedition();r.bag.push('helm');const bosses=[];
 for(let a=0;a<3;a++){
  assert.equal(r.act,a);const chart=c.routeChart(r);assert.equal(chart.length,13);
  const boss=chart.at(-1)[0];bosses.push(boss.enemy);assert.ok(c.enemyRoster(r,boss).length>=6);
  if(a<2){r.phase='crossing';c.crossToClockworks(r)}
 }
 assert.equal(new Set(bosses).size,3);assert.equal(r.bag[0],'helm');
 r.legendary='lark';for(let i=0;i<10;i++)assert.ok(c.recruitOffers(r).includes('lark'));
});
