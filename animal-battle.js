// Simulation timings also drive the artist's wind-up, contact and recovery poses.
const animalActions=[
 ['coil',.20,66,17,31],['oar',.39,83,3,30],['harpoon',.32,15,12,-20],['ram',.42,88,5,23],['hook',.40,97,11,34],
 ['foil',.19,68,16,24],['door',.17,93,19,32],['thread',.26,20,14,-18],['bell',.37,82,13,24],['coil',.27,98,19,35],
 ['tide',.28,13,12,-16],['bash',.44,19,4,-10],['hook',.25,92,18,31],['dial',.33,21,13,-24],['bell',.48,18,17,-22],
 ['fletching',.18,12,14,-12],['sabre',.16,79,9,38],['thread',.34,12,6,-15],['harpoon',.35,19,5,-28],['coil',.34,70,4,30],
 ['door',.18,17,21,-12],['ram',.29,84,12,26],['oar',.33,79,7,21],['tide',.24,18,17,-25],['ram',.41,105,8,30]
];
const animalInks=['#edbe70','#f4a267','#7bd6df','#b9da79','#e7b181'];
animalRoster.forEach((u,i)=>{
 const [motion,wind,reach,lift,bend]=animalActions[i];
 techniques[u.id]=[motion,animalInks[Math.floor(i/5)],wind,reach,lift,bend,.18+wind*.50];
});
function animalCast(s,u,b,spec,strength){
 const scale=spec.power*strength*(1+.22*u.rank),phys=u.atk*scale,magic=u.mag*scale;
 const hit=(v,p,spell=false)=>{if(v?.hp){alliedHit(s,u,v,p,spell);v.hitAt=s.t}};
 const near=s.enemies.filter(v=>v.hp&&distance(v,b)<=1),other=near.find(v=>v!==b);
 const wasWounded=b.hp<b.maxHP;
 switch(spec.move){
 case 'leap':{const p=adjacent(s,u,b);if(p)movePiece(s,u,p,.27);hit(b,phys);
  if(u.id==='raptor')b.exposed=.28*u.atk;
  if(u.id==='cheetah')hit(other,.55*phys);
  if(u.id==='rabbit'){const ally=wounded(s);if(ally)ally.mana=Math.min(ally.cap,ally.mana+12)}
  break}
 case 'sweep':near.forEach(v=>hit(v,phys));
  if(u.id==='stego'&&near.length>1)addShield(s,u,'tailfan',(near.length-1)*u.mag*.45,4);
  if(u.id==='hog')heal(u,near.length*u.mag*.24);
  break;
 case 'chain':[b,...s.enemies.filter(v=>v!==b&&v.hp).sort((a,c)=>distance(b,a)-distance(b,c))].slice(0,3).forEach((v,i)=>hit(v,magic*.74**i,true));break;
 case 'charge':{hit(b,phys);const x=b.x+Math.sign(b.x-u.x),y=b.y+Math.sign(b.y-u.y);if(b.hp&&openTile(s,x,y,b))movePiece(s,b,{x,y},.28);
  else if(u.id==='goat')addShield(s,u,'switchback',u.mag*.8,4);
  if(u.id==='bull')near.filter(v=>v!==b).forEach(v=>hit(v,phys*.45));
  if(u.id==='trike')near.filter(v=>v!==b).forEach(v=>v.stun=s.t+.7);
  break}
 case 'execute':hit(b,phys*(1+.85*(1-b.hp/b.maxHP)));if(u.id==='shark'&&wasWounded)hit(other,phys*.45);break;
 case 'flurry':hit(b,.40*phys);
  s.queue.push({kind:'cut',owner:u,target:u.id==='mantis'&&other?other:b,at:s.t+.12,power:.38*phys},
   {kind:'cut',owner:u,target:b,at:s.t+.24,power:(u.id==='tiger'&&b.hp<b.maxHP/2?.68:.38)*phys});
  if(u.id==='cat')u.dodgeUntil=s.t+2;break;
 case 'snare':if(u.id==='leopard')movePiece(s,u,adjacent(s,u,b),.23);
  hit(b,magic,true);b.rootUntil=s.t+2;if(u.id==='spider'&&other)other.rootUntil=s.t+1;break;
 case 'rally':for(const v of s.units.filter(v=>v.hp&&distance(u,v)<=2)){addShield(s,v,'pride',magic,4);v.mana=Math.min(v.cap,v.mana+9);if(u.id==='horse')v.next=Math.max(s.t,v.next-.38)}break;
 case 'mend':{const v=wounded(s);heal(v,magic);addShield(s,v,'anemone',.45*magic,4);break}
 case 'ward':for(const v of [u,s.units.find(v=>v!==u&&v.hp&&distance(u,v)<=1)])addShield(s,v,'shell',magic,5);break;
 case 'wave':for(const v of s.enemies)hit(v,.60*magic,true);break;
 case 'sting':hit(b,(.7+(u.id==='scorpion'?.09*(b.venom?.stacks||0):0))*magic,true);
  for(let i=1;i<=3;i++)s.queue.push({kind:'chime',owner:u,target:u.id==='hornet'&&i===2&&other?other:b,at:s.t+i,power:.22*magic});break;
 case 'grip':hit(b,phys);b.stun=s.t+2;break;
 }
 if(u.id==='orca'){u.echoHit=true;hit(b,magic*.32,true)}
 if(u.id==='spino'){
  const far=s.units.filter(v=>v!==u&&v.hp).sort((a,c)=>distance(u,c)-distance(u,a))[0];
  if(far)far.mana=Math.min(far.cap,far.mana+12);
 }
}
function animalBasicFactor(s,u,t){
 const near=s.units.some(v=>v!==u&&v.hp&&distance(u,v)<=1);
 let factor=1;
 if(u.id==='raptor'&&near)factor+=.25;
 if(u.id==='tiger'&&!near)factor+=.35;
 if(u.id==='leopard'&&!u.basics)factor+=.75;
 if(u.id==='shark'&&t.hp<t.maxHP*.4)factor+=.40;
 if(u.id==='spider'&&t.rootUntil>s.t)factor+=.45;
 if(u.id==='bull'&&u.hp<u.maxHP*.5)factor+=.4;
 if(u.id==='orca'&&u.echoHit){factor++;u.echoHit=false}
 if(u.id==='mantis'&&u.walk&&u.lastSickle!==u.walk){factor+=.35;u.lastSickle=u.walk}
 const pride=s.animalTiers?.Felines;
 if(pride&&u.factions.includes('Felines')&&t.hp<t.maxHP*.5)factor+=[0,.15,.30,.50][pride];
 return factor;
}
function animalFollowup(s,u,t){
 if(u.id==='clownfish'&&u.basics%3===0)heal(wounded(s),.55*u.mag);
 if(u.id==='hornet'&&u.basics%3===0)u.mana=Math.min(u.cap,u.mana+8);
 if(u.id==='hog'&&u.basics%4===0)heal(u,u.maxHP*.12);
 if(u.id==='cheetah'&&u.basics<=5)u.as+=u.startAS*.04;
 if(u.id==='scorpion'&&u.basics<=10)u.armor+=2;
 if(u.id==='goat'&&u.walk&&!u.sureFoot){u.sureFoot=true;u.mana=Math.min(u.cap,u.mana+14)}
 const venom=s.animalTiers?.Arthropods;
 if(venom&&t.hp&&u.factions.includes('Arthropods'))t.venom={stacks:Math.min(venom*2,1+(t.venom?.stacks||0)),owner:u,until:s.t+4};
}
function animalWounds(s,u){
 if(u.id==='cat'&&!u.hp&&!u.lastLife){u.lastLife=true;u.hp=u.maxHP*.15}
 if(!u.hp)return;
 if(u.id==='rabbit'&&!u.secondWind&&u.hp<u.maxHP*.5){u.secondWind=true;heal(u,u.maxHP*.1);u.mana=Math.min(u.cap,u.mana+25)}
 if(u.id==='stego'&&u.wounds.length%4===0)addShield(s,u,'plates',u.mag,4);
 if(u.hp>=u.maxHP*.5)return;
 const lion=s.units.find(v=>v.id==='lion'&&v!==u&&v.hp&&distance(u,v)<=2);
 if(lion&&!u.prideWard){u.prideWard=true;addShield(s,u,'pridekeeper',lion.mag,4)}
 const herd=s.animalTiers?.['Farm Animals'];
 if(herd&&!u.herdCall){u.herdCall=true;heal(u,u.maxHP*[0,.06,.11,.17][herd]);u.mana=Math.min(u.cap,u.mana+herd*4)}
}
function animalTick(s){
 if(s.lastAnimalTick===s.tick)return;
 s.lastAnimalTick=s.tick;
 const dinos=s.animalTiers.Dinosaurs,deaths=s.enemies.filter(v=>!v.hp).length;
 if(dinos&&deaths>(s.herdKills||0)){
  const gain=Math.min(3,deaths)-Math.min(3,s.herdKills||0);s.herdKills=deaths;
  for(const u of s.units.filter(v=>v.factions.includes('Dinosaurs')))u.atk+=u.huntAttack*[0,.05,.09,.14][dinos]*gain;
 }
 if(s.tick%10)return;
 const tide=s.animalTiers['Marine Animals'];
 if(tide&&s.tick%((6-tide)*10)===0)for(const u of s.units.filter(v=>v.hp)){heal(u,u.maxHP*(.01+.02*tide));u.mana=Math.min(u.cap,u.mana+2*tide)}
 const venom=s.animalTiers.Arthropods;
 for(const v of s.enemies)if(v.hp&&v.venom){const p=v.venom;if(p.until<s.t)delete v.venom;else alliedHit(s,p.owner,v,p.stacks*p.owner.mag*(.04+.03*venom),true)}
 if(s.tick%60===0)for(const u of s.units)if(u.id==='whale')heal(u,u.maxHP*.08);
}
