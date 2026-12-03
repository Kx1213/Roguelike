// Normalized joints are embedded in the painted silhouette. Travel time and contact remain simulator-owned.
// Family, stride length, attack emphasis and register of the impact sound are species-specific.
const animalRigs={
 raptor:['runner',1.30,'talon',590],stego:['plated',.68,'tail',145],spino:['runner',.82,'spear',220],trike:['hooved',.72,'horn',124],rex:['runner',.77,'jaw',96],
 cat:['cat',1.16,'rake',645],cheetah:['cat',1.50,'pounce',498],leopard:['cat',1.08,'snare',348],lion:['cat',.91,'roar',122],tiger:['cat',1.02,'rend',160],
 clownfish:['swimmer',1.28,'mend',738],turtle:['shelled',.67,'ward',204],shark:['swimmer',1.12,'breach',193],orca:['swimmer',.94,'echo',264],whale:['swimmer',.65,'song',115],
 hornet:['winged',1.44,'needle',760],mantis:['mantis',1.12,'scythe',585],spider:['crawler',1.18,'silk',387],scorpion:['crawler',.82,'sting',362],crab:['crawler',.90,'pincer',182],
 rabbit:['hopper',1.46,'hop',628],goat:['hooved',1.05,'ram',273],hog:['hooved',.80,'tusk',173],horse:['hooved',1.29,'relay',318],bull:['hooved',.79,'stampede',108]
};
const jointWeight=(v,c,r)=>Math.max(0,1-Math.abs(v-c)/r);
const animalMeshes=new Map();
function jointMesh(type){
 if(animalMeshes.has(type))return animalMeshes.get(type);
 // These weights only depend on anatomy, so compute once for the entire family.
 const points=[];
 for(let j=0;j<=5;j++)for(let i=0;i<=8;i++){
  const x=i/8,y=j/5,W=jointWeight,low=Math.max(0,(y-.62)/.38);
  const head=W(x,.8,.31)*W(y,.45,.40),fore=W(x,.72,.28)*low,hind=W(x,.30,.28)*low;
  points.push({x,y,head,fore,hind,tail:W(x,.13,.35),jaw:head*W(y,.61,.14),wing:W(x,.41,.34)*W(y,.43,.25),
   blade:W(x,.75,.29)*W(y,.66,.37),fin:W(x,.55,.32)*W(y,.68,.23),sail:W(x,.49,.29)*W(y,.34,.24)});
 }
 animalMeshes.set(type,points);return points;
}
function paintAnimal(g,img,u,p,t,fall=0,size=149){
 if(!img)return;
 const [type,gait,attack]=animalRigs[u.id],cast=u.pose?.type==='cast',stage=1+.16*((u.stars||1)-1);
 const walk=u.walk,phase=walk?clamp01((t-walk.start)/(walk.end-walk.start)):1;
 const step=phase<1?Math.sin(phase*2*Math.PI):0,gather=phase<1?Math.sin(Math.min(1,phase/.28)*Math.PI):0;
 const settle=phase>.72&&phase<1?Math.sin((phase-.72)/.28*Math.PI):0;
 const idle=Math.sin(t*(2.8+gait)+u.x*.7),flap=Math.sin(t*(type==='winged'?34:7));
 let thrust=0,draw=0;
 if(u.pose&&t>=u.pose.start&&t<u.pose.end){
  const {start,contact,end}=u.pose;
  if(t<contact){const f=clamp01((t-start)/(contact-start));draw=Math.sin(f*Math.PI);thrust=smooth(Math.max(0,(f-.68)/.32))}
  else thrust=1-smooth(clamp01((t-contact)/(end-contact)));
 }
 const hit=p.hit||0,energy=thrust*stage*(cast?1.26:1),stride=step*gait,impact=draw+.45*gather;
 const swim=type==='swimmer',bug=['crawler','mantis','winged'].includes(type);
 const mesh=jointMesh(type).map(n=>{
  const {x,y,head,fore,hind,tail,jaw,wing,blade,fin,sail}=n;
  let dx=0,dy=0;
  if(swim||type==='shelled'){
   const wave=swim?1:.33;
   dy+=tail*(idle*.029+stride*.15+energy*.15)*wave-head*(stride*.04+energy*.08);
   dx+=fin*(stride*.09-energy*.11);dy+=fin*(impact*.09+energy*.13);
   dy+=Math.sin(x*Math.PI)*idle*.019;dx-=tail*draw*.085;
   if(attack==='ward'){dx-=head*.13*energy;dy+=head*.07*energy}
   if(attack==='breach')dy+=jaw*.16*energy;
  }else if(bug){
   dx+=(fore-hind)*stride*.08;dy+=(fore+hind)*Math.abs(stride)*.045;
   if(type==='winged'){dy-=wing*(.08+.09*flap);dx+=tail*energy*.16;dy+=head*idle*.02}
   else if(type==='mantis'){dx+=blade*(energy*.23-impact*.13);dy+=blade*(energy*.11-impact*.16)-wing*(cast?energy*.13:idle*.012)}
   else if(attack==='pincer'){dx+=(fore-hind)*energy*.12;dy-=blade*draw*.16}
   else if(attack==='sting'){dy-=tail*(draw*.20+idle*.035);dx+=tail*energy*.25}
   else {dx+=blade*energy*.11;dy-=head*draw*.08}
  }else{
   const hop=type==='hopper'?1.8:1,stomp=type==='plated'?.52:1;
   dx+=(fore-hind)*stride*.105*stomp+fore*energy*.12-head*impact*.065;
   dy-=(fore-hind)*Math.max(0,step)*.080*hop+head*(idle*.014+energy*.055);
   dy+=jaw*(cast?.16:.08)*energy+tail*(stride*.054+idle*.026);
   dx+=head*energy*(type==='hooved'?.14:.075);
   if(attack==='tail'){dx+=tail*(energy*.18-impact*.12);dy-=tail*energy*.16}
   if(attack==='spear')dy-=sail*(draw*.10+energy*.05);
   if(attack==='jaw'||attack==='tusk')dy+=jaw*energy*.10;
   if(type==='hopper'){dx-=hind*impact*.11;dy+=hind*(impact*.15-energy*.12)}
  }
  dx-=head*hit*.058;dy+=head*hit*.052+Math.sin(Math.PI*x)*(.018*gather-.013*settle);
  return [x+dx,y+dy];
 });
 g.save();g.globalAlpha=1-fall;g.translate(p.x,p.y-p.lift*(swim?.30:.52)+fall*18);
 g.scale(p.dir,1);g.rotate((swim?-.8:bug?1.2:.86)*fall+p.tilt*p.dir*.48);
 g.translate(-size/2,-size*.94);g.scale(size,size);
 for(let y=0;y<5;y++)for(let x=0;x<8;x++){
  const i=y*9+x,a=mesh[i],b=mesh[i+1],c=mesh[i+9];
  g.save();g.transform((b[0]-a[0])*8,(b[1]-a[1])*8,(c[0]-a[0])*5,(c[1]-a[1])*5,a[0],a[1]);
  g.drawImage(img,x*img.width/8,y*img.height/5,img.width/8,img.height/5,0,0,1/8+.001,1/5+.001);g.restore();
 }
 g.restore();
}
function paintAnimalImpact(g,fx,p){
 const [,,attack]=animalRigs[fx.id],ink=techniques[fx.id][1],{a,b}=fx,dir=Math.sign(b.x-a.x)||1;
 const basic=fx.kind==='animal-basic',rank=fx.stars||1;
 const len=(basic?18:40)*(1+.14*rank),x=b.x,y=b.y;
 g.save();g.lineCap='round';g.lineJoin='round';
 if(['roar','song','echo','ward','mend','relay'].includes(attack)&&!basic){
  const v=['roar','ward','relay'].includes(attack)?a:b;
  for(let k=0;k<2+rank;k++){const f=(p+k/(2+rank))%1;g.globalAlpha=(1-f)*(1-p);ring(g,v.x,v.y,10+f*(attack==='song'?128:84),ink,4-2*f,attack==='ward'?.88:attack==='roar'?.68:.38)}
 }else if(['rake','rend','scythe','talon','pincer','tusk','jaw','breach'].includes(attack)){
  const mirrored=['pincer','scythe','jaw','breach'].includes(attack);
  for(let k=0;k<(basic?2:3);k++){g.save();g.translate(x,y+k*5);g.scale(dir*(mirrored&&k%2?-1:1),1);slash(g,0,0,len*(.70+.35*p),ink,(k-1)*.46+p*.5);g.restore()}
 }else if(['silk','snare','needle','sting','spear'].includes(attack)){
  const travel=Math.min(1,p*1.8),point={x:a.x+(b.x-a.x)*travel,y:a.y+(b.y-a.y)*travel};
  strokePath(g,[[a.x,a.y],[point.x,point.y]],ink,attack==='silk'?1.5:3);
  if(!basic&&travel===1)for(let k=0;k<5;k++){const t=k*1.256;strokePath(g,[[x,y],[x+len*Math.cos(t),y+len*.7*Math.sin(t)]],ink,2)}
 }else{
  for(let k=0;k<(basic?2:4);k++){const w=len*(.4+p*.65);strokePath(g,[[x-dir*(w+k*6),y-w*.65],[x-dir*k*6,y],[x-dir*(w+k*6),y+w*.65]],ink,3*(1-p)+1)}
 }
 if(p<.42)starburst(g,x,y,'#fff2ce',(basic?9:19)*(1-p));g.restore();
}
