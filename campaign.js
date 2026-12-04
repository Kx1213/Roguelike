// A trail stores the lane taken on each floor. The seed reproduces both charts on reload.
const acts = [
 {name:'Greyharbor Quay',label:'Act I',boss:'iron-ram',scene:'quay',enemies:['pip','wisp','brindle','rook','mora','toll','wick','minnow','nib','vesper','fen','cog']},
 {name:'The Clockworks',label:'Act II',boss:'glass-moth',scene:'clockworks',enemies:['cog','cinch','umber','oarlock','ledger','seam','sabra','oriel','edda','halden','lark','lockbox']},
 {name:'The Last Exchange',label:'Act III',boss:'lockbox',scene:'playhouse',enemies:['lockbox','oriel','halden','lark','edda','sabra','seam','umber','fen','vesper']}
];
const floorMix = [
 ['BBB','BEM','BXB','MEB','BBX','EMB','BXB','MBE','F','BXB','EMB','XMB','Z'],
 ['BBB','XMB','BEB','XBM','EXB','BME','XBX','BEM','F','XEB','BMX','XXM','Z'],
 ['BBB','MXB','EXB','BMX','EXX','MBE','XBX','EMX','F','XBB','XEM','XXB','Z']
];
const nodeTypes = {B:'battle',X:'elite',E:'event',M:'market',F:'forge',Z:'boss'};
const nodeLabels = {battle:'Patrol',elite:'Elite patrol',event:'Night watch',market:'Item market',forge:'Crystal forge',boss:'Boss'};
const nodeIcons = {battle:'⚔',elite:'✷',event:'✧',market:'◇',forge:'✥',boss:'♜'};
const preBossFloors=floorMix[0].length-1;
function seededRoll(seed){
 let state=seed>>>0;
 return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
}
function mixList(list,random){
 const shuffled=[...list];
 for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
 return shuffled;
}
const chartCache=new Map();
function routeChart(r){
 const legacyEnd=r.legacyChart?.act===r.act?r.legacyChart.floor:-1;
 const key=[r.world||'original',r.seed,r.act,legacyEnd].join('/');if(chartCache.has(key))return chartCache.get(key);
 const act=worldPack(r.world).acts[r.act],random=seededRoll(r.seed+Math.imul(r.act+1,0x9e3779b1));
 const enemies=mixList(act.enemies,random);let enemyIndex=0;
 const layers=floorMix[r.act].map((mix,floor)=>mixList(mix,random).map((symbol,i)=>{
  const lane=mix.length===1?1:i,kind=nodeTypes[symbol];
  const enemy=kind==='boss'?act.boss:['battle','elite'].includes(kind)?enemies[enemyIndex++%enemies.length]:null;
  return {floor,lane,kind,enemy,next:[]};
 }));
 // Keep the seeded encounter roster, then arrange the remaining stops into
 // sheltered, standard and high-risk routes. The outer lanes mirror by act/seed.
 const reverse=(r.seed+r.act)%2===1;
 const danger={market:0,event:1,battle:2,elite:3};
 const layout=seededRoll(r.seed+9631+r.act*1439);
 for(const [floor,layer] of layers.entries()){
  if(layer.length>1 && floor>legacyEnd){
   layer.sort((a,b)=>(danger[a.kind]-danger[b.kind])*(reverse?-1:1));
   layer.forEach((n,i)=>{
    n.lane=i;
    if(n.kind==='battle')n.risk=['sheltered','standard','dangerous'][reverse?2-i:i];
   });
  }
  for(const n of layer)n.mapX=(layer.length===1?50:19+n.lane*31)+(layout()-.5)*(layer.length===1?5:13);
 }
 for(let floor=0;floor<layers.length-1;floor++){
  const here=layers[floor],next=layers[floor+1];
  if(here.length===1||next.length===1){for(const n of here)n.next=next.map(v=>v.lane);continue}
  for(const n of here)n.next=[n.lane];
  if(floor<legacyEnd){
   for(let lane=0;lane<2;lane++){const right=random()<.5;here[right?lane:lane+1].next.push(right?lane+1:lane)}
  }else{
   // One junction at a time leaves stretches where a choice has to play out.
   // Alternate the two gaps; never draw opposing diagonals across the same gap.
   if(floor%3!==1){
    const lane=(floor-Math.floor((floor+1)/3))%2;
    const right=layout()<.5;
    here[right?lane:lane+1].next.push(right?lane+1:lane);
   }
  }
 }
 if(chartCache.size>4)chartCache.clear();chartCache.set(key,layers);return layers;
}
function enemyRoster(r,n){
 if(n.kind==='boss')return worldPack(r.world).squads[n.enemy];
 const elite=n.kind==='elite';
 const count=3+r.act+Math.floor(n.floor/5)+(elite||n.risk==='dangerous'?1:0);
 const random=seededRoll(r.seed+Math.imul(r.act+1,65537)+n.floor*47+n.lane);
 const pool=mixList(worldPack(r.world).acts[r.act].enemies.filter(id=>id!==n.enemy),random);
 const melee=id=>characters[id].stats[9]===1;
 const partner=pool.find(id=>melee(id)!==melee(n.enemy));
 return [n.enemy,partner,...pool.filter(id=>id!==partner)].slice(0,count);
}
function encounterTitle(n){return n.kind==='boss'?(animalBossNames[n.enemy]||squadNames[n.enemy]):characters[n.enemy].name+' · '+nodeLabels[n.kind]}
function choicesAt(r){
 const chart=routeChart(r);if(!r.depth)return chart[0];
 const previous=chart[r.depth-1].find(n=>n.lane===r.trail[r.depth-1]);
 return chart[r.depth].filter(n=>previous.next.includes(n.lane));
}
function encounterNode(r){return routeChart(r)[r.depth]?.find(n=>n.lane===r.trail[r.depth])}
function slotLimit(r){
 return deploymentCap(r);
}
const factionList=[...new Set(ROSTER.map(u=>u.faction))];
const traits=[...roles,...factionList];
const hasNative=(u,trait)=>u.role===trait||u.faction===trait;
function complementary(trait,r){const pack=worldPack(r.world);return pack.roles.includes(trait)?pack.factions:pack.roles}
const benchSize=9;
const starsLabel=n=>'★'.repeat(n);
const fieldKeys=r=>r.field.filter(Boolean);
const rosterKeys=r=>Object.keys(r.pieces);
const pieceSpec=(r,key)=>characters[r.pieces[key].hero];
const hasCrew=r=>Object.keys(r.pieces).length>0;
function mintPiece(r,hero,stars=1){
 const key='p'+(++r.nextPiece);r.pieces[key]={hero,stars,equipment:emptyEquipment()};return key;
}
function matchingPieces(r,hero,stars){
 return rosterKeys(r).filter(key=>r.pieces[key].hero===hero&&r.pieces[key].stars===stars);
}
function canBuyPiece(r,hero){
 return r.bench.includes(null)||matchingPieces(r,hero,1).length>=2;
}
function locationOf(r,key){
 const i=r.field.indexOf(key);
 return i>=0?{row:'field',i}:{row:'bench',i:r.bench.indexOf(key)};
}
function pieceLabel(r,key){
 const piece=r.pieces[key];return characters[piece.hero].name+' '+starsLabel(piece.stars);
}
function purchasePiece(r,index,{shop=false,live=false}={}){
 const hero=r.offers[index],spec=characters[hero];
 if((!shop&&r.phase!=='recruit')||!spec||r.gold<spec.cost||(live?!r.bench.includes(null):!canBuyPiece(r,hero)))return null;
 r.gold-=spec.cost;r.offers[index]=null;
 let key=mintPiece(r,hero),space=r.bench.indexOf(null);
 if(space>=0)r.bench[space]=key;
 if(live){(r.pendingMerges??=[]).push(key);return key}
 return promoteCopies(r,key);
}
function settlePurchases(r){
 for(const key of r.pendingMerges||[])if(r.pieces[key])promoteCopies(r,key);
 delete r.pendingMerges;
}
function promoteCopies(r,key){
 const hero=r.pieces[key].hero;
 for(let level=r.pieces[key].stars;level<3;level++){
  // Slot order breaks ties. An unplaced purchase at a full bench always comes last.
  const order=new Set([...fieldKeys(r),...r.bench.filter(Boolean),key]);
  const matches=[...order].filter(k=>r.pieces[k].hero===hero&&r.pieces[k].stars===level);
  if(matches.length<3)break;
  const priority=k=>2*Number(r.field.includes(k))+Number(Object.values(r.crystals).includes(k));
  matches.sort((a,b)=>priority(b)-priority(a));
  const [keep,...spent]=matches.slice(0,3);
  for(const other of spent){
   const {row,i}=locationOf(r,other);if(i>=0)r[row][i]=null;
   for(const [trait,bearer] of Object.entries(r.crystals))if(bearer===other){
    if(Object.values(r.crystals).includes(keep))delete r.crystals[trait];else r.crystals[trait]=keep;
   }
   mergeEquipment(r,keep,other);delete r.formation[other];delete r.pieces[other];
  }
  key=keep;r.pieces[key].stars=level+1;
 }
 return key;
}
function moveSlot(r,key,row,i){
 if(!r.pieces[key]||!['field','bench'].includes(row)||!Number.isInteger(i)||i<0||i>=(row==='field'?slotLimit(r):r.bench.length))return false;
 const from=locationOf(r,key),other=r[row][i];if(from.i<0||key===other)return false;
 r[from.row][from.i]=other;r[row][i]=key;
 const a=r.formation[key],b=other&&r.formation[other];
 delete r.formation[key];if(other)delete r.formation[other];
 if(row==='field'&&b)r.formation[key]=b;
 if(other&&from.row==='field'&&a)r.formation[other]=a;
 return true;
}
function sellPiece(r,key){
 if(!r.pieces[key])return;
 const p=r.pieces[key],{row,i}=locationOf(r,key);
 r.gold+=characters[p.hero].cost*3**(p.stars-1);r[row][i]=null;
 for(const [trait,bearer] of Object.entries(r.crystals))if(bearer===key)delete r.crystals[trait];
 r.bag.push(...p.equipment.filter(Boolean));
 delete r.pieces[key];delete r.formation[key];
 if(!hasCrew(r)&&!r.offers.some(id=>id&&characters[id].cost<=r.gold))r.offers=recruitOffers(r,true);
}
function bestNative(r,options){
 const heroes=[...new Set(Object.values(r.pieces).map(p=>p.hero))];
 const score=t=>heroes.filter(id=>hasNative(characters[id],t)).length;
 return [...options].sort((a,b)=>score(b)-score(a))[0];
}
function plans(r){
 const primary=r.focus[0]||bestNative(r,traitsFor(r));
 return r.act===0?[primary]:[primary,r.focus[1]||bestNative(r,complementary(primary,r))];
}
function setFocus(r,index,trait){
 if(index===0){r.focus[0]=traitsFor(r).includes(trait)?trait:null;
  if(!complementary(plans(r)[0],r).includes(r.focus[1]))r.focus[1]=null;
 }else if(r.act>=1)r.focus[1]=complementary(plans(r)[0],r).includes(trait)?trait:null;
}
function formationCounts(r,ids=fieldKeys(r)){
 const groups={};
 for(const key of ids){
  const u=pieceSpec(r,key),equipped=Object.keys(r.crystals).filter(t=>r.crystals[t]===key);
  for(const t of [u.role,u.faction,...equipped])(groups[t]||=new Set()).add(u.id);
 }
 return Object.fromEntries(Object.entries(groups).map(([t,members])=>[t,members.size]));
}
function canEquip(r,trait,key){
 return r.gear.includes(trait)&&r.pieces[key]&&!hasNative(pieceSpec(r,key),trait)&&
  !Object.entries(r.crystals).some(([t,bearer])=>t!==trait&&bearer===key);
}
function fieldPlan(r){
 const goals=plans(r),chosen=[],seen=new Set();
 const priority=key=>goals.filter(t=>hasNative(pieceSpec(r,key),t)).length*100+r.pieces[key].stars*5+Number(r.field.includes(key));
 const ordered=rosterKeys(r).sort((a,b)=>priority(b)-priority(a));
 for(const key of ordered){const hero=r.pieces[key].hero;if(!seen.has(hero)){chosen.push(key);seen.add(hero)}}
 const field=[...chosen,...ordered.filter(k=>!chosen.includes(k))].slice(0,slotLimit(r));
 const bench=[...r.bench,...fieldKeys(r)].filter(k=>k&&!field.includes(k));
 r.field=Array(9).fill(null);field.forEach((k,i)=>r.field[i]=k);
 r.bench=Array(Math.max(benchSize,bench.length)).fill(null);bench.forEach((k,i)=>{r.bench[i]=k;delete r.formation[k]});
 for(const t of goals)delete r.crystals[t];
 for(const t of goals){
  const key=field.find(k=>canEquip(r,t,k));
  if(key)r.crystals[t]=key;
 }
}
function recruitOffers(r,opening=false,random=Math.random){
 const cap=r.act?5:r.depth<2?2:r.depth<4?3:r.depth<7?4:5;
 const roster=worldPack(r.world).roster;
 const eligible=roster.filter(u=>u.cost<=cap);
 const pick=list=>list[Math.floor(random()*list.length)];
 const bag=eligible.length?eligible:roster;
 const shelf=[];
 if(r.act===2&&r.legendary&&characters[r.legendary]?.cost===5)shelf.push(r.legendary);
 if(opening){
  for(const melee of [true,false])shelf.push(pick(roster.filter(u=>u.cost===1&&(u.stats[9]===1)===melee)).id);
 }
 for(const t of plans(r)){
  const candidates=bag.filter(u=>hasNative(u,t)&&!shelf.includes(u.id));
  const unseen=candidates.filter(u=>!Object.values(r.pieces).some(p=>p.hero===u.id));
  if(candidates.length)shelf.push(pick(unseen.length?unseen:candidates).id);
 }
 while(shelf.length<4){
  const roll=random(),cost=Math.min(cap,1+balance.shopCostCDF.findIndex(limit=>roll<limit));
  const priced=bag.filter(u=>u.cost===cost);shelf.push(pick(priced.length?priced:bag).id);
 }
 return shelf;
}
function newExpedition(world='original'){
 const r={version:5,chartVersion:2,act:0,depth:0,seed:Math.floor(Math.random()*0x100000000),trail:[],history:[],phase:'recruit',returnTo:'route',
  world,commander:'snowball',nextCommand:0,winChain:0,cards:[],gold:balance.openingGold,hp:balance.hp,exp:0,nextPiece:0,pieces:{},field:Array(9).fill(null),bench:Array(benchSize).fill(null),formation:{},gear:[],crystals:{},bag:[],patrolWins:0,focus:[null,null],masks:[],streak:0,chest:0,stock:[]};
 r.offers=recruitOffers(r,true);return r;
}
function rewardGold(r,n){
 if(n.kind==='boss')return r.act<acts.length-1?8+4*r.act:0;
 const bonus=n.kind==='elite'?4:n.risk==='dangerous'?2:n.risk==='sheltered'?-1:0;
 return balance.acts[r.act].reward+bonus;
}
function nextFloor(r,shopping){
 r.depth++;r.phase=shopping?'recruit':'route';r.returnTo='route';r.stock=[];r.offers=recruitOffers(r);
}
function crossToClockworks(r){
 if(r.phase!=='crossing'||r.act>=acts.length-1)return;
 r.patrolWins=0;
 r.history.push([...r.trail]);r.act++;r.depth=0;r.trail=[];r.phase='recruit';r.returnTo='route';r.stock=[];r.offers=recruitOffers(r);
}
function migratePieces(old){
 if(![1,2,3].includes(old?.version)||!Array.isArray(old.owned)||!old.owned.every(id=>characters[id]))return null;
 const r=newExpedition();
 if(old.version===3){
  for(const k of ['seed','act','depth','phase','returnTo','trail','history','focus','masks','maskPick','gateTime','streak','chest','stock','legacySlots','freeRerolls'])if(old[k]!==undefined)r[k]=old[k];
 }else{
  r.depth=Math.max(0,Math.min(6,(old.depth||0)*3));r.trail=Array(r.depth).fill(1);
  r.legacySlots=Math.min(6,(old.active||old.owned).length);r.phase=old.phase==='loss'?'loss':'recruit';
  if(old.phase==='win'){r.phase='crossing';r.depth=preBossFloors;r.trail=Array(preBossFloors+1).fill(1)}
 }
 delete r.exp;restoreProgression(r);r.gold=old.gold??r.gold;r.gear=old.gear||[];
 const main={};
 for(const hero of old.owned){
  const stars=old.ranks?.[hero]||1;main[hero]=mintPiece(r,hero,stars);
  // The previous counter included the owned one-star actor itself.
  if(stars===1&&old.copies?.[hero]===2)mintPiece(r,hero);
 }
 (old.active||old.owned).slice(0,slotLimit(r)).forEach((id,i)=>{
  if(main[id]){r.field[i]=main[id];if(old.formation?.[id])r.formation[main[id]]=old.formation[id]}
 });
 const spares=rosterKeys(r).filter(k=>!r.field.includes(k));
 r.bench=Array(Math.max(benchSize,spares.length)).fill(null);spares.forEach((k,i)=>r.bench[i]=k);
 for(const [trait,id] of Object.entries(old.crystals||{}))if(main[id])r.crystals[trait]=main[id];
 r.offers=old.offers?.length===4?[...old.offers]:recruitOffers(r,!hasCrew(r));
 if(!hasCrew(r)&&!r.offers.some(id=>id&&characters[id].cost<=r.gold)){r.gold=Math.max(1,r.gold);r.offers=recruitOffers(r,true)}
 return r;
}
