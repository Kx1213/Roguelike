const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});
for(const name of ['roster','animals','worlds','balance','battle','animal-battle','campaign','equipment']){
 vm.runInContext(fs.readFileSync(require.resolve('../'+name+'.js'),'utf8'),c,{filename:name});
}
const read=code=>vm.runInContext(code,c);read('const characters=allHeroes');
test('both packs keep shops, maps, enemy squads and build targets in their own world',()=>{
 for(const w of ['original','animal']){
  const r=c.newExpedition(w),ids=new Set(read('worldPack("'+w+'").roster.map(u=>u.id)'));r.seed=9245;
  for(let a=0;a<3;a++){
   r.act=a;assert.ok(c.recruitOffers(r,a===0).every(id=>ids.has(id)));
   for(const n of c.routeChart(r).flat().filter(n=>n.enemy)){
    const squad=c.enemyRoster(r,n);assert.ok(squad.length>=3);assert.ok(squad.every(id=>ids.has(id)||['iron-ram','glass-moth'].includes(id)));
   }
  }
  c.currentWorld=w;
  assert.deepEqual(Array.from(read(`(()=>{
   const r=newExpedition(currentWorld),pack=worldPack(currentWorld),[f]=pack.factions,[t]=pack.roles;
   r.exp=100;r.act=1;r.gear=[f,t];r.focus=[f,t];
   for(const hero of pack.roster.filter(u=>hasNative(u,f)||hasNative(u,t)))r.bench[r.bench.indexOf(null)]=mintPiece(r,hero.id);
   fieldPlan(r);const counts=formationCounts(r);return [counts[f],counts[t],fieldKeys(r).length];
  })()`)),[6,6,9]);
 }
});
test('every animal executes its mana skill and finishes a real seeded battle with finite health',()=>{
 for(const id of read('Object.keys(animals)')){
  c.animalId=id;
  const out=read(`(()=>{
   const r=newExpedition('animal'),s=newTrial(basePositions,false,'iron-ram'),key=mintPiece(r,animalId,2);r.field[0]=key;
   const u=expeditionUnit(r,key,[4,5]);s.units=[u];s.enemies=enemyFormation(['goat','whale','cat'],1900,140,1.2);
   applyRoleStats(s.units);factionFormation(s,r);bindFormation(s,false);u.mana=u.cap;let casts=0;
   for(let i=0;i<900&&!s.done;i++){advanceTrial(s);casts+=s.events.filter(e=>e.kind==='cast').length}
   return [s.done,casts,u.basics,[...s.units,...s.enemies].every(v=>Number.isFinite(v.hp))];
  })()`);assert.ok(out.every(Boolean),id+' '+out);
 }
});
