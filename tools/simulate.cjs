// Headless policy comparison using the same shop, equipment, enemy generator, fixed combat step and settlement as the browser.
const fs=require('node:fs'),path=require('node:path');
const count=Number(process.argv[2]||8);
if(!Number.isInteger(count)||count<1||count>1000)throw Error('Supply 1–1000 seeds per policy.');
const files=['roster','animals','worlds','balance','battle','animal-battle','campaign','equipment','command','encounters'];
const engine=files.map(f=>fs.readFileSync(path.resolve(__dirname,'../'+f+'.js'),'utf8')).join('\n');
function policyRun(world,style,commander,seed){
 Math.random=seededRoll(seed);const r=newExpedition(world),pack=worldPack(world);r.seed=seed;r.commander=commander;r.passive=true;
 const first=seed%2?pack.roles[seed%5]:pack.factions[seed%5],opposite=complementary(first,r);
 const legendary=pack.roster.find(u=>u.cost===5&&hasNative(u,first)),second=opposite.find(t=>hasNative(legendary,t));
 setFocus(r,0,first);
 const bosses=[],times=[],startGold=[],interestEarned=[0,0,0],bossDurations=[];
 function shop(){
  const beforeBoss=r.depth===12,early=r.act===0&&r.depth<3;
  const bank=beforeBoss||early?0:style==='saving'?Math.min(36,5+r.act*10+r.depth*2):style==='legendary'&&r.act===1?12:style==='aggressive'?0:5;
  if(r.act===2)r.legendary=legendary.id;
  const goals=r.act?[first,second]:[first];
  function buy(){
   const offers=r.offers.map((id,i)=>{
    if(!id)return null;
    const u=characters[id],owned=rosterKeys(r).map(k=>r.pieces[k]).filter(p=>p.hero===id);
    const target=goals.filter(t=>hasNative(u,t)).length,contract=r.act===2&&id===r.legendary&&!owned.some(p=>p.stars===3);
    const copies=owned.filter(p=>p.stars===1).length,completed=owned.some(p=>p.stars===3),needUnit=new Set(rosterKeys(r).map(k=>r.pieces[k].hero)).size<slotLimit(r);
    const rating=completed?0:contract?180:target&&!owned.length?100+target*10:copies===2?74:needUnit&&!owned.length?60:target&&owned.length?48:0;
    return {i,u,priority:rating+(style==='legendary'?u.cost*2:-u.cost)};
   }).filter(Boolean).sort((a,b)=>b.priority-a.priority);
   for(const o of offers){
    if(o.priority<=22)continue;
    const contract=r.act===2&&o.u.id===r.legendary;
    if(r.act===2&&!contract&&(style==='legendary'||style==='saving')&&r.gold<bank+14)continue;
    if(contract&&!canBuyPiece(r,o.u.id)){
     const extras=r.bench.filter(k=>k&&r.pieces[k].hero!==r.legendary).sort((a,b)=>r.pieces[a].stars-r.pieces[b].stars||pieceSpec(r,a).cost-pieceSpec(r,b).cost);
     if(extras.length)sellPiece(r,extras[0]);
    }
    if(r.gold-o.u.cost>=(contract?0:bank))purchasePiece(r,o.i,{shop:true});
   }
  }
  buy();fieldPlan(r);
  const needed=r.act===0?6:r.act===1?9:9;
  if(r.depth>=7)while(slotLimit(r)<needed&&r.gold>=bank+balance.expPrice&&purchaseExp(r)){}
  const hadLegend=rosterKeys(r).some(k=>r.pieces[k].hero===r.legendary&&r.pieces[k].stars===3);
  const tries=r.act===2&&!hadLegend?9:beforeBoss?5:style==='aggressive'?2:1;
  for(let i=0;i<tries&&r.gold>=bank+(r.act===2?7:6);i++){
   if(!refreshShelf(r))break;buy();
  }
  fieldPlan(r);
  for(let i=0;i<r.bag.length;){
   const id=r.bag[i],keys=fieldKeys(r).filter(k=>r.pieces[k].equipment.includes(null));
   keys.sort((a,b)=>{
    const score=k=>{const p=r.pieces[k],spec=pieceSpec(r,k),def=equipmentBook[id].family==='Defense';return (def?spec.stats[9]===1:spec.stats[9]>1)*4+spec.cost+p.stars*2+Number(spec.id===legendary.id)*5};
    return score(b)-score(a);
   });
   const k=keys[0];if(!k)break;
   if(!changeEquipment(r,{slot:i,id},k,r.pieces[k].equipment.indexOf(null)))i++;
  }
 }
 let stops=0;
 for(;stops<39;stops++){
  if(r.act)setFocus(r,1,second);
  shop();r.phase='route';
  const rank=n=>n.kind==='forge'?10:n.kind==='boss'?10:n.kind==='elite'?(style==='aggressive'?9:3):n.kind==='market'?(r.cards.length>=3?2:7):n.kind==='battle'?6:n.kind==='event'?4:0;
  const n=choicesAt(r).sort((a,b)=>rank(b)-rank(a))[0];r.trail[r.depth]=n.lane;r.phase=n.kind==='elite'?'battle':n.kind;
  if(['battle','boss'].includes(r.phase)){
   const a=r.act;if(n.floor===0)startGold[a]=r.gold;
   armCommander(r);const s=createEncounter(r,n);commandFormation(s,r);bindFormation(s,r.gear.includes('metronome'));
   if(r.gear.includes('bulwark'))for(const u of s.units.filter(u=>u.y===frontRow))addShield(s,u,'canvas',u.maxHP*.14,8);
   if(r.phase==='boss'){
    const t=formationCounts(r);bosses[a]={single:(t[first]||0)>=6,double:t[first]>=6&&t[second]>=6,legend:Object.values(r.pieces).some(p=>p.stars===3&&characters[p.hero].cost===5),gold:r.gold};
   }
   while(!s.done)advanceTrial(s);times.push(s.t);
   if(n.kind==='boss'){bosses[a].won=s.done==='Victory';bossDurations.push(s.t)}
   const out=settleEncounter(r,n,s);interestEarned[a]+=out.interest;
   if(r.phase==='armory')claimEquipment(r,r.draft.choices.find(id=>id==='whalehook'||id==='foil')||r.draft.choices[0]);
   if(r.phase==='crossing')crossToClockworks(r);
   if(r.phase==='loss'||r.phase==='win')break;
  }else{
   if(r.phase==='market'){
    const stock=marketStock(r);
    for(const id of stock)if([first,second].includes(id)&&r.gold>=3){r.gold-=3;r.gear.push(id)}
    for(const id of ['broadside','spring','ward'])if(r.gold>=4&&!r.cards.includes(id)){r.gold-=4;r.cards.push(id)}
   }else if(r.phase==='forge'){
    const choice=[first,second,...traitsFor(r)].find(t=>!r.gear.includes(t));if(choice)r.gear.push(choice);
   }else r.gold+=3;
   if(r.passive&&r.commander==='adaptive'&&['forge','market'].includes(r.phase))r.freeRerolls=(r.freeRerolls||0)+1;
   r.exp+=balance.expPerStop;nextFloor(r,false);
  }
 }
 return {bosses,times,stops:stops+1,interestEarned,bossDurations,startGold};
}
const run=new Function('Math',engine+'\nconst characters=allHeroes;return '+policyRun.toString())(Object.create(Math));
const results=[];
for(const world of ['original','animal'])for(const style of ['aggressive','saving','synergy','legendary'])for(const commander of ['snowball','comeback','adaptive']){
 const sets=Array.from({length:count},(_,i)=>run(world,style,commander,719+i*17));const times=sets.flatMap(v=>v.times).sort((a,b)=>a-b);
 const sum=(fn)=>sets.reduce((n,v)=>n+Number(fn(v)||0),0);
 results.push({world,style,commander,runs:count,b1:sum(v=>v.bosses[0]?.won),b2:sum(v=>v.bosses[1]?.won),b3:sum(v=>v.bosses[2]?.won),firstSix:sum(v=>v.bosses[0]?.single),secondBoth:sum(v=>v.bosses[1]?.double),thirdLegend:sum(v=>v.bosses[2]?.legend),fights:times.length,under20:times.filter(t=>t<=20).length,median:times[Math.floor(times.length/2)]});
}
console.log(JSON.stringify(results,null,2));
