function shopAllowed(){
 return run&&!tutorialActive&&!['loss','win'].includes(run.phase)&&(document.body.dataset.view!=='trial'||mode==='run');
}
function inLiveCombat(){return mode==='run'&&current.on&&!current.done}
function refreshShelf(r){
 const free=r.freeRerolls>0;
 if(!free&&r.gold<balance.reroll)return false;
 if(free)r.freeRerolls--;else r.gold-=balance.reroll;
 r.offers=recruitOffers(r,!hasCrew(r));return true;
}
function openShopWindow(){
 if(!shopAllowed())return;
 const dialog=el('shop-window'),box=el('shop-body');box.replaceChildren();
 nodeText(box,'h2','Casting counter');nodeText(box,'small',goldCaption()+' · Interest · +'+interest(run)+' gold');
 const locked=inLiveCombat();
 if(locked)nodeText(box,'p','New hires wait on the bench. Star upgrades resolve after battle.');
 const shelf=nodeText(box,'div','','shopcards');
 run.offers.forEach((id,i)=>{
  if(!id){nodeText(shelf,'div','Signed','sold');return}
  const u=characters[id],b=domButton(shelf,'',()=>inspectHero(id,{offer:i}),'card recruit-card');
  const img=new Image();img.alt='';img.src=spritePath(id);b.append(img);
  nodeText(b,'strong',u.name);nodeText(b,'small',u.faction+' · '+u.role);nodeText(b,'span',u.cost+' gold');
 });
 const bar=nodeText(box,'div','','shopacts');
 domButton(bar,run.freeRerolls?'Use free reroll':'Reroll · 2 g',()=>{if(refreshShelf(run)){persist();openShopWindow();adventureHUD()}}).disabled=!run.freeRerolls&&run.gold<balance.reroll;
 domButton(bar,'Buy EXP · 4 gold',()=>{if(purchaseExp(run)){persist();openShopWindow();adventureHUD()}}).disabled=nextLevel(run)===undefined||run.gold<balance.expPrice;
 nodeText(box,'p','Holding spots · '+run.bench.filter(Boolean).length+'/'+run.bench.length);
 domButton(bar,'Return to game',()=>dialog.close(),'primary');
 if(!dialog.open)dialog.showModal();
}
function windowPurchase(i){
 if(!el('shop-window').open||!shopAllowed())return false;
 const key=purchasePiece(run,i,{shop:true,live:inLiveCombat()});
 if(!key)return false;
 persist();openShopWindow();adventureHUD();return true;
}
el('shop-hotkey').onclick=openShopWindow;
el('shop-window').addEventListener('close',()=>{
 if(!run||tutorialActive)return;
 if(document.body.dataset.view==='expedition')drawMap();
 else if(forFormation())beginRunBattle();
});
