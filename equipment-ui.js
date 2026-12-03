function equipmentChestUI(box){
 nodeText(box,'h2','Equipment chest');
 nodeText(box,'p','Choose one item for your bag. Tap a hero to equip it before the next fight.');
 const cards=nodeText(box,'div','','loot-choices');
 for(const id of run.draft.choices){
  const card=domButton(cards,'',()=>{
   if(!claimEquipment(run,id))return;
   persist();drawMap();
  },'loot-card');
  gearCard(card,id);nodeText(card,'em','Take equipment');
 }
}
function gearCard(parent,id){
 const item=worldItem(equipmentBook,id,run?.world);parent.dataset.family=item.family;
 if(run?.world==='animal')parent.append(relicImage(id));else nodeText(parent,'span',item.mark,'gear-mark').setAttribute('aria-hidden','true');
 const copy=nodeText(parent,'span','','gear-copy');
 nodeText(copy,'small',item.family);nodeText(copy,'strong',item.name);nodeText(copy,'span',item.text);
}
function canManageEquipment(){
 if(!run||tutorialActive||['win','loss','armory'].includes(run.phase))return false;
 return document.body.dataset.view==='expedition'||(forFormation()&&['battle','boss'].includes(run.phase));
}
function updateEquipmentBagButton(){
 const button=el('bag-open');
 button.hidden=!canManageEquipment();
 if(!button.hidden)el('bag-count').textContent=String(run.bag.length);
}
function inspectBearer(key){
 const piece=run.pieces[key];
 const unit=forFormation()?current.units.find(u=>u.key===key):null;
 inspectHero(piece.hero,{key,unit});
}
function heroEquipmentUI(parent,key,items=emptyEquipment()){
 const group=nodeText(parent,'section','','hero-equipment');
 nodeText(group,'h3','Equipment');
 const slots=nodeText(group,'div','','gear-slots'),editable=key&&canManageEquipment();
 items.forEach((id,i)=>{
  const item=worldItem(equipmentBook,id,run?.world),slotName='Equipment slot '+(i+1);
  const slot=editable?domButton(slots,'',()=>showEquipmentSlot(key,i),'gear-slot'):nodeText(slots,'div','','gear-slot');
  slot.dataset.family=item?.family||'empty';
  nodeText(slot,'span',item?.mark||'+','gear-mark').setAttribute('aria-hidden','true');
  nodeText(slot,'span',item?.name||'Empty slot');
  slot.title=[slotName,item?.name,item?.text].filter(Boolean).join(' · ');
  if(editable)slot.setAttribute('aria-label',slotName+' · '+(item?.name||'Empty slot'));
  else if(item)nodeText(group,'p',item.name+' · '+item.text,'equipped-effect');
 });
 const crystal=key&&Object.keys(run.crystals).find(t=>run.crystals[t]===key);
 if(crystal)nodeText(group,'p','Trait crystal · '+crystal+' Crystal','equipped-effect');
}
function showEquipmentSlot(key,i){
 if(!canManageEquipment()||!run.pieces[key])return;
 const pane=el('inspect-pane');pane.replaceChildren();
 const currentId=run.pieces[key].equipment[i];
 nodeText(pane,'small',pieceLabel(run,key)+' · Equipment slot '+(i+1));
 nodeText(pane,'h2',currentId?worldItem(equipmentBook,currentId,run?.world).name:'Empty slot');
 const apply=(source,remove=false)=>{
  if(!canManageEquipment()||!changeEquipment(run,source,remove?null:key,i))return;
  persist();
  if(forFormation())beginRunBattle();else if(run.phase==='recruit')drawMap();
  updateEquipmentBagButton();
  inspectBearer(key);
 };
 if(currentId){
  nodeText(pane,'p',worldItem(equipmentBook,currentId,run?.world).text);
  domButton(pane,'Return to bag',()=>apply({from:key,slot:i,id:currentId},true));
 }
 const bag=nodeText(pane,'section','','gear-picker');
 nodeText(bag,'h3','Equipment bag');
 if(currentId)nodeText(bag,'p','Replacing this item returns it to your bag.');
 if(!run.bag.length)nodeText(bag,'p','Your bag is empty.');
 const choices=nodeText(bag,'div','','gear-list');
 for(const id of new Set(run.bag)){
  const count=run.bag.filter(copy=>copy===id).length;
  const option=domButton(choices,'',()=>apply({from:null,slot:run.bag.indexOf(id),id}),'gear-option');
  gearCard(option,id);nodeText(option,'em',count>1?'Equip · ×'+count:'Equip');
 }
 const donors=rosterKeys(run).filter(k=>k!==key&&run.pieces[k].equipment.some(Boolean));
 if(donors.length){
  nodeText(bag,'h3','Transfer from another hero');
  for(const donor of donors){
   const loc=locationOf(run,donor);
   nodeText(bag,'small',pieceLabel(run,donor)+' · '+slotLabel(loc.row,loc.i));
   const list=nodeText(bag,'div','','gear-list');
   run.pieces[donor].equipment.forEach((id,slot)=>{
    if(!id)return;
    const option=domButton(list,'',()=>apply({from:donor,slot,id}),'gear-option');
    gearCard(option,id);nodeText(option,'em','Transfer');
   });
  }
 }
 nodeText(pane,'p','Copies add their stats. Each named item’s special effect triggers once.','gear-note');
 domButton(pane,'Back to hero',()=>inspectBearer(key));
 openPanel('inspect');
}
function showEquipmentBag(){
 if(!canManageEquipment())return;
 const pane=el('inspect-pane');pane.replaceChildren();nodeText(pane,'h2','Equipment bag');
 if(!run.bag.length)nodeText(pane,'p','Your bag is empty.');
 nodeText(pane,'p','Earn a chest on the first patrol victory of each act, then every third patrol victory. Elites always drop a chest.','gear-note');
 const list=nodeText(pane,'div','','gear-list');
 for(const id of new Set(run.bag)){
  const row=nodeText(list,'div','','gear-option');gearCard(row,id);
  nodeText(row,'em','×'+run.bag.filter(copy=>copy===id).length);
 }
 if(hasCrew(run)){
  nodeText(pane,'h3','Choose a hero to fit equipment');
  const crew=nodeText(pane,'div','','bag-crew');
  for(const key of [...fieldKeys(run),...run.bench.filter(Boolean)]){
   const loc=locationOf(run,key);
   const b=domButton(crew,'',()=>inspectBearer(key),'bag-bearer');
   const img=new Image();img.src=spritePath(run.pieces[key].hero,run.pieces[key].stars);img.alt='';b.append(img);
   nodeText(b,'strong',pieceLabel(run,key));nodeText(b,'small',slotLabel(loc.row,loc.i));
   nodeText(b,'span',run.pieces[key].equipment.filter(Boolean).length+'/3');
  }
 }
 openPanel('inspect');
}
el('bag-open').onclick=showEquipmentBag;
