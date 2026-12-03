const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({});
for (const file of ['roster.js', 'animals.js', 'worlds.js', 'balance.js', 'battle.js', 'animal-battle.js', 'campaign.js', 'equipment.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, {filename:file});
}
vm.runInContext('const characters = allHeroes', context);
const {newExpedition, mintPiece, purchasePiece, sellPiece, restoreEquipment, changeEquipment,
  expeditionUnit, dropsEquipment, equipmentChoices, claimEquipment, crossToClockworks,
  newTrial, resolveBasic, advanceTrial, factionFormation, factionTick} = context;
const basePositions = vm.runInContext('basePositions', context);

test('saved copies keep their gear through a purchase, promotion, replacement and sale', () => {
  const r = newExpedition();
  const first = mintPiece(r,'rook'), second = mintPiece(r,'rook'), bench = mintPiece(r,'mara');
  r.field[0] = first;
  r.bench[0] = second;
  r.bench[1] = bench;
  r.pieces[first].equipment = ['plate',null,'lens'];
  r.pieces[second].equipment = ['foil','quill','keel'];
  r.crystals.Bastion = first;
  r.offers = ['rook'];
  assert.equal(purchasePiece(r,0),first);
  assert.equal(r.pieces[first].stars,2);
  assert.deepEqual(Array.from(r.pieces[first].equipment),['plate','foil','lens']);
  assert.deepEqual(Array.from(r.bag),['quill','keel']);
  assert.equal(r.crystals.Bastion,first);
  const saved = JSON.parse(JSON.stringify(r));
  restoreEquipment(saved);
  assert.deepEqual(saved,JSON.parse(JSON.stringify(r)));
  assert.equal(changeEquipment(saved,{slot:0,id:'quill'},bench,3),false);
  assert.ok(changeEquipment(saved,{slot:0,id:'quill'},bench,0));
  assert.ok(changeEquipment(saved,{from:first,slot:1,id:'foil'},bench,0));
  assert.equal(saved.pieces[first].equipment[1],null);
  assert.deepEqual(saved.bag,['keel','quill']);
  sellPiece(saved,first);
  assert.deepEqual(saved.bag,['keel','quill','plate','lens']);
  assert.ok(changeEquipment(saved,{from:bench,slot:0,id:'foil'},null));
  assert.deepEqual(saved.bag,['keel','quill','plate','lens','foil']);
  assert.deepEqual(saved.pieces[bench].equipment,[null,null,null]);
});

test('existing runs get empty slots and drafts survive a reload and pay once', () => {
  const r = newExpedition(), key = mintPiece(r,'mara');
  delete r.bag; delete r.patrolWins; delete r.pieces[key].equipment;
  r.gear.push('Arcanist','bulwark');
  restoreEquipment(r);
  assert.deepEqual(Array.from(r.pieces[key].equipment),[null,null,null]);
  assert.deepEqual(Array.from(r.gear),['Arcanist','bulwark']);
  const patrol = {kind:'battle',floor:0,lane:1};
  for (r.patrolWins=0;r.patrolWins<9;r.patrolWins++) {
    assert.equal(dropsEquipment(r,patrol),[0,3,6].includes(r.patrolWins));
    assert.ok(dropsEquipment(r,{kind:'elite'}));
  }
  const choices = equipmentChoices(r,patrol);
  assert.equal(new Set(choices).size,3);
  assert.deepEqual(choices,equipmentChoices(r,patrol));
  r.phase='armory';r.draft={choices,after:'crossing'};
  const saved=JSON.parse(JSON.stringify(r));
  assert.equal(claimEquipment(saved,'unknown'),false);
  assert.ok(claimEquipment(saved,choices[0]));
  assert.equal(claimEquipment(saved,choices[1]),false);
  crossToClockworks(saved);
  assert.deepEqual(saved.bag,[choices[0]]);
  assert.equal(saved.patrolWins,0);
  assert.equal(dropsEquipment(saved,{kind:'boss'}),false);
});

function fightWith(items,hero='rook') {
  const r = newExpedition(), key = mintPiece(r,hero);
  r.field[0]=key;
  Object.assign(r.pieces[key].equipment,items);
  const s=newTrial(basePositions,false,'iron-ram'), u=expeditionUnit(r,key,[4,5]);
  s.units=[u];
  const enemy=s.enemies[0];
  Object.assign(enemy,{x:4,y:4,hp:10000,maxHP:10000,armor:0,mr:0});
  s.enemies=[enemy];
  return {r,s,u,enemy};
}

test('all nine items affect the bearer in the simulation', () => {
  const base=fightWith([]).u;
  const carry=fightWith(['foil','sash','spindle']);
  assert.equal(carry.u.atk,base.atk*1.4);
  assert.equal(carry.u.crit,.25);
  assert.equal(carry.u.as,base.as*1.15);
  carry.u.hp-=100;carry.u.mana=0;carry.u.crit=0;
  const hp=carry.u.hp;
  resolveBasic(carry.s,carry.u,carry.enemy,true);
  assert.equal(carry.u.mana,13);
  assert.ok(Math.abs(carry.u.hp-(hp+carry.u.atk*.15))<1e-8);
  const caster=fightWith(['lens','quill','whalehook']);
  assert.equal(caster.u.mag,base.mag*1.45);
  assert.equal(caster.u.mana,Math.min(base.cap,base.mana+base.cap*.35));
  assert.equal(caster.u.as,base.as*1.10);
  caster.u.crit=0;
  resolveBasic(caster.s,caster.u,caster.enemy,true);
  assert.ok(Math.abs(caster.enemy.hp-(9700-base.atk-caster.u.mag*.40))<1e-8);
  const tank=fightWith(['keel','plate','helm']);
  assert.equal(tank.u.armor,base.armor+55);assert.equal(tank.u.mr,base.mr+15);
  assert.equal(tank.u.maxHP,Math.round(base.maxHP*1.45));
  resolveBasic(tank.s,tank.enemy,tank.u,true);
  const lost=tank.u.maxHP-tank.u.hp;
  assert.ok(lost>0);assert.ok(Math.abs(tank.enemy.hp-(10000-.30*lost))<1e-8);
  tank.u.hp=tank.u.maxHP/2;tank.s.tick=9;
  advanceTrial(tank.s);
  assert.ok(Math.abs(tank.u.hp-tank.u.maxHP*.52)<1e-8);
});

test('duplicate passives fire once and a ferryman reserve arrives with its own gear', () => {
  const carry=fightWith(['spindle','spindle','spindle']);
  carry.u.mana=0;resolveBasic(carry.s,carry.u,carry.enemy,true);
  assert.equal(carry.u.mana,13);
  const {r,s,u}=fightWith([],'fen'), second=mintPiece(r,'wisp'), spare=mintPiece(r,'mara');
  r.field[1]=second;r.bench[0]=spare;r.pieces[spare].equipment[0]='lens';
  s.units.push(expeditionUnit(r,second,[5,5]));
  factionFormation(s,r);u.hp=0;factionTick(s);
  const arrived=s.units.find(v=>v.key===spare);
  assert.equal(arrived.equipment[0],'lens');
  assert.equal(arrived.mana,expeditionUnit(r,spare,[4,5]).openingMana);
});

test('live purchases reserve a bench place and wait for a safe promotion',()=>{
 const r=newExpedition(),first=mintPiece(r,'rook'),other=mintPiece(r,'rook');
 r.field[0]=first;r.bench[0]=other;r.phase='battle';r.offers=['rook'];
 const copy=purchasePiece(r,0,{shop:true,live:true});
 assert.ok(r.bench.includes(copy));assert.equal(r.pieces[first].stars,1);
 context.settlePurchases(r);assert.equal(r.pieces[first].stars,2);
 assert.ok(!r.pieces[copy]);context.settlePurchases(r);assert.equal(r.pieces[first].stars,2);
});
