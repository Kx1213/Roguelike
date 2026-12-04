function assignPositions(run){
 const used=new Set(),result={};
 for(const id of fieldKeys(run)){
  const p=run.formation[id];if(p?.length===2&&canDeployAt(p[0],p[1])&&!used.has(p.join(','))){result[id]=[...p];used.add(p.join(','))}
 }
 const frontToBack=Array.from({length:boardRows-frontRow},(_,i)=>frontRow+i);
 for(const id of fieldKeys(run).filter(id=>!result[id])){
  const rows=pieceSpec(run,id).stats[9]===1?frontToBack:[...frontToBack].reverse();
  const slots=rows.flatMap(y=>centerColumns.map(x=>[x,y]));const p=slots.find(pair=>!used.has(pair.join(',')));result[id]=p;used.add(p.join(','));
 }
 return result;
}
function encounterEnemies(state,n){
 const ids=enemyRoster(state,n),act=state.act,depth=n.floor,elite=n.kind==='elite',tuning=balance.acts[act];
 if(n.kind==='boss'){
  const fauna=state.world==='animal';
  return enemyFormation(ids,tuning.bossHP*(fauna?balance.habitatBossHealth[act]:1),tuning.bossAttack*(fauna?balance.habitatBossAttack[act]:1),tuning.bossPeriod,6*(act+1));
 }else{
  const threat=elite?1.5:n.risk==='dangerous'?1.22:n.risk==='sheltered'?.8:1;
  const hp=(characters[n.enemy].stats[0]*.62+tuning.hp+depth*tuning.hpStep)*threat;
  const attack=(tuning.attack+depth*tuning.attackStep)*(elite?1.55:1.3*threat);
  return enemyFormation(ids,hp,attack,elite?1.35:1.55,act*9);
 }
}
function marketStock(run){
 const ranked=[...plans(run),...mixList(traitsFor(run),Math.random)];
 const options=[...new Set(ranked)].filter(t=>!run.gear.includes(t));
 return [run.gear.includes('metronome')?'bulwark':'metronome',...options.slice(0,2)].filter(t=>!run.gear.includes(t));
}
function refreshShelf(r){
 const free=r.freeRerolls>0;
 if(!free&&r.gold<balance.reroll)return false;
 if(free)r.freeRerolls--;else r.gold-=balance.reroll;
 r.offers=recruitOffers(r,!hasCrew(r));return true;
}
function createEncounter(r,n,positions=assignPositions(r)){
 const s=newTrial(basePositions,false,'iron-ram');
 s.units=fieldKeys(r).map(key=>expeditionUnit(r,key,positions[key]));
 applyRoleStats(s.units);factionFormation(s,r);
 s.title=encounterTitle(n);s.enemies=encounterEnemies(r,n);
 return s;
}
function settleEncounter(r,n,s){
 if(!s.done||!['battle','boss'].includes(r.phase))return null;
 settlePurchases(r);r.exp+=balance.expPerStop;
 const outcome={won:s.done==='Victory',gold:0,interest:0,damage:0};
 if(outcome.won){
  const draft=dropsEquipment(r,n)?equipmentChoices(r,n):null;
  if(n.kind==='battle')r.patrolWins++;
  outcome.interest=interest(r);outcome.gold=rewardGold(r,n);r.gold+=outcome.gold+outcome.interest;
  if(s.bookieTier){
   r.streak=Math.min(3,r.streak+1);r.chest=[[2,4,7],[3,6,10],[4,8,14]][s.bookieTier-1][r.streak-1];
   if(r.streak===3||n.kind==='boss'){r.gold+=r.chest;r.chest=0;r.streak=0}
  }
  if(n.kind==='boss')r.phase=r.act<worldPack(r.world).acts.length-1?'crossing':'win';
  else{
   for(const node of choicesAt(r))if(node.lane!==n.lane&&node.enemy)r.masks=[...r.masks.filter(id=>id!==node.enemy),node.enemy].slice(-2);
   nextFloor(r,false);
  }
  if(draft){r.draft={choices:draft,after:r.phase};r.phase='armory'}
 }else{
  outcome.damage=defeatDamage(r,n,s.enemies);
  r.hp=Math.max(0,r.hp-outcome.damage);r.chest=0;r.streak=0;
  if(r.hp)nextFloor(r,false);else r.phase='loss';
 }
 rewardCommand(r,outcome.won);return outcome;
}
