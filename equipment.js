// Percent bonuses from copies add together. Each named passive triggers once per hero.
const equipmentBook = {
 whalehook: {name:'Whalehook',family:'Physical',mark:'⚓',stats:{as:.10},
  text:'+10% attack speed. Basic hits deal extra physical damage equal to 3% of the target’s maximum health.'},
 foil: {name:'Gilt Foil',family:'Physical',mark:'⚔',stats:{atk:.25,crit:.15},
  text:'+25% attack and +15 percentage points of critical chance.'},
 sash: {name:'Red Sash',family:'Physical',mark:'❖',stats:{atk:.15,drain:.15},
  text:'+15% attack. Heal for an additional 15% of damage dealt.'},
 lens: {name:'Tideglass Lens',family:'Magic',mark:'◉',stats:{mag:.25},
  text:'+25% magic power. Start battle with an extra 35% of maximum mana.'},
 quill: {name:'Storm Quill',family:'Magic',mark:'ϟ',stats:{mag:.20},
  text:'+20% magic power. Basic hits also deal magic damage equal to 40% of the bearer’s magic power.'},
 spindle: {name:'Coil Spindle',family:'Magic',mark:'✥',stats:{as:.15},
  text:'+15% attack speed. Each basic hit restores 5 extra mana.'},
 keel: {name:'Iron Keel',family:'Defense',mark:'⬟',stats:{hp:.25,armor:20,mr:15},
  text:'+25% maximum health, +20 armor and +15 magic resistance.'},
 helm: {name:'Harbor Helm',family:'Defense',mark:'✚',stats:{hp:.20},
  text:'+20% maximum health. Recover 2% of maximum health each second in battle.'},
 plate: {name:'Mirror Plate',family:'Defense',mark:'◈',stats:{armor:35},
  text:'+35 armor. Reflect 30% of health lost to an enemy basic hit back to the attacker as physical damage.'}
};
const equipmentSlots=3;
const emptyEquipment=()=>Array(equipmentSlots).fill(null);

function restoreEquipment(r){
 r.bag??=[];r.patrolWins??=0;
 for(const piece of Object.values(r.pieces))piece.equipment??=emptyEquipment();
}
function mergeEquipment(r,keep,spent){
 const retained=r.pieces[keep].equipment;
 for(const id of r.pieces[spent].equipment.filter(Boolean)){
  const empty=retained.indexOf(null);
  if(empty>=0)retained[empty]=id;else r.bag.push(id);
 }
}
// A null owner refers to the bag. Hero slots keep stable positions when emptied.
function changeEquipment(r,{from,slot,id},to,dest){
 if(!equipmentBook[id]||(!from&&!to)||(from&&from===to))return false;
 const source=from?r.pieces[from]?.equipment:r.bag;
 if(!Number.isInteger(slot)||source?.[slot]!==id)return false;
 const target=to?r.pieces[to]?.equipment:null;
 if(to&&(!target||!Number.isInteger(dest)||dest<0||dest>=equipmentSlots))return false;
 if(from)source[slot]=null;else source.splice(slot,1);
 if(target){
  if(target[dest])r.bag.push(target[dest]);
  target[dest]=id;
 }else r.bag.push(id);
 return true;
}
function expeditionUnit(r,key,pos){
 const piece=r.pieces[key],trait=Object.keys(r.crystals).find(t=>r.crystals[t]===key);
 const u=crewUnit(piece.hero,pos,piece.stars,trait,key);
 u.equipment=[...piece.equipment];
 const totals={hp:0,atk:0,mag:0,as:0,armor:0,mr:0,crit:0,drain:0};
 for(const id of u.equipment.filter(Boolean)){
  for(const [stat,bonus] of Object.entries(equipmentBook[id].stats))totals[stat]+=bonus;
 }
 u.maxHP=u.hp=Math.round(u.maxHP*(1+totals.hp));
 for(const stat of ['atk','mag','as'])u[stat]*=1+totals[stat];
 for(const stat of ['armor','mr','crit','drain'])u[stat]+=totals[stat];
 u.crit=Math.min(1,u.crit);
 if(u.equipment.includes('lens'))u.mana=Math.min(u.cap,u.mana+u.cap*.35);
 u.openingMana=u.mana;
 return u;
}
function dropsEquipment(r,n){
 return n.kind==='elite'||(n.kind==='boss'&&r.act===0)||(n.kind==='battle'&&(r.patrolWins||0)%3===0);
}
function equipmentChoices(r,n){
 const random=seededRoll(r.seed+Math.imul(1+r.act,15485863)+n.floor*7919+n.lane*239);
 return mixList(['Physical','Magic','Defense'].map(family=>{
  const ids=Object.keys(equipmentBook).filter(id=>equipmentBook[id].family===family);
  return ids[Math.floor(random()*ids.length)];
 }),random);
}
function claimEquipment(r,id){
 if(r.phase!=='armory'||!r.draft?.choices.includes(id))return false;
 r.bag.push(id);r.phase=r.draft.after;delete r.draft;
 return true;
}
