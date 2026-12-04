// Fixed 0.1-second steps keep the same formation reproducible at either playback speed.
const trialCrew=['brindle','mara','toll','rook'];
const boardCols=10,boardRows=10,frontRow=5,backRow=boardRows-1;
const canDeployAt=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<boardCols&&y>=frontRow&&y<=backRow;
const directlyAhead=(unit,other)=>other.x===unit.x&&other.y===unit.y-1;
const centerColumns=Array.from({length:boardCols},(_,x)=>x).sort((a,b)=>Math.abs(a-(boardCols-1)/2)-Math.abs(b-(boardCols-1)/2));
const basePositions={brindle:[4,5],mara:[3,8],toll:[3,9],rook:[6,9]};
const bossBook={'iron-ram':{name:'Iron Ram',hp:5150,atk:175,armor:30,mr:20,period:1.4,range:1},'glass-moth':{name:'Glass Moth',hp:4250,atk:160,armor:13,mr:32,period:1.35,range:2}};
const distance=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
// A performance begins when a fighter commits to an action. Damage lands on its contact beat.
const techniques = {
  // Motion, ink, wind-up, reach in board pixels, lift, torso bend, recovery.
  brindle: ['bash','#e4cc98',.36,88,6,18,.34], pip: ['foil','#f3dab6',.23,109,16,27,.30],
  vesper: ['ribbon','#e86783',.27,78,17,34,.34], mara: ['thread','#e5aa6b',.32,12,9,-17,.33],
  lark: ['fletching','#df7c8d',.30,14,7,-15,.27], wick: ['round','#e6bc68',.24,16,3,-22,.32],
  cinch: ['coil','#e7bb69',.22,97,9,26,.25], mora: ['sand','#d68f88',.33,68,5,20,.35],
  halden: ['dial','#f6cd76',.38,10,14,-13,.36], cog: ['piston','#e6ba76',.40,82,7,17,.37],
  nib: ['chalk','#f3ecce',.27,13,6,-17,.30], kei: ['door','#6bdec8',.20,109,23,30,.28],
  seam: ['rift','#63c5b7',.32,86,6,29,.31], umber: ['ink','#70ccba',.32,22,12,-21,.33],
  oriel: ['gate','#d5b58a',.42,91,10,20,.36], fen: ['harpoon','#8fd8e3',.32,25,10,20,.35],
  oarlock: ['oar','#d3b48a',.36,98,9,30,.31], edda: ['tide','#83c8d5',.32,77,13,23,.32],
  wisp: ['flame','#abedeb',.26,20,21,-18,.32], toll: ['bell','#e1b978',.38,78,11,22,.38],
  rook: ['rifle','#ffe297',.22,16,3,-25,.26], sabra: ['sabre','#ffaf95',.24,108,22,26,.30],
  minnow: ['hook','#e69b90',.21,96,15,33,.27], ledger: ['slip','#e3b2a2',.29,18,11,-16,.28],
  lockbox: ['vault','#b8c6af',.41,80,5,17,.40],
  'iron-ram':['ram','#f5a16b',.46,112,12,18,.44], 'glass-moth':['glass','#bed9f5',.32,25,25,-22,.37]
};
const roles = ['Marksman','Bastion','Arcanist','Duelist','Reaver'];
const roleText = {
 Marksman:'Attack speed for all allies, with a larger bonus for Marksmen.',
 Bastion:'Health, defenses and an opening shield for the crew, stronger on Bastions.',
 Arcanist:'Magic attack for all allies, with a larger bonus for Arcanists.',
 Duelist:'Attack and critical chance for all allies, especially Duelists.',
 Reaver:'Attacks and spells heal their caster for a share of damage dealt, especially for Reavers.'
};
function crewUnit(id,pos,stars=1,extraTrait,key=id){
 const row=allHeroes[id],s=row.stats,rank=stars-1;
 // Continue each hero's authored one-to-two-star growth for later promotions.
 const stat=i=>rank===0?s[i]:Math.round(s[i+1]*(s[i+1]/s[i])**(rank-1));
 return {id,key,stars,name:row.name,x:pos[0],y:pos[1],hp:stat(0),maxHP:stat(0),atk:stat(2),mag:stat(4),
  armor:s[6],mr:s[7],as:s[8],range:s[9],mana:s[10],cap:s[11],rank,roles:[...new Set([row.role,roles.includes(roleFamily(extraTrait))?extraTrait:null].filter(Boolean))],factions:[...new Set([row.faction,extraTrait&&!roles.includes(roleFamily(extraTrait))?extraTrait:null].filter(Boolean))],
  shields:{},basics:0,crit:.10,drain:0,mark:null,hopAt:-100,next:.45,echo:false,healAt:-Infinity,
  facing:1,moveAt:.1,wounds:[],gearStep:0};
}
function roleCounts(units){
 const groups={};for(const u of units)for(const role of u.roles)(groups[role]||=new Set()).add(u.id);
 return Object.fromEntries(Object.entries(groups).map(([role,heroes])=>[role,heroes.size]));
}
function applyRoleStats(units){
 const counts=Object.fromEntries(Object.entries(roleCounts(units)).map(([r,n])=>[roleFamily(r),n]));
 for(const u of units){
  const tier=role=>[0,1,2,4][Math.min(3,Math.floor((counts[role]||0)/2))];
  const bonus=(role,crew,member)=>tier(role)*(u.roles.some(r=>roleFamily(r)===role)?member:crew);
  u.as*=1+bonus('Marksman',.1,.4); u.mag*=1+bonus('Arcanist',.08,.25);
  u.atk*=1+bonus('Duelist',.05,.15); u.crit+=bonus('Duelist',.03,.10);
  u.drain+=bonus('Reaver',.03,.10);
  const factor=1+bonus('Bastion',.05,.15); u.maxHP=u.hp=Math.round(u.hp*factor);u.armor*=factor;u.mr*=factor;
  if(tier('Bastion'))u.shields.opening={value:u.hp*bonus('Bastion',.02,.06),until:6};
 }
}
function enemyFormation(ids,totalHP,totalAttack,period,armorBonus=0){
 const lines=[0,0];
 const specs=ids.map(id=>bossBook[id]||allHeroes[id]);
 const ranges=specs.map(v=>v.stats?v.stats[9]:v.range);
 const weights=ranges.map(range=>range===1?1.18:.86),total=weights.reduce((a,b)=>a+b,0);
 return ids.map((id,i)=>{
  const v=specs[i],range=ranges[i],line=range===1?0:1,index=lines[line]++;
  const x=centerColumns[index%boardCols],y=(line?1:frontRow-2)+Math.floor(index/boardCols);
  const hp=Math.round(totalHP*weights[i]/total);
  return {id,key:'enemy-'+i,enemy:true,name:v.name,role:v.role,hp,maxHP:hp,atk:Math.round(totalAttack/ids.length*(line?1.08:.94)),
   armor:(v.stats?v.stats[6]:v.armor)+armorBonus,mr:(v.stats?v.stats[7]:v.mr)+armorBonus,
   period,range,x,y,originX:x,originY:y,facing:-1,next:.75+i*.08,moveAt:.2,attacks:0};
 });
}
const finalSquads={
 'iron-ram':['iron-ram','brindle','pip','rook','mara','fen'],
 'glass-moth':['glass-moth','cog','sabra','oriel','seam','wick','halden','ledger','lark']
};
finalSquads.lockbox=['lockbox','oriel','halden','edda','lark','sabra','seam','toll','rook','mara'];
const squadNames={lockbox:'The Gilded Company','iron-ram':'Iron Ram Company','glass-moth':'Glass Moth Guard'};
function newTrial(pos,star,bossID){
 const units=trialCrew.map(id=>crewUnit(id,pos[id],star&&id==='mara'?2:1)),b=bossBook[bossID];applyRoleStats(units);
 const enemies=enemyFormation(finalSquads[bossID].slice(0,4),b.hp,b.atk*1.35,b.period);
 return {units,enemies,title:squadNames[bossID],t:0,tick:0,roll:7133,hatch:0,shots:0,events:[],queue:[],done:'',on:false};
}
function event(s,kind,actor,target,text=''){s.events.push({kind,actor,target,text,t:s.t})}
function unitByKey(s,key){return s.units.find(u=>u.key===key)||s.enemies.find(u=>u.key===key)}
function nearestEnemy(s,u){
 const opponents=u.enemy?s.units:s.enemies;
 if(u.tauntUntil>s.t&&u.taunt?.hp)return u.taunt;
 if(s.animalTiers?.Felines&&u.factions?.includes('Felines')){
  const prey=opponents.filter(v=>v.hp&&distance(u,v)<=u.range).sort((a,b)=>a.hp/a.maxHP-b.hp/b.maxHP);
  if(prey.length)return prey[0];
 }
 let nearest,score=Infinity;
 for(const v of opponents)if(v.hp>0){
  const d=distance(u,v)*10+Math.abs(u.x-v.x);
  if(d<score){nearest=v;score=d}
 }
 return nearest;
}
function random(s){s.roll=(Math.imul(s.roll,1664525)+1013904223)>>>0;return s.roll/4294967296}
function heal(u,value){if(u&&u.hp>0)u.hp=Math.min(u.maxHP,u.hp+value)}
function wounded(s){return s.units.filter(u=>u.hp>0).sort((a,b)=>a.hp/a.maxHP-b.hp/b.maxHP)[0]}
function addShield(s,u,key,value,duration){if(u)u.shields[key]={value:Math.max(value,u.shields[key]?.value||0),until:s.t+duration}}
function alliedHit(s,u,b,raw,magic=false){
 if(!b?.hp)return 0;
 const before=b.hp;b.hp=Math.max(0,b.hp-raw*100/(100+(magic?b.mr:b.armor)));
 const dealt=before-b.hp;heal(u,u.drain*dealt);if(u.id==='minnow'&&before<b.maxHP/2&&!u.pick){u.pick=true;u.mana=Math.min(u.cap,u.mana+(u.rank?10:6))}
 if(!b.hp&&u.id==='rex')heal(u,.22*u.maxHP);
 return dealt;
}
const neighbors=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function openTile(s,x,y,mover){
 return x>=0&&x<boardCols&&y>=0&&y<boardRows&&![...s.units,...s.enemies].some(v=>v!==mover&&v.hp>0&&v.x===x&&v.y===y);
}
function approach(s,u,target,range){
 const queue=[{x:u.x,y:u.y,first:null}],visited=new Set([u.x+','+u.y]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i];
  for(const d of [...neighbors].sort((a,b)=>(Math.abs(p.x+a[0]-target.x)+Math.abs(p.y+a[1]-target.y))-(Math.abs(p.x+b[0]-target.x)+Math.abs(p.y+b[1]-target.y)))){
   const x=p.x+d[0],y=p.y+d[1],key=x+','+y;
   if(visited.has(key)||!openTile(s,x,y,u))continue;
   const next={x,y,first:p.first||{x,y}};if(distance(next,target)<=range)return next.first;
   visited.add(key);queue.push(next);
  }
 }
}
function movePiece(s,u,p,duration=.47){
 if(!p||p.x===u.x&&p.y===u.y)return false;
 const old={x:u.x,y:u.y};u.walk={from:old,start:s.t,end:s.t+duration};u.facing=Math.sign(p.x-u.x)||u.facing;
 Object.assign(u,p);u.moveAt=s.t+duration+.06;u.hopAt=s.t;
 if(u.enemy&&s.trap&&s.trap.until>=s.t&&u.x===s.trap.x&&u.y===s.trap.y){alliedHit(s,s.trap.owner,u,s.trap.power,true);s.trap=null}
 return true;
}
function adjacent(s,u,b){
 return neighbors.map(([dx,dy])=>({x:b.x+dx,y:b.y+dy})).filter(p=>openTile(s,p.x,p.y,u))
  .sort((a,c)=>distance(a,u)-distance(c,u)||Math.abs(a.y-u.y)-Math.abs(c.y-u.y))[0];
}
function aim(s,u,d,type='basic'){
 const p=techniques[u.id],foe=u.enemy,reach=type==='cast'?.40:p[2];
 u.facing=Math.sign(d.x-u.x)||u.facing||1;
 u.pose={type,start:s.t,contact:s.t+reach,end:s.t+reach+p[6],target:{x:d.x,y:d.y}};
 u.pending={type,at:u.pose.contact,target:d.key};
 u.next=s.t+Math.max(reach+.18,foe?u.period:1/((u.id==='horse'&&s.units.some(v=>v!==u&&v.hp&&distance(u,v)<=1)?1.22:1)*u.as*(u.tempo>s.t?(u.rank?1.24:1.15):1)));
}
function summon(s,u,kind,index,power,target){
 s.queue.push({at:s.t+.12+index*.24,kind,owner:u,power,target});
}
function arrive(s,q){
 const u=q.owner,b=q.target?.hp?q.target:nearestEnemy(s,u);if(!b)return;
 if(q.kind==='bite'){alliedHit(s,u,b,q.power,true);b.hitAt=s.t;return}
 if(q.kind==='shadeTick'){alliedHit(s,u,b,q.power,true);event(s,'shadehit',u.key,b.key);return}
 const hatch=q.kind==='hatch';if(hatch)s.hatch++;
 event(s,q.kind,u.key,b.key);if(hatch)s.queue.push({at:s.t+.42,kind:'bite',owner:u,target:b,power:q.power});
 if(!hatch)for(let n=1;n<=4;n++)s.queue.push({at:s.t+n,kind:'shadeTick',owner:u,target:b,power:q.power});
 for(const nurse of s.units.filter(v=>v.id==='mara'&&v.hp>0&&s.t-v.healAt>=1)){heal(wounded(s),(nurse.rank?.55:.35)*nurse.mag);nurse.healAt=s.t}
 for(const rook of s.units.filter(v=>v.id==='rook'&&v.hp>0)){
  const target=b.hp?b:nearestEnemy(s,rook);if(!target)break;
  s.shots++;alliedHit(s,rook,target,(rook.rank?.55:.35)*rook.atk);rook.recoilAt=s.t;event(s,'cover',rook.key,target.key);
 }
}
function receive(s,u,raw,magic){
 if(!magic&&u.dodgeUntil>s.t){u.dodgeUntil=0;return 0}
 const first=u.wounds.length===0,armor=u.armor+(u.id==='brindle'&&Object.values(u.shields).some(sh=>sh.value>0)?(u.rank?20:12):0);
 let dmg=Math.max(0,raw*100/(100+(magic?u.mr:armor))-(u.id==='cog'&&first?(u.rank?30:18):0));
 if(u.id==='trike'&&u.hp>u.maxHP*.5)dmg*=.8;
 if(u.id==='turtle'&&u.wounds.length%3===0)dmg*=.78;
 for(const sh of Object.values(u.shields)){const absorbed=Math.min(sh.value,dmg);sh.value-=absorbed;dmg-=absorbed}
 const porter=s.units.find(v=>v.id==='lockbox'&&v!==u&&v.hp>0&&directlyAhead(u,v));
 if(porter){const share=dmg*(porter.rank?.2:.12);porter.hp=Math.max(0,porter.hp-share);dmg-=share}
 const lost=Math.min(u.hp,dmg);
 u.hp=Math.max(0,u.hp-dmg);u.wounds.push({t:s.t,value:dmg});u.hitAt=s.t;
 if(animals[u.id])animalWounds(s,u);
 if(u.id==='mora'&&u.hp<u.maxHP*.5&&!u.overdraft){u.overdraft=true;u.vampUntil=s.t+4}
 if(u.hp===0){event(s,'out',u.key,u.key,u.name+' falls.');for(const ally of s.units.filter(a=>a.hp>0)){
  if(ally.id==='fen')ally.harpoons=Math.min(2,(ally.harpoons||0)+1);
  if(ally.id==='edda'){heal(ally,ally.maxHP*(ally.rank?.16:.1));ally.mana=Math.min(ally.cap,ally.mana+6)}
 }}
 return lost;
}
function dispatchCast(s,u,b,strength=1,skillId=u.id){
 const amount=(lo,hi)=>strength*(u.rank?hi:lo),phys=(lo,hi)=>alliedHit(s,u,b,amount(lo,hi)*u.atk),
 magic=(lo,hi)=>alliedHit(s,u,b,amount(lo,hi)*u.mag,true),front=s.units.find(v=>v.hp>0&&directlyAhead(u,v));
 event(s,'cast',u.key,b.key,u.name+' · '+allHeroes[skillId].active);
 if(animals[skillId])return animalCast(s,u,b,animals[skillId],strength);
 switch(skillId){
  case 'brindle':addShield(s,u,'wall',amount(1.4,2.05)*u.mag,4);break;
  case 'toll':for(const v of [u,front].filter(Boolean))addShield(s,v,'bell',amount(1.05,1.5)*u.mag,3);break;
  case 'mara':{let count=u.rank?3:2;event(s,'hive',u.key,b.key,'The hive releases '+count+' beetles.');for(let n=0;n<count;n++)summon(s,u,'hatch',n,.9*u.mag*strength,b);break}
  case 'rook':phys(1.45,1.95);break;
  case 'wisp':{const v=wounded(s);heal(v,amount(1.35,1.85)*u.mag);event(s,'heal',u.key,v.key);break}
  case 'wick':u.mark={target:b,end:s.t+2,damage:0,power:strength};break;
  case 'pip':case 'kei':case 'sabra':{
   const spot=adjacent(s,u,b);if(spot&&movePiece(s,u,spot,.2)&&skillId==='kei')addShield(s,u,'door',amount(.7,1.1)*u.mag,3);
   if(skillId==='sabra'){phys(1.95,2.55);alliedHit(s,u,b,Math.min(1.5*u.atk,.1*(b.maxHP-b.hp))*strength)}
   else if(skillId==='kei')phys(1.75,2.3);else phys(1.45,1.90);break}
  case 'lark':phys(1.6,2.15);b.rootUntil=s.t+1.5*strength;break;
  case 'vesper':magic(1.45,1.95);break;
  case 'cinch':for(let i=0;i<(u.rank?4:3);i++)s.queue.push({kind:'cut',at:s.t+i*.13,owner:u,target:b,power:u.atk*.7*strength});break;
  case 'mora':phys(1.25,1.60);addShield(s,u,'arrears',amount(.35,.5)*u.wounds.filter(w=>w.t>=s.t-4).reduce((v,w)=>v+w.value,0),4);break;
  case 'halden':b.stun=s.t+amount(1.4,2);s.queue.push({kind:'chime',owner:u,target:b,at:b.stun,power:amount(1.45,1.9)*u.mag+(s.t>=8&&!u.chimed?amount(.75,1.15)*u.mag:0)});if(s.t>=8)u.chimed=true;break;
  case 'cog':if(distance(u,b)<=2){b.taunt=u;b.tauntUntil=s.t+amount(1.5,2.2)}addShield(s,u,'steam',amount(.85,1.25)*u.mag,3);break;
  case 'nib':phys(1.2,1.6);break;
  case 'seam':heal(u,.2*magic(1.5,2));break;
  case 'umber':{const boost=b.x!==b.originX||b.y!==b.originY?(u.rank?1.25:1.15):1;magic(1.35*boost,1.8*boost);s.trap={owner:u,x:b.x,y:b.y,until:s.t+4,power:.65*u.mag*strength};break}
  case 'oriel':{const p=adjacent(s,b,u);if(p)movePiece(s,b,p,.2);magic(1.5,1.9);b.stun=s.t+strength;break}
  case 'fen':phys(1.8,2.35);if(!b.hp)heal(wounded(s),.8*u.mag*strength);break;
  case 'oarlock':{phys(1.55,2.05);const x=b.x+Math.sign(b.x-u.x),y=b.y+Math.sign(b.y-u.y);if(openTile(s,x,y,b))movePiece(s,b,{x,y},.23);break}
  case 'edda':{const n=Math.min(u.rank?3:2,1+s.units.filter(v=>!v.hp).length);for(let i=0;i<n;i++)summon(s,u,'shade',i,.45*u.mag*strength,b);break}
  case 'minnow':heal(u,.30*phys(1.25,1.65));break;
  case 'ledger':u.tag={target:b,end:s.t+3,hits:new Set(),power:strength};break;
  case 'lockbox':{const v=wounded(s);addShield(s,v,'policy',amount(1.5,2.1)*u.mag,4);event(s,'shield',u.key,v.key);break}
 }
}
function resolveBasic(s,u,t,impact=false){
 if(!t?.hp||(u.range===1&&distance(u,t)>1))return;
 if(u.range>1&&!impact){event(s,u.enemy?'enemy':'basic',u.key,t.key);s.queue.push({kind:'projectile',owner:u,target:t,at:s.t+.20});return}
 if(u.enemy){u.attacks++;const heavy=u.attacks%4===0;const lost=receive(s,t,u.atk*(heavy?1.65:1),u.id==='glass-moth');
  if(lost&&t.id==='crab')alliedHit(s,t,u,.18*lost);
  if(lost&&t.equipment?.includes('plate'))alliedHit(s,t,u,.30*lost);
  if(!impact)event(s,'enemy',u.key,t.key,heavy?u.name+' lands a heavy hit.':'');return}
 let power=u.atk*(random(s)<u.crit?1.5:1);
 if(u.id==='oarlock'||(u.id==='lark'&&(t.stun>s.t||t.rootUntil>s.t)))power+=u.atk*(u.rank?.4:.25);
 if(u.id==='pip'&&s.t-u.hopAt<=3&&!(u.fancyAt>s.t)){power+=u.atk*(u.rank?.3:.18);u.fancyAt=s.t+3;u.hopAt=-100}
 if(animals[u.id])power*=animalBasicFactor(s,u,t);
 if(t.exposed){power+=t.exposed;t.exposed=0}
 const dealt=alliedHit(s,u,t,power);if(u.vampUntil>s.t)heal(u,dealt*(u.rank?.24:.15));if(u.mark?.target===t)u.mark.damage+=dealt;
 if(u.equipment?.includes('whalehook'))alliedHit(s,u,t,.03*t.maxHP);
 if(u.equipment?.includes('quill'))alliedHit(s,u,t,.40*u.mag,true);
 if(u.id==='wisp'&&!u.basics)alliedHit(s,u,t,(u.rank?.75:.45)*u.mag,true);
 if(u.id==='fen'&&u.harpoons>0){alliedHit(s,u,t,(u.rank?1:.65)*u.atk);u.harpoons--}
 u.basics++;if(animals[u.id])animalFollowup(s,u,t);if(u.id==='cinch'&&u.basics%3===0)u.tempo=s.t+4;
 for(const agent of s.units)if(agent.tag?.target===t)agent.tag.hits.add(u.key);
 u.mana=Math.min(u.cap,u.mana+8+(u.equipment?.includes('spindle')?5:0));t.hitAt=s.t;if(!impact)event(s,'basic',u.key,t.key);
}
function advanceTrial(s){
 if(s.done)return;s.events=[];s.t=++s.tick/10;
 factionTick(s);
 const due=s.queue.filter(q=>q.at<=s.t);s.queue=s.queue.filter(q=>q.at>s.t);
 for(const q of due){
  if(q.kind==='borrow'){
   const b=nearestEnemy(s,q.owner);if(b&&q.owner.hp&&distance(q.owner,b)<=q.owner.range)resolveBasic(s,q.owner,b);
  }else if(q.kind==='projectile')resolveBasic(s,q.owner,q.target,true);
  else if(q.kind==='chime'||q.kind==='cut'){
   if(q.target.hp){alliedHit(s,q.owner,q.target,q.power,q.kind==='chime');event(s,'basic',q.owner.key,q.target.key)}
  }else arrive(s,q);
 }
 for(const u of [...s.units,...s.enemies]){
  if(u.departAt<=s.t)u.hp=0;
  if(!u.hp)continue;
  const foe=u.enemy;
  if(!foe){
   if(s.tick%10===0&&u.equipment?.includes('helm'))heal(u,u.maxHP*.02);
   for(const [key,sh] of Object.entries(u.shields))if(sh.until<=s.t){if(key==='policy')heal(u,.5*sh.value);delete u.shields[key]}
   if(u.mark&&u.mark.end<=s.t){alliedHit(s,u,u.mark.target,(u.atk+(u.rank?.5:.3)*u.mark.damage)*u.mark.power);u.mark=null}
   if(u.tag&&u.tag.end<=s.t){const tag=u.tag;alliedHit(s,u,tag.target,tag.power*u.mag*((u.rank?1.75:1.3)+(u.rank?.5:.35)*Math.min(3,tag.hits.size)),true);u.tag=null}
   u.mana=Math.min(u.cap,u.mana+.4);
   if(u.backBeat&&Math.floor(s.t/5)>u.gearStep){u.gearStep++;u.as=u.startAS*(1+.05*u.gearStep);event(s,'tempo',u.key,u.key,u.name+' · back-row speed +'+u.gearStep*5+'%')}
  }
  if(foe&&u.stun>s.t){u.pending=null;continue}
  if(u.pending&&u.pending.at<=s.t){const act=u.pending,t=unitByKey(s,act.target);u.pending=null;
   if(t?.hp>0){if(act.type==='cast'){dispatchCast(s,u,t);if(u.mask&&t.hp){const mask=u.mask;u.mask=null;dispatchCast(s,u,t,1,mask)}const toll=s.units.find(a=>a.id==='toll'&&a.hp>0&&!a.echo&&a.link===u.key);
     if(toll&&t.hp>0){toll.echo=true;event(s,'echo',toll.key,u.key,'Second Ring repeats '+u.name+'’s cast.');dispatchCast(s,u,t,toll.rank?.5:.35)}
    }else resolveBasic(s,u,t)}
  }
  if(u.pending||u.walk?.end>s.t||u.pose?.end>s.t)continue;
  const target=nearestEnemy(s,u);
  if(!target)continue;
  const permitsFar=!foe&&['mara','brindle','wisp','toll','lockbox','halden','edda'].includes(u.id);
  if(!foe&&u.mana>=u.cap&&(permitsFar||distance(u,target)<=u.range)){u.mana=0;aim(s,u,target,'cast');continue}
  if(distance(u,target)>u.range){if(u.moveAt<=s.t&&!(foe&&u.rootUntil>s.t)){const p=approach(s,u,target,u.range);if(!movePiece(s,u,p))u.moveAt=s.t+.22}continue}
  if(s.t>=u.next){
   if(u.borrowed){s.queue.push({kind:'borrow',owner:u,at:s.t+.12},{kind:'borrow',owner:u,at:s.t+.28});u.borrowed=0;u.debt=2}
   if(u.debt){u.debt--;u.next=s.t+1/u.as}else aim(s,u,target);
  }
 }
 factionTick(s);
 if(s.enemies.every(v=>!v.hp))s.done='Victory';else if(s.units.every(u=>!u.hp)||s.t>=90)s.done='Defeat';
 if(s.done)event(s,'end','','',s.done==='Victory'?'Enemy squad defeated.':'The crew withdraws.');
}
function bindFormation(s,metronome){
 for(const u of s.units){u.startAS=u.as;u.backBeat=!!metronome&&u.y===backRow;
  if(u.id==='toll')u.link=s.units.find(v=>directlyAhead(u,v))?.key;
 }
}

