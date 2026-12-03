const allHeroes=Object.fromEntries([...ROSTER,...animalRoster].map(u=>[u.id,u]));
const animalActs=[
 {name:'Amber Basin',label:'Act I',boss:'trike',scene:'basin',enemies:['raptor','cat','hornet','rabbit','stego','cheetah','clownfish','goat','mantis','turtle']},
 {name:'Moonlit Reef',label:'Act II',boss:'orca',scene:'reef',enemies:['orca','turtle','spider','scorpion','spino','leopard','shark','hog','horse','mantis','crab']},
 {name:'Crown Canopy',label:'Act III',boss:'tiger',scene:'canopy',enemies:['tiger','lion','crab','rex','bull','whale','orca','horse','trike','scorpion','leopard']}
];
const animalSquads={
 trike:['trike','stego','goat','clownfish','raptor','hornet'],
 orca:['orca','turtle','spider','shark','whale','cheetah','horse','stego'],
 tiger:['tiger','lion','rex','crab','bull','whale','orca','horse','mantis','trike']
};
const animalBossNames={trike:'Fossil Vanguard',orca:'Reef Parliament',tiger:'Crown Pride'};
const worldPacks={
 original:{name:'Original World',roster:ROSTER,get roles(){return roles},get factions(){return factionList},get acts(){return acts},get squads(){return finalSquads}},
 animal:{name:'Animal Kingdom',roster:animalRoster,roles:animalRoles,factions:animalFactions,acts:animalActs,squads:animalSquads}
};
function worldPack(id){return worldPacks[id]||worldPacks.original}
function traitsFor(r){const pack=worldPack(r?.world);return [...pack.roles,...pack.factions]}
function roleFamily(role){return animalRoleBase[role]||role}
const animalFactionRules={
 Dinosaurs:'Each defeated enemy gives dinosaurs 5/9/14% attack, stacking three times.',
 Felines:'Hunt the weakest enemy within reach. Basic hits on targets below half health deal 15/30/50% more damage.',
 'Marine Animals':'Every 5/4/3 seconds a tide heals all allies for 3/5/7% health and restores 2/4/6 mana.',
 Arthropods:'Hits apply venom for four seconds, stacking 2/4/6 times. Each stack deals 7/10/13% magic power per second.',
 'Farm Animals':'When an ally first drops below half health, heal it for 6/11/17% maximum health and grant 4/8/12 mana.'
};
['敌人倒下时，恐龙的攻击提高5%／9%／14%，最多叠三层。','优先猎杀射程内生命比例最低的目标。对半血以下目标的普攻伤害提高15%／30%／50%。','每5／4／3秒涌起潮汐，为全队回复3%／5%／7%生命和2／4／6法力。','普攻施毒四秒，最多叠2／4／6层。每层每秒造成7%／10%／13%法强伤害。','友军首次低于半血时，回复其6%／11%／17%最大生命和4／8／12法力。'].forEach((zh,i)=>animalLexicon[Object.values(animalFactionRules)[i]]=zh);
function traitIcon(name,fallback){
 return assetPath('assets/traits/'+(fallback||name.toLowerCase().replaceAll(' ','-'))+'.png');
}
const animalGoods={
 whalehook:['Fossil Fang','化石獠牙'],foil:['Raptor Talon','迅猛龙爪'],sash:['Pride Sash','狮群绶带'],lens:['Tide Pearl','潮汐珍珠'],quill:['Venom Barb','剧毒尾刺'],spindle:['Silk Coil','蛛丝线轴'],keel:['Spine Crest','脊棘冠'],helm:['Reef Carapace','礁岩甲盔'],plate:['Mirror Scale','镜面鳞甲'],
 spring:['Dawn Chorus','晨鸣'],ward:['Huddle','抱团守望'],broadside:['Hunting Season','狩猎季']
};
for(const [en,zh] of Object.values(animalGoods))animalLexicon[en]=zh;
function worldItem(book,id,world){const item=book[id];return item&&world==='animal'&&animalGoods[id]?{...item,name:animalGoods[id][0]}:item}
function relicImage(id){const img=new Image();img.alt='';img.className='habitat-glyph';img.src=assetPath('assets/animals/relics/'+id+'.png');return img}
