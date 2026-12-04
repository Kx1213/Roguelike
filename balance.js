// Expedition tuning. EXP is cumulative. Capacity starts at four.
const balance={
 hp:60, interestCap:4, expPerStop:2, expPrice:4, expPurchase:4,
 expThresholds:[0,10,28,38,48,58], openingGold:7, overtime:20, reroll:2,
 habitatBossHealth:[1,1.27,1.80],habitatBossAttack:[1,1.18,1.55],
 wardenPowerPerAct:.17,wardenSpeedPerAct:.12,
 shopCostCDF:[.27,.53,.74,.90,1],
 acts:[
  {hp:330,hpStep:170,attack:43,attackStep:6,bossHP:6500,bossAttack:295,bossPeriod:1.35,reward:4},
  {hp:3400,hpStep:300,attack:135,attackStep:9,bossHP:17200,bossAttack:570,bossPeriod:1.15,reward:5},
  {hp:6100,hpStep:410,attack:205,attackStep:13,bossHP:35500,bossAttack:1080,bossPeriod:1.05,reward:8}
 ]
};
function interest(r){return Math.min(balance.interestCap,Math.floor(r.gold/10))}
function deploymentCap(r){return 3+balance.expThresholds.filter(v=>r.exp>=v).length}
function nextLevel(r){return balance.expThresholds.find(v=>v>r.exp)}
function purchaseExp(r){
 if(nextLevel(r)===undefined||r.gold<balance.expPrice||['win','loss'].includes(r.phase))return false;
 r.gold-=balance.expPrice;r.exp+=balance.expPurchase;return true;
}
function restoreProgression(r){
 if(r.exp===undefined){
  const oldCap=r.act?Math.min(9,7+Math.floor(r.depth/3)):Math.max(r.legacySlots||0,Math.min(6,4+Math.floor(r.depth/3)));
  r.exp=Math.max((r.act*13+r.depth)*2,balance.expThresholds[Math.min(5,Math.max(0,oldCap-4))]);
 }
 r.hp??=balance.hp;
}
function defeatDamage(r,node,enemies){
 if(node.kind==='boss')return r.hp;
 let strength=0;
 for(const u of enemies)if(u.hp>0)strength+=1+(characters[u.id]?.cost||1)*.40+(u.stars||1)*.55+u.atk/100;
 return Math.max(1,Math.ceil(1+r.act*2+node.floor*.23+strength*(node.kind==='elite'?1.2:1)));
}
function combatSpeed(t){return t>=balance.overtime?2:1}