const factionEffects={
 'Mask Troupe':'At 2/4/6, one actor borrows a passed-over patrol skill, keeps a second mask to choose from, then two actors perform a borrowed skill.',
 'Borrowed Hour':'At 2/4/6, the first 1/2/3 clockworkers borrow two opening attacks each. Their next two regular attacks repay the time.',
 'Gatepainters':'At 2/4/6, a painter swaps places with a partner at 3 seconds, can set the swap time, then a second pair also swaps.',
 'Lantern Ferrymen':'At 2/4/6, a fallen ferryman calls a reserve for five seconds, then for the whole fight, then two ferrymen can call different reserves.',
 'Greyharbor Bookmakers':'Win with 2/4/6 bookmakers to grow a gold pot. Bank it between fights or risk it for a larger payout on the next win.'
};
function factionFormation(s,r){
 const counts=formationCounts(r),members=t=>s.units.filter(u=>u.factions.includes(t));
 const tier=t=>Math.min(3,Math.floor((counts[t]||0)/2));
 s.fieldCounts=counts;
 if(r.world==='animal'){
  s.animalTiers=Object.fromEntries(animalFactions.map(f=>[f,tier(f)]));
  for(const u of s.units){u.huntAttack=u.atk;u.startAS=u.as}
  return;
 }
 const masks=members('Mask Troupe'),maskTier=tier('Mask Troupe');
 if(maskTier&&r.masks.length){
  const available=maskTier===1?r.masks.slice(-1):r.masks;
  const first=available.includes(r.maskPick)?r.maskPick:available.at(-1);
  masks[0].mask=first;if(maskTier===3&&available.length>1)masks[1].mask=available.find(id=>id!==first);
 }
 members('Borrowed Hour').slice(0,tier('Borrowed Hour')).forEach(u=>{u.borrowed=2});
 const painters=members('Gatepainters'),gateTier=tier('Gatepainters');
 if(gateTier){
  const used=new Set();s.gates=[];
  for(let i=0;i<(gateTier===3?2:1);i++){
   const a=painters.find(u=>!used.has(u));if(!a)break;used.add(a);
   const b=[...s.units].reverse().find(v=>!used.has(v));if(!b)break;used.add(b);s.gates.push([a,b]);
  }
  s.gateTime=gateTier>=2?(r.gateTime??3):3;
 }
 const ferries=members('Lantern Ferrymen'),ferryTier=tier('Lantern Ferrymen');
 const reserves=r.bench.filter(Boolean);
 if(ferryTier)s.ferries=ferries.slice(0,ferryTier===3?2:1).map((bearer,i)=>({bearer,id:reserves[i],roster:r,expires:ferryTier===1})).filter(v=>v.id);
 s.bookieTier=tier('Greyharbor Bookmakers');
}
function factionTick(s){
 if(s.animalTiers)animalTick(s);
 if(s.gates&&s.t>=s.gateTime){
  for(const [a,b] of s.gates)if(a.hp&&b.hp){
   const dest={x:a.x,y:a.y};movePiece(s,a,{x:b.x,y:b.y},.22);movePiece(s,b,dest,.22);
   event(s,'portal',a.key,b.key,'Painted passage');
  }
  s.gates=null;
 }
 for(const f of s.ferries||[])if(f.id&&!f.bearer.hp){
  const u=expeditionUnit(f.roster,f.id,[f.bearer.x,f.bearer.y]);u.startAS=u.as;
  if(f.expires)u.departAt=s.t+5;
  // If someone already moved into the fallen bearer's tile, use the closest open tile.
  if(!openTile(s,u.x,u.y,u)){
   const spots=[];for(let x=0;x<boardCols;x++)for(let y=0;y<boardRows;y++)if(openTile(s,x,y,u))spots.push({x,y});
   spots.sort((a,b)=>distance(a,u)-distance(b,u));if(!spots.length)continue;Object.assign(u,spots[0]);
  }
  f.id=null;s.units.push(u);event(s,'ring',u.key,u.key,'Reserve arrives');
 }
}
