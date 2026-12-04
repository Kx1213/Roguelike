// Rows are factions; columns are costs. The Latin square also gives each role one of every cost.
const animalFactions=['Dinosaurs','Felines','Marine Animals','Arthropods','Farm Animals'];
const animalRoles=['Pursuer','Bulwark','Channeler','Harrier','Forager'];
const animalRoleBase={Pursuer:'Duelist',Bulwark:'Bastion',Channeler:'Arcanist',Harrier:'Marksman',Forager:'Reaver'};
const animalLexicon={
 'Animal Kingdom':'动物王国',Dinosaurs:'恐龙',Felines:'猫科动物','Marine Animals':'海洋动物',Arthropods:'节肢动物','Farm Animals':'家畜',
 Pursuer:'追猎者',Bulwark:'壁垒',Channeler:'唤灵者',Harrier:'游击手',Forager:'觅食者',
 'Amber Basin':'琥珀盆地','Moonlit Reef':'月光礁','Crown Canopy':'王冠林海',
 'Fossil Vanguard':'化石先锋','Reef Parliament':'珊瑚议会','Crown Pride':'王冠兽群'
};
// Species, name, Chinese, range, cast mechanic and strength, named active/passive and passive behavior.
const animalRows=[
 ['raptor','Velociraptor','迅猛龙',1,'leap',1.65,'Sickle Pounce','镰爪飞扑','Pack Angle','侧翼夹攻','Attacks gain 25% damage beside an allied hunter.','邻近另一名友军时普攻伤害提高 25%。'],
 ['stego','Stegosaurus','剑龙',1,'sweep',1.38,'Tail Fan','骨刺横扫','Solar Plates','蓄热背板','Every fourth incoming hit grants a shield.','每承受四次攻击获得护盾。'],
 ['spino','Spinosaurus','棘龙',3,'chain',1.75,'River Spear','河湾鱼枪','Sail Reservoir','背帆水库','Each cast restores 12 mana to the farthest living ally.','每次施法为最远的存活友军回复 12 法力。'],
 ['trike','Triceratops','三角龙',2,'charge',2.0,'Horn Avalanche','三角冲阵','Frill Guard','颈盾','Take 20% less damage while above half health.','生命高于一半时所受伤害降低 20%。'],
 ['rex','T-Rex','霸王龙',1,'execute',2.45,'Tyrant Bite','暴君撕咬','Apex Feast','顶级盛宴','A takedown restores 22% maximum health.','击倒目标时回复 22% 最大生命值。'],
 ['cat','Cat','猫',1,'flurry',1.4,'Velvet Rake','绒爪连击','Nine Lives','九命','Once per fight, survive a lethal blow with 15% health.','每场首次受到致命攻击时以 15% 生命存活。'],
 ['cheetah','Cheetah','猎豹',1,'leap',1.9,'Sprint Finish','疾驰扑杀','Acceleration','加速步伐','Gain 4% attack speed per basic hit, up to five times.','每次普攻命中提高 4% 攻速，最多五层。'],
 ['leopard','Leopard','豹',2,'snare',2.05,'Canopy Ambush','树冠伏击','Spotted Shadow','斑影','The first basic hit deals 75% extra damage.','首次普攻命中额外造成 75% 伤害。'],
 ['lion','Lion','狮',1,'rally',1.35,'Pride Roar','狮群战吼','Pridekeeper','护群者','When a nearby ally falls below half health, shield it once.','邻近友军生命首次低于一半时，为其施加护盾。'],
 ['tiger','Tiger','虎',1,'flurry',2.85,'Stripe Rend','虎纹裂击','Solitary Hunter','独猎','Gain 35% damage on basic attacks while no ally is adjacent.','身边没有友军时，普攻伤害提高 35%。'],
 ['clownfish','Clownfish','小丑鱼',3,'mend',1.20,'Anemone Shelter','海葵庇护','Symbiosis','共生','Every third basic hit heals the most wounded ally.','每第三次普攻治疗伤势最重的友军。'],
 ['turtle','Turtle','海龟',2,'ward',1.5,'Shell Bastion','龟甲屏障','Retract','缩壳','The first hit in each three-hit cycle deals 22% less damage.','每三次受击中的第一次伤害降低 22%。'],
 ['shark','Great White Shark','大白鲨',1,'execute',2.1,'Breach Bite','破浪噬咬','Blood Scent','嗜血追踪','Basic hits deal 40% more damage below 40% target health.','对生命低于 40% 的目标，普攻伤害提高 40%。'],
 ['orca','Orca','虎鲸',2,'chain',2.12,'Pod Echo','鲸群回声','Echo Locator','回声定位','Each cast primes the next basic hit for double damage.','每次施法使下一次普攻伤害翻倍。'],
 ['whale','Blue Whale','蓝鲸',3,'wave',2.5,'Abyssal Song','深海鲸歌','Deep Lung','深潜','Every six seconds restore 8% maximum health.','每六秒回复自身 8% 最大生命值。'],
 ['hornet','Hornet','胡蜂',3,'sting',1.25,'Needle Volley','毒针齐射','Compound Sight','复眼','Every third basic hit restores 8 extra mana.','每第三次普攻额外回复 8 法力。'],
 ['mantis','Mantis','螳螂',1,'flurry',1.85,'Scythe Fold','双镰合斩','Patient Strike','静候猎物','The first hit after moving deals 35% extra damage.','移动后的首次普攻额外造成 35% 伤害。'],
 ['spider','Spider','蜘蛛',3,'snare',1.75,'Silk Tripline','蛛丝绊索','Web Tension','绷紧蛛丝','Basic hits against rooted enemies deal 45% extra damage.','普攻定身目标时额外造成 45% 伤害。'],
 ['scorpion','Scorpion','蝎',2,'sting',2.15,'Venom Reservoir','毒囊穿刺','Carapace','坚硬外壳','Each basic hit grants 2 armor, up to ten times.','每次普攻命中获得 2 护甲，最多十层。'],
 ['crab','Crab','蟹',1,'grip',2.4,'Tidal Pincer','潮汐巨钳','Side Guard','侧甲','Reflect 18% of health lost to a basic attack.','将普攻造成生命损失的 18% 反弹给攻击者。'],
 ['rabbit','Rabbit','兔',2,'leap',1.25,'Warren Hop','穿穴突袭','Second Wind','再振精神','Once below half health, gain 25 mana and recover 10% health.','生命首次低于一半时，回复 25 法力和 10% 生命。'],
 ['goat','Goat','山羊',1,'charge',1.7,'Switchback Ram','折返冲撞','Sure Foot','稳蹄','Gain 14 mana the first time a basic hit follows movement.','首次移动后普攻命中时回复 14 法力。'],
 ['hog','Hog','猪',1,'sweep',1.9,'Furrow Tusks','獠牙翻土','Root Forage','拱地觅食','Every fourth basic hit restores 12% maximum health.','每第四次普攻命中回复 12% 最大生命值。'],
 ['horse','Horse','马',2,'rally',1.65,'Relay Gallop','接力奔袭','Draft Runner','跟跑','Attack speed rises 22% while an ally stands adjacent.','身旁有友军时攻速提高 22%。'],
 ['bull','Bull','公牛',1,'charge',2.65,'Stampede','裂地践踏','Seeing Red','怒意','Below half health, gain 40% basic attack damage.','生命低于一半时普攻伤害提高 40%。']
];
const animalMoves={
 leap:['Leap beside the target and strike.','跃至目标身旁发动攻击。'],sweep:['Strike enemies around the target.','横扫目标附近的敌人。'],
 chain:['Send a magic echo through three foes.','魔法回声依次命中三名敌人。'],charge:['Drive the target back and strike.','击退目标并造成物理伤害。'],
 execute:['Bite harder as the target loses health.','目标损失的生命越多，撕咬伤害越高。'],flurry:['Land three rapid physical hits.','连续发动三次物理攻击。'],
 snare:['Root the target for two seconds and deal magic damage.','使目标定身两秒并造成魔法伤害。'],rally:['Shield nearby allies and restore their mana.','为邻近友军施加护盾并回复法力。'],
 mend:['Heal the most wounded ally and shield it.','治疗伤势最重的友军并施加护盾。'],ward:['Shield yourself and an adjacent ally.','为自己与一名相邻友军施加护盾。'],
 wave:['Unleash a magic shockwave across the enemy formation.','对整个敌阵释放魔法冲击波。'],sting:['Strike with magic and apply three venom ticks.','造成魔法伤害，并追加三次毒素伤害。'],
 grip:['Crush and stun the target for two seconds.','钳击目标，使其眩晕两秒。']
};
const animalRoster=animalRows.map((row,i)=>{
 const [id,name,zh,range,move,power,active,az,passive,pz,effect,ez]=row;
 const f=Math.floor(i/5),cost=i%5+1,role=animalRoles[(f+cost-1)%5],guard=role==='Bulwark';
 const hp=Math.round((420+cost*105)*(guard?1.26:range===1?1.07:.90));
 const atk=45+cost*11+(range===1?5:0),mag=55+cost*13+(role==='Channeler'?18:0);
 const [desc,zdesc]=animalMoves[move],scale=Math.round(power*100)+'%',skill=desc+' · '+scale,concept=animalFactions[f]+' · '+role;
 Object.assign(animalLexicon,{[name]:zh,[active]:az,[passive]:pz,[effect]:ez,[desc]:zdesc});
 return {id,name,faction:animalFactions[f],role,cost,active,passive,effect,skill,concept,move,power,
  stats:[hp,Math.round(hp*1.70),atk,Math.round(atk*1.58),mag,Math.round(mag*1.58),guard?38:17+cost,guard?27:14+cost,(range===1?.91:.83)+cost*.025,range,12+cost*2,68+cost*3]};
});
const animals=Object.fromEntries(animalRoster.map(u=>[u.id,u]));
function validateAnimals(){
 for(const field of ['role','faction'])for(const v of new Set(animalRoster.map(u=>u[field]))){
  if(animalRoster.filter(u=>u[field]===v).map(u=>u.cost).sort().join()!=='1,2,3,4,5')throw Error('Rarity mismatch '+v);
 }
 if(new Set(animalRoster.map(u=>u.faction+'/'+u.role)).size!==25||new Set(animalRoster.map(u=>u.active)).size!==25||new Set(animalRoster.map(u=>u.passive)).size!==25)throw Error('Animal roster identities');
}
validateAnimals();
// Individual twists on the shared cast patterns are part of the player's skill description.
const animalSkillDetails={
 cat:['After the rake, sidestep the next physical hit within two seconds.','连击后两秒内闪避下一次物理伤害。'],
 cheetah:['The sprint also clips a second enemy beside the landing tile.','落地时额外擦伤目标旁的一名敌人。'],
 rabbit:['Landing grants the most wounded ally 12 mana.','落地时为生命比例最低的友军回复12法力。'],
 raptor:['The pounce exposes its prey to the next allied basic hit.','标记猎物，使友军下一次普攻造成额外伤害。'],
 stego:['Each extra foe caught strengthens a four-second plate shield.','每多击中一个目标，获得一层持续四秒的背板护盾。'],
 hog:['Recover health for each foe the tusks hit.','獠牙每命中一名敌人，自身回复生命。'],
 orca:['The last echo returns to strike the original target.','最后一道回声折返，再次命中最初的目标。'],
 trike:['The frill staggers enemies beside the main target.','颈盾使主目标周围的敌人短暂眩晕。'],
 goat:['If the target cannot be displaced, gain a horn shield.','若目标无法被击退，则获得角盾。'],
 bull:['The stampede also damages enemies on either side.','践踏同时伤害目标两侧的敌人。'],
 shark:['The breach splashes a nearby enemy if the prey is wounded.','攻击受伤猎物时，浪花会波及一名邻近敌人。'],
 tiger:['The third cut deals extra damage against prey below half health.','第三爪对半血以下猎物造成额外伤害。'],
 mantis:['The second scythe aims at a different nearby foe if possible.','第二镰优先斩击邻近的另一名敌人。'],
 leopard:['Leap to a free adjacent tile before snaring the target.','定身前跃到目标附近的空地。'],
 spider:['An adjacent enemy is also caught in the web for one second.','蛛网会额外定身一名邻近敌人一秒。'],
 horse:['The relay advances nearby allies’ next basic attack.','接力使周围友军的下一次普攻提前。'],
 hornet:['Needles spread to another nearby enemy when available.','有邻近敌人时，毒针会分射第二个目标。'],
 scorpion:['The initial strike grows stronger for each venom stack on the victim.','目标每有一层毒素，初次穿刺的伤害就会提高。']
};
for(const [id,[en,zh]] of Object.entries(animalSkillDetails)){
 animals[id].skill+=' · '+en;animalLexicon[en]=zh;
}
