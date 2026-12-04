(() => {
 const strings = new Map(Object.entries({
 "The Last Exchange":"终末交易所","Act III":"第三幕","The Gilded Company":"鎏金战团","The Gilded Company defeated":"已击败鎏金战团",
 "Your crew enters the Last Exchange. Name a legendary recruit at the counter.":"船员将进入终末交易所。可在招募处指定一名传说角色。",
 "Enter the Last Exchange":"进入终末交易所","Legendary contract":"传说契约","Choose a recruit":"选择招募目标","One guaranteed copy on each new shelf.":"每次刷新至少出现一名指定英雄。",
 "Start with 7 gold. Lead your crew through three acts.":"以 7 金币起航，带领队伍挑战三幕远征。","Boss goal · Three-star carry with equipment and cards.":"首领目标 · 用装备和强化卡培养三星核心。",
 "Continue":"继续","New hires wait on the bench. Star upgrades resolve after battle.":"新招募的英雄进入备战席；本场战斗结束后会自动升星。",
 "The Purser":"司库","The Warden":"守望者","The Cartographer":"制图师","Snowball":"滚雪球","Comeback":"后期翻盘","Adaptive":"灵活变阵",
 "Stake the purse":"押注战利品","Winning streak":"连胜分红","Hold the line":"坚守阵线","Deep reserves":"厚积薄发","Turn the flank":"侧翼调动","Survey the field":"勘测地形",
 "Stake 2 gold before battle. A win returns 5 gold.":"战前押下 2 金币，胜利返还 5 金币。","Consecutive victories grant up to 3 extra gold per battle.":"连胜每场额外获得最多 3 金币。",
 "Shield each ally for 8%, 16% or 24% of maximum HP as the acts progress.":"依幕数给全体友军施加 8%、16% 或 24% 最大生命值护盾。",
 "After a victory, recover 2 HP. Each cleared act gives allies 17% power and 12% attack speed.":"胜利回复 2 点统帅生命。每通过一幕，全队攻击和法强提高17%，攻速提高12%。",
 "The front two rows gain 18% health. The back three rows gain 18% attack speed for the next battle.":"下场战斗前两排生命提高 18%，后三排攻速提高 18%。","Each market or forge grants a free shop refresh.":"经过市场或锻炉时获得一次免费刷新。",
 "Power cards":"强化卡","Coiled Spring":"蓄能弹簧","Ward Pennant":"守护旌旗","Broadside":"舷侧齐射","Allies start with 12 extra mana.":"全体开战时额外获得 12 法力。","All allies open battle with a shield worth 10% of maximum HP for 6 seconds.":"全体开战时获得 10% 最大生命值护盾，持续 6 秒。","Basic attack and magic power increase by 10%.":"攻击力和法术强度提高 10%。",
 "Original World":"原初世界","Choose your expedition":"选择远征","World":"世界","Begin expedition":"启程","Back":"返回","Commander health":"统帅生命","Gold":"金币","Command ready":"战术已部署",
 "Passive unlocks after one completed attempt.":"使用此统帅完成一次远征尝试后解锁被动。","Defeat the second boss in Original World.":"击败原初世界第二幕首领后解锁。","Defeat the third boss.":"击败第三幕首领后解锁。",
 "EXP":"经验","Interest":"利息","Buy EXP":"购买经验","HP":"生命",
 "Equipment": "装备", "Equipment bag": "装备背包", "Equipment chest": "装备宝箱", "Open equipment chest": "打开装备宝箱",
 "Physical": "物理", "Magic": "法术", "Defense": "防御",
 "Whalehook": "猎鲸钩", "Gilt Foil": "鎏金刺剑", "Red Sash": "赤绸腰带",
 "Tideglass Lens": "潮汐透镜", "Storm Quill": "风暴羽笔", "Coil Spindle": "发条纺锤",
 "Iron Keel": "铸铁龙骨", "Harbor Helm": "守港头盔", "Mirror Plate": "镜面胸甲",
 "+10% attack speed. Basic hits deal extra physical damage equal to 3% of the target’s maximum health.": "攻速提高 10%。普攻命中时，额外造成相当于目标最大生命值 3% 的物理伤害。",
 "+25% attack and +15 percentage points of critical chance.": "攻击力提高 25%，暴击率增加 15 个百分点。",
 "+15% attack. Heal for an additional 15% of damage dealt.": "攻击力提高 15%，造成伤害时额外回复相当于伤害量 15% 的生命。",
 "+25% magic power. Start battle with an extra 35% of maximum mana.": "法术强度提高 25%。开战时额外获得相当于法力上限 35% 的法力。",
 "+20% magic power. Basic hits also deal magic damage equal to 40% of the bearer’s magic power.": "法术强度提高 20%。普攻命中时，额外造成相当于自身法术强度 40% 的魔法伤害。",
 "+15% attack speed. Each basic hit restores 5 extra mana.": "攻速提高 15%，每次普攻命中额外回复 5 点法力。",
 "+25% maximum health, +20 armor and +15 magic resistance.": "最大生命值提高 25%，护甲增加 20 点，魔抗增加 15 点。",
 "+20% maximum health. Recover 2% of maximum health each second in battle.": "最大生命值提高 20%。战斗中每秒回复自身最大生命值的 2%。",
 "+35 armor. Reflect 30% of health lost to an enemy basic hit back to the attacker as physical damage.": "护甲增加 35 点。受到普攻时，将本次损失生命值的 30% 以物理伤害返还给攻击者。",
 "Choose one item for your bag. Tap a hero to equip it before the next fight.": "选择一件装备放入背包。下次开战前，轻触英雄即可穿戴。",
 "Choose one of three": "装备三选一", "Take equipment": "领取装备", "Empty slot": "空装备位",
 "Return to bag": "放回背包", "Replacing this item returns it to your bag.": "更换后，原装备会退回背包。",
 "Your bag is empty.": "背包里还没有装备。", "Equip": "穿戴", "Transfer": "转移",
 "Transfer from another hero": "从其他英雄转移", "Back to hero": "返回英雄资料",
 "Copies add their stats. Each named item’s special effect triggers once.": "同名装备的属性加成可以叠加，特殊效果只生效一份。",
 "Trait crystal": "羁绊水晶",
 "Earn a chest on the first patrol victory of each act, then every third patrol victory. Elites always drop a chest.": "每幕首次击败巡队可获得一个宝箱，之后每击败三支巡队再得一个。击败精英必得宝箱。",
 "Choose a hero to fit equipment": "选择要穿戴装备的英雄",
 "Saving your training record…": "正在保存训练记录…",
 "Your training record is saved on this device. It will sync the next time you sign in online.": "训练记录已保存在本机，下次联网登录时会自动同步。",
 "Sheltered patrol": "避风巡队", "Veteran patrol": "精锐巡队", "Next stop": "下一站", "Back to my route": "回到当前路线",
 "Spend gold on gear or a trait crystal.": "花费金币购买装备或羁绊水晶。", "No fight · Take 3 gold or a free reroll.": "无需战斗，领取 3 金币或一次免费刷新。",
 "Email": "邮箱", "Password": "密码", "Create account": "创建账号", "Sign in": "登录", "Sign out": "退出登录",
 "Play as guest": "游客模式", "Leave guest mode": "退出游客模式", "Connecting…": "正在连接…",
 "Could not sign out. Try again.": "退出失败，请重试。",
 "Check your email and password.": "请检查邮箱和密码。",
 "Choose a stronger password with at least six characters.": "请设置更强的密码，至少六个字符。",
 "This email already has an account. Sign in to continue.": "这个邮箱已有账号，请登录。",
 "Enter a valid email address.": "请输入有效的邮箱地址。",
 "Too many attempts. Try again later.": "尝试次数过多，请稍后再试。",
 "Could not connect to your account. Try again or play as guest.": "暂时无法连接账号。请重试，或使用游客模式。",
 "Beginner guide": "新手指引", "Place Brindle": "部署布林德尔", "Enter the expedition": "开始远征",
 "I’m Brindle. Tap my portrait, read Prop Wall, then recruit me for one gold. I’ll hold the front.": "我是布林德尔。点开我的肖像，看看「道具城墙」，再花一枚金币招募我。我来守前排！",
 "Drag me to the glowing front line on your half. Mara and Rook can work together from the back.": "把我拖到己方半场发光的前排。玛拉和鲁克留在后排打配合。",
 "That’s my spot. Press Engage. Watch Rook fire a cover shot whenever Mara’s hive releases a beetle.": "就站这儿！点「开始战斗」。留意玛拉的虫巢：每放出一只甲虫，鲁克就会补一发掩护射击。",
 "Watch the beetles and cover shots. Your crew attacks on its own and casts when its mana fills.": "看，甲虫出动，掩护射击跟上！棋子会自动普攻，法力满了就会施放主动技能。",
 "You’re ready for the quay. Choose a route, earn gold, and look for recruits whose skills work together.": "可以出航了！选一条路线，打赢巡逻队赚取金币，再招募能和队友打出配合的棋子。",
 "Drag to position. Tap a hero to inspect.": "拖动棋子布阵，轻触英雄查看资料。",
 "Drag pieces between deployment and holding. Tap to inspect.": "拖动棋子切换上阵位与备战位，轻触查看资料。",
 "Deployment is full. Drag onto a fielded piece to swap.": "上阵位已满，拖到场上的棋子处即可换位。",
 "Details": "详细属性", "Hide details": "收起属性", "Enemy captain": "敌方队长",
 "Heavy hit": "重击", "Every fourth attack deals 165% damage.": "每第四次攻击造成 165% 伤害。",
 "Health": "生命值", "Attack": "攻击力", "Magic power": "法术强度", "Armor": "护甲", "Magic resistance": "魔法抗性",
 "Attacks per second": "每秒攻击次数", "Attack range": "攻击距离", "Starting mana": "初始法力", "Mana": "法力值",
 "Critical chance": "暴击率", "Life steal": "生命偷取", "Shield": "护盾", "Recruit cost": "招募价格",
 "The Second Move": "第二手棋",
 "Greyharbor": "灰港",
 "Greyharbor Quay": "灰港码头",
 "Expedition": "远征",
 "Expedition map": "远征航图",
 "Open expedition map": "打开远征航图",
 "Expedition routes": "远征路线",
 "Act I": "第一幕",
 "Battle trial": "战斗试炼",
 "Formation": "布阵",
 "Your formation": "我方阵容",
 "Formation board": "布阵棋盘",
 "The casting crew": "出战阵容",
 "Crew archive": "角色档案",
 "Greyharbor Field Guide": "灰港角色图鉴",
 "Field guide": "角色图鉴",
 "Close field guide": "关闭图鉴",
 "Filter by faction": "筛选阵营",
 "All factions": "全部阵营",
 "Faction": "阵营",
 "Role": "职业",
 "Faction / Role": "阵营／职业",
 "Characters by faction and role": "按阵营与职业查看角色",
 "hatchlings": "只幼虫",
 "cover shots": "次掩护射击",
 "Enemy": "敌人",
 "Opponent": "对手",
 "Inspect opponent": "查看对手",
 "Choose a piece to position on your half.": "选择一枚棋子，部署在己方半场。",
 "choose a spot on your half to move or swap.": "选择己方半场的位置移动或换位。",
 "Trial settings": "试炼设置",
 "Settings": "设置",
 "Game menu (Esc)": "游戏菜单（Esc）",
 "Return to game": "返回游戏",
 "Return to menu": "返回菜单",
 "Close": "关闭",
 "Proving ground": "试炼场",
 "Encounter history": "战斗历程",
 "Battle record": "战斗记录",
 "Two-star Mara": "二星玛拉",
 "Reset fight": "重置战斗",
 "Iron Ram": "铁角公羊",
 "Glass Moth": "琉璃蛾",
 "Change battle speed": "切换战斗速度",
 "Fight again": "再战一次",
 "Fighting…": "战斗中…",
 "Engage": "开始战斗",
 "Battle": "战斗",
 "Trial complete": "试炼结束",
 "Encounter complete.": "本场战斗已结束。",
 "Formation locked.": "战斗中，阵容已锁定。",
 "Victory": "胜利",
 "Defeat": "战败",
 "Bench": "备战席",
 "Select a fielded piece, then its bench replacement.": "先选择场上的棋子，再选择备战席上要换入的棋子。",
 "Artwork unavailable": "未能加载插画",
 "Position your crew and start the fight.": "布置好阵容后即可开始战斗。",
 "The crew withdraws.": "我方队伍撤退。",
 "The hive": "虫巢",
 "Watch attack": "预览攻击",
 "Active": "主动技能",
 "Full mana": "法力蓄满时释放",
 "Passive": "被动技能",
 "Melee": "近战",
 "Ranged": "远程",
 "Sound": "音效",
 "On": "开",
 "Off": "关",
 "Mask Troupe": "借面戏班",
 "Borrowed Hour": "借时钟楼",
 "Gatepainters": "画门人",
 "Lantern Ferrymen": "引灯渡客",
 "Greyharbor Bookmakers": "灰港押庄人",
 "Marksman": "射手",
 "Duelist": "决斗家",
 "Reaver": "收割者",
 "Arcanist": "秘术师",
 "Bastion": "铁卫",
 "A shared role bonus is active.": "已激活职业羁绊。",
 "Attack speed +10% for allies, +40% for Marksmen": "全队攻速提高 10%，射手提高 40%。",
 "HP, armor and resistance +5% for allies, +15% for Bastions. Grants an opening shield.": "全队生命、护甲和魔抗提高 5%，铁卫提高 15%。开战时获得护盾。",
 "Attack speed for all allies, with a larger bonus for Marksmen.": "提高全队攻速，射手获得更高加成。",
 "Health, defenses and an opening shield for the crew, stronger on Bastions.": "全队获得生命、防御加成和开场护盾，铁卫的效果更强。",
 "Magic attack for all allies, with a larger bonus for Arcanists.": "提高全队法强，秘术师获得更高加成。",
 "Attack and critical chance for all allies, especially Duelists.": "提高全队攻击力和暴击率，决斗家获得更高加成。",
 "Attacks and spells heal their caster for a share of damage dealt, especially for Reavers.": "普攻和技能按造成伤害的比例回复自身生命，收割者回复更多。",
 "Backline Metronome": "后排节拍器",
 "Canvas Barricade": "帆布路障",
 "Allies starting in the back row gain +5% attack speed every 5 seconds. Stacks last for this fight.": "开战时位于最后一排的友军每 5 秒增加 5% 攻速，可叠加至本场战斗结束。",
 "Allies starting in the front row gain a shield worth 14% of their maximum health for 8 seconds.": "开战时位于最前一排的友军获得相当于自身最大生命值 14% 的护盾，持续 8 秒。",
 "Backline Metronome: bottom row gains +5% speed every 5s.": "后排节拍器生效：开战时站在最下排的友军每 5 秒增加 5% 攻速。",
 "Choose bearer": "选择佩戴者",
 "Chandler’s stall": "码头装备摊",
 "Fit out your crew for the rest of this expedition.": "在此购买的装备可在本次远征中持续使用。",
 "Buy crew with gold. Three matching copies make a two-star piece.": "用金币招募棋子。集齐 3 个相同的一星棋子即可升为二星。",
 "Hire a piece to set sail.": "招募至少一枚棋子后即可启航。",
 "Casting counter": "招募处",
 "Signed": "已招募",
 "Recruit": "招募",
 "Already ★★": "已达二星",
 "Completes ★★": "招募后升二星",
 "1 / 3 copies": "已拥有 1/3",
 "Reroll": "刷新",
 "Return to formation": "返回布阵",
 "Continue to chart": "前往航图",
 "Return to chart": "返回航图",
 "Equip to one piece": "由一枚棋子佩戴",
 "Applies to formation": "全队生效",
 "Owned": "已购入",
 "The night watch": "码头守夜人",
 "The watchman offers pay for unloading a late ferry, or a fresh set of recruitment papers.": "帮守夜人卸下晚班渡船的货物可赚取金币，也可以选择领取一份新的招募名单。",
 "Unload the ferry": "帮忙卸货",
 "Take the papers": "领取招募名单",
 "free recruit refresh": "免费刷新招募栏",
 "Greyharbor cleared": "灰港已通关",
 "Expedition ended": "远征结束",
 "Start a new expedition": "开始新的远征",
 "Patrol cleared": "击败巡逻队",
 "Open recruit shop": "前往招募处",
 "View expedition": "查看远征",
 "Rigging Alley": "缆索巷",
 "Lantern Landing": "灯火渡口",
 "Clock Bridge": "钟楼桥",
 "Bell Crossing": "鸣钟渡口",
 "Pip closes the gap with a hook and foil.": "皮普用木钩和花剑迅速逼近对手。",
 "Wisp attacks from three tiles away.": "小灯灵可从 3 格外发动攻击。",
 "Wick can cover the quay with his rifle.": "维克的步枪射程足以覆盖码头。",
 "Toll carries a heavy bronze bell into melee.": "托尔背着沉重的青铜钟近身作战。",
 "Item market": "装备集市",
 "Spend gold on a formation effect or a role crystal.": "花费金币购买全队装备或职业水晶。",
 "Night watch": "守夜人",
 "Collect 3 gold or refresh the casting counter for free.": "获得 3 金币，或免费刷新招募栏。",
 "The boss crossing": "首领关卡",
 "A stop on the quay": "码头中转站",
 "Patrol ahead": "前方有巡逻队",
 "Choose your passage": "选择航线",
 "Hire your crew, chart a passage and break through the harbor guard.": "招募棋子，选择航线，突破灰港的守卫。",
 "Visit the market or meet the night watch.": "前往装备集市，或拜访守夜人。",
 "Choose a patrol. Victory pays 5 gold.": "选择要挑战的巡逻队。获胜可得 5 金币。",
 "Place your crew before the fight.": "战斗前可以调整棋子站位。",
 "Quay": "码头",
 "Boss": "首领",
 "New expedition": "新的远征",
 "Harbor stop": "码头停靠点",
 "+5 gold on victory": "胜利奖励：5 金币",
 "Start with 6 gold to recruit your first pieces.": "用初始的 6 金币招募第一批棋子。",
 "Your crew is ready.": "队伍准备就绪。",
 "Set sail": "启航",
 "Enter market": "进入集市",
 "Meet the watch": "拜访守夜人",
 "Take passage": "选择此路线",
 "Enter formation": "开始布阵",
 "Open Hive": "开启虫巢"
}));
 const unitTranslations={
 "lark": [
  "云雀",
  "缚带箭",
  "满堂喝彩",
  "她的拿手好戏，是一箭把对手的戏服钉在布景上。",
  "将当前目标定身在原地 1.5 秒，并造成相当于攻击力 160%/215% 的物理伤害。",
  "普攻击中被定身或眩晕的敌人时，额外造成相当于攻击力 25%/40% 的物理伤害。"
 ],
 "pip": [
  "皮普",
  "钩步突刺",
  "花步",
  "这名特技剑手用木钩借力，在突刺途中也能变向。",
  "跃至当前目标身旁的空格，造成相当于攻击力 145%/190% 的物理伤害。没有空格时，在原地出剑。",
  "移动至少 1 格后，3 秒内的下一次普攻额外造成相当于攻击力 18%/30% 的物理伤害。每 3 秒最多触发一次。"
 ],
 "vesper": [
  "薇丝珀",
  "红线牵魂",
  "断线",
  "她只需一条舞带，就能把两个对手系进同一出戏。",
  "将最近的两名敌人相连 4 秒。每秒首次有一方损失生命时，另一方受到相当于该损失 30%/45% 的魔法伤害。若只有一名敌人，则直接造成相当于法强 145%/195% 的魔法伤害。",
  "任一相连的敌人倒下时，获得相当于自身最大生命值 15%/22% 的护盾，持续 4 秒。每次连结限触发一次。"
 ],
 "mara": [
  "玛拉",
  "揭幕放虫",
  "育幼",
  "蜂巢也有小小的舞台帷幕。玛拉挑起提线杆，钻出来的却是真正的幼虫。",
  "放出 2/3 只幼虫。每只各算一次召唤，撕咬当前目标，造成相当于法强 90% 的魔法伤害后离场。若目标倒下，改为攻击其他敌人。",
  "每秒首个登场的友方召唤物会为生命比例最低的友军回复相当于玛拉法强 35%/55% 的生命。"
 ],
 "brindle": [
  "布林德尔",
  "道具城墙",
  "加固布景",
  "这名舞台工扛着一堵画了砖纹的木墙，躲在后面迎敌。",
  "为自身施加相当于法强 140%/205% 的护盾，持续 4 秒。",
  "身上有护盾时，额外获得 12/20 点护甲。"
 ],
 "wick": [
  "维克",
  "秒针",
  "第三响",
  "维克透过表盘瞄准，在滴答声中默数每一发子弹。",
  "标记当前目标 2 秒。标记结束时造成物理伤害，数值为攻击力的 100%，加上维克在此期间以普攻使目标损失生命值的 30%/50%。",
  "每完成第 3 次普攻，还会对最近的一名其他敌人造成相当于攻击力 50%/75% 的物理伤害。"
 ],
 "cinch": [
  "辛奇",
  "分秒连斩",
  "节拍正好",
  "这名钟表匠把整场决斗的剑招都卷进了一把发条剑。",
  "连续斩击 3/4 次，每次造成相当于攻击力 70% 的物理伤害。若目标倒下，剩余斩击可转向其相邻的敌人。",
  "对同一目标连续普攻 3 次后，攻速提高 15%/24%，持续 4 秒。再次触发会刷新持续时间。"
 ],
 "mora": [
  "莫拉",
  "追缴欠款",
  "透支",
  "这位讨债人的沙漏里，装着昨天受过的伤。",
  "对当前目标造成相当于攻击力 125%/160% 的物理伤害，并获得持续 4 秒的护盾。护盾值为过去 4 秒内因敌方伤害损失生命值的 35%/50%。",
  "每场战斗首次降至半血以下时，普攻吸血提高 15/24 个百分点，持续 4 秒。"
 ],
 "halden": [
  "哈尔登",
  "午夜停摆",
  "第十三响",
  "午夜的守钟人手持残缺的表盘，唯独少了那根秒针。",
  "使所有敌人眩晕 1.4/2.0 秒。时间恢复流动时，对每名敌人造成相当于法强 145%/190% 的魔法伤害。",
  "战斗进行到第 8 秒时，标记所有存活的敌人一次。下次「午夜停摆」命中时消耗标记，额外造成相当于法强 75%/115% 的魔法伤害。"
 ],
 "cog": [
  "科格",
  "换班哨",
  "打卡钟",
  "黄铜工头一声哨响，连打得正酣的人也会回头。",
  "嘲讽 2 格内的敌人 1.5/2.2 秒，并为自身施加相当于法强 85%/125% 的护盾，持续 3 秒。",
  "每名敌人首次以普攻击中科格时，结算减伤后再减免 18/30 点伤害，最低为 0。"
 ],
 "nib": [
  "尼布",
  "粉线穿箭",
  "换个角度",
  "这名壁画师先弹出一条粉线，再沿着它射穿敌阵。",
  "朝当前目标射出贯穿箭，对沿线的每名敌人造成相当于攻击力 120%/160% 的物理伤害。",
  "传送后的下一次普攻额外造成相当于攻击力 40%/70% 的物理伤害。"
 ],
 "kei": [
  "阿启",
  "侧门突袭",
  "油漆未干",
  "这名屋顶信使能在半空画出门把手，为自己开一条近路。",
  "传送至 3 格内最远敌人的身旁，造成相当于攻击力 175%/230% 的物理伤害。没有空格时，原地攻击当前目标。",
  "每次传送时获得相当于法强 70%/110% 的护盾，持续 3 秒。新护盾替换旧护盾。"
 ],
 "seam": [
  "西姆",
  "裂街",
  "脱线",
  "他的拆线刀能挑开路面，在街上留下一道道吞人的裂缝。",
  "朝最远的敌人斩出一道最多延伸 4 格的裂痕，对命中的敌人造成相当于法强 150%/200% 的魔法伤害，并回复相当于实际扣除生命值 20% 的生命。",
  "传送后在原格留下持续 5 秒的裂隙。首个进入的敌人受到相当于法强 100%/155% 的魔法伤害。同时只能存在一道裂隙。"
 ],
 "umber": [
  "安珀",
  "泼墨成渠",
  "图外之地",
  "这名测绘师用湿墨设下陷阱，等敌人踩进图中。",
  "对当前目标造成相当于法强 135%/180% 的魔法伤害，并在其格子上留下墨迹 4 秒。下一名进入该格的敌人受到相当于法强 65% 的魔法伤害。",
  "主动技能命中已离开起始格的敌人时，伤害提高 15%/25%。"
 ],
 "oriel": [
  "奥里尔",
  "城门大开",
  "迎客结界",
  "奥里尔像一座会走路的城门，连盾牌都是吊闸。",
  "将最远的 2/3 名敌人拉到自己身旁不同的空格。无论能否拉动，每个目标都会受到相当于法强 150%/190% 的魔法伤害，并眩晕 1 秒。",
  "每名友军首次传送时，获得相当于奥里尔法强 160%/235% 的护盾，持续 4 秒。"
 ],
 "fen": [
  "芬",
  "末班渡资",
  "收票人",
  "这位渡客用带倒钩的鱼叉把乘客拉上船。",
  "向生命比例最低的敌人投出鱼叉，造成相当于攻击力 180%/235% 的物理伤害。若将其击倒，为生命比例最低的友军回复相当于法强 80% 的生命。",
  "每当一名非召唤物友军倒下，下次普攻会额外投出一支鱼叉，造成相当于攻击力 65%/100% 的物理伤害。最多储存两支。"
 ],
 "oarlock": [
  "奥洛克",
  "探水长篙",
  "深水区",
  "船夫一篙撑开，就能把一名对手从人群中挑出来。",
  "对当前目标造成相当于攻击力 155%/205% 的物理伤害。若目标正后方有空格，将其推远 1 格。",
  "普攻击中身旁没有队友的敌人时，额外造成相当于攻击力 25%/40% 的物理伤害。"
 ],
 "edda": [
  "埃达",
  "溺者点名",
  "空泊位",
  "这位沉船的提督每次点名，失踪的船员依然会答到。",
  "召唤 1 名水手亡魂，每有一名非召唤物友军倒下便多召唤 1 名，最多 2/3 名。亡魂持续 4 秒，每秒攻击最近的敌人一次，造成相当于埃达法强 45% 的魔法伤害。",
  "每当一名非召唤物友军倒下，回复自身最大生命值的 10%/16%，并获得 6 点法力。每名友军限触发一次。"
 ],
 "wisp": [
  "小灯灵",
  "灯芯微光",
  "初灯",
  "漂浮的点灯人总会先找到最微弱的那束火光。",
  "为生命比例最低的友军回复相当于法强 135%/185% 的生命。",
  "登场后的下一次普攻额外造成相当于法强 45%/75% 的魔法伤害。从备战席入场同样生效。"
 ],
 "toll": [
  "托尔",
  "青铜钟鸣",
  "二度鸣钟",
  "托尔背着青铜钟，站在同伴身后，为对方的招式敲出回声。",
  "为自身和正前方的一名友军各施加相当于法强 105%/150% 的护盾，持续 3 秒。前方无人时，仅自身获得护盾。",
  "每场战斗限一次。正前方友军首次释放自身主动技能后，以原施放者的属性立刻再施放一次，数值效果为原来的 35%/50%。"
 ],
 "rook": [
  "鲁克",
  "跳弹",
  "掩护射击",
  "这名屋顶哨兵盯着增援到场的瞬间，扣下步枪扳机。",
  "射击当前目标，造成相当于攻击力 145%/195% 的物理伤害。",
  "每当一个友方召唤物登场，便对当前目标追加一枪，造成相当于攻击力 35%/55% 的物理伤害。每个召唤物触发一枪。"
 ],
 "sabra": [
  "萨布拉",
  "清算",
  "头彩",
  "这位签约剑客喜欢亲手拿下悬赏。",
  "跃至被悬赏的敌人身旁；若无悬赏，选择当前生命值最低的敌人。造成相当于攻击力 195%/255% 的物理伤害，额外附加目标已损失生命值的 10%，额外伤害上限为攻击力的 150%。没有空格时原地出击。",
  "若萨布拉率先击倒本场战斗的第一名敌人，获得相当于自身最大生命值 20%/30% 的护盾，持续 4 秒，并获得 15 点法力。"
 ],
 "minnow": [
  "小鲦",
  "顺手牵羊",
  "闻血而动",
  "这个码头扒手专挑受伤的对手下手。",
  "撕咬当前目标，造成相当于攻击力 125%/165% 的物理伤害，并回复相当于实际扣除生命值 30% 的生命。",
  "首次对已低于半血的敌人造成伤害时，获得 6/10 点法力。每名敌人限触发一次。"
 ],
 "ledger": [
  "莱杰",
  "逾期费",
  "小字条款",
  "这位盘口记账员数一数有几人围攻，就能给目标开出价码。",
  "标记当前生命值最高的敌人 3 秒。标记结束时造成相当于法强 130%/175% 的魔法伤害。期间每有一名不同的友军普攻击中它，就追加相当于法强 35%/50% 的伤害，最多计入三名友军。",
  "每当敌人完成自身主动技能的施放，立即对其造成相当于法强 30%/50% 的魔法伤害。每秒最多触发一次。"
 ],
 "lockbox": [
  "洛克斯",
  "履约担保",
  "承保人",
  "这名金库搬运工会为站在正后方的队友承保。",
  "为生命比例最低的友军施加相当于法强 150%/210% 的护盾，持续 4 秒。护盾结束时，将剩余护盾值的一半转化为治疗。",
  "为正后方的一名友军分担结算减伤后 12%/20% 的伤害。已分担的伤害无法再次转移。"
 ]
};
 for(const unit of ROSTER){
  const fields=['name','active','passive','concept','skill','effect'];
  fields.forEach((field,i)=>strings.set(unit[field],unitTranslations[unit.id][i]));
 }
 for(const [en,zh] of Object.entries({
  "Act II": "第二幕",
  "Iron Ram Company": "铁角公羊战团",
  "Glass Moth Guard": "琉璃蛾卫队",
  "Inspect enemy squad": "查看敌方阵容",
  "Enemies remaining": "剩余敌人",
  "Defeat the entire guard formation.": "击败守关队伍的所有敌人。",
  "Enemy squad defeated.": "敌方队伍已被击败。",
  "Deployment": "上阵位",
  "Holding spots": "备战位",
  "Holding spots full": "备战位已满",
  "Sell": "出售",
  "Star upgrade": "升星",
  "Deploy a piece to set sail.": "上阵至少一枚棋子后即可启航。",
  "Recruits enter holding spots. Three copies of the same hero at the same star level merge, on stage or in holding.": "招募的棋子先进入备战位。集齐三枚同英雄、同星级的棋子就会自动升星，场上和备战位的棋子都算。",
  "Select a piece, then a slot to move or swap.": "先选一枚棋子，再选择格子移动或与另一枚棋子换位。",
  "Deployment is full. Choose a fielded piece to swap.": "上阵位已满，请选择一枚场上的棋子换位。",
  "Choose a deployment slot or a spot on your half.": "请选择上阵位或己方半场的位置。",
  "Act I of II": "第一幕／共两幕",
  "Act II of II": "第二幕／共两幕",
  "Next slot": "下一上阵位",
  "The gear exchange": "齿轮交易所",
  "The winding room": "上弦室",
  "Wind the great spring": "给主发条上弦",
  "The clockkeeper needs a hand winding the great spring. Take the shift pay or a fresh set of recruitment papers.": "守钟人需要有人帮忙给主发条上弦。你可以领取工钱，也可以选择新的招募名单。",
  "The Clockworks": "钟机工坊",
  "Boss goal": "首领战目标",
  "Six in one role and six in one faction together.": "同时上阵六名同职业棋子和六名同阵营棋子。",
  "Six in one role or one faction.": "上阵六名同职业或同阵营棋子。",
  "Elite patrol": "精英巡队",
  "Patrol": "巡逻队",
  "Crystal forge": "水晶熔炉",
  "Buy equipment and trait crystals.": "购买装备和羁绊水晶。",
  "Take gold or a free reroll.": "领取金币或一次免费刷新。",
  "Choose a free role or faction crystal.": "免费选择一枚职业或阵营水晶。",
  "Defeat the Glass Moth to finish the expedition.": "击败琉璃蛾，完成远征。",
  "Defeat the Iron Ram to reach the Clockworks.": "击败铁角公羊，进入钟机工坊。",
  "Start with 7 gold. Your crew travels through both acts.": "用初始的 7 枚金币招募棋子，带领同一支队伍走过两幕。",
  "Grant an extra faction. The bearer counts toward its faction bonus.": "佩戴者额外获得一个阵营，并计入该阵营的羁绊人数。",
  "Use free reroll": "免费刷新一次",
  "The quay is clear": "灰港码头已通关",
  "Your crew, gold and crystals travel on. In the Clockworks, add a second focus.": "棋子、金币和水晶将随队进入钟机工坊。现在可以选择第二个招募方向。",
  "Enter the Clockworks": "进入钟机工坊",
  "The Clockworks cleared": "钟机工坊已通关",
  "Beyond the quay": "驶离码头",
  "Recruitment focus": "招募方向",
  "Fielded": "已上阵",
  "First focus": "第一招募方向",
  "Second focus": "第二招募方向",
  "Follow my crew": "按现有阵容推荐",
  "Field focused crew": "按招募方向上阵",
  "Future recruit offers favor your focus. Five native pieces and a crystal on a different piece make six.": "之后的招募栏将优先提供符合方向的棋子。上阵五名自带该羁绊的棋子，再让另一名棋子佩戴对应水晶，即可凑齐六名。",
  "Bank winnings": "领取赌金",
  "Borrowed mask": "借用的面具",
  "Portal timing": "传送时机",
  "Choose one free role or faction crystal. Equip it on a piece outside that trait.": "免费选择一枚职业或阵营水晶，让一名没有该羁绊的棋子佩戴。",
  "Forge crystal": "选择要锻造的水晶",
  "Forge and continue": "锻造并继续",
  "Painted passage": "彩绘通道",
  "Reserve arrives": "替补登场",
  "At 2/4/6, one actor borrows a passed-over patrol skill, keeps a second mask to choose from, then two actors perform a borrowed skill.": "上阵 2 名时，一名演员借用未挑战巡队的技能。4 名时可从两个面具中挑选，6 名时两名演员可各用一个面具。",
  "At 2/4/6, the first 1/2/3 clockworkers borrow two opening attacks each. Their next two regular attacks repay the time.": "上阵 2／4／6 名时，前 1／2／3 名成员各预支两次开场普攻，随后跳过两次普攻来偿还时间。",
  "At 2/4/6, a painter swaps places with a partner at 3 seconds, can set the swap time, then a second pair also swaps.": "上阵 2 名时，一名画门人在第 3 秒与搭档换位。4 名时可设定换位时间，6 名时第二对搭档也会换位。",
  "At 2/4/6, a fallen ferryman calls a reserve for five seconds, then for the whole fight, then two ferrymen can call different reserves.": "上阵 2 名时，一名渡客倒下可召来替补 5 秒。4 名时替补留到战斗结束，6 名时两名渡客可分别召来不同替补。",
  "Win with 2/4/6 bookmakers to grow a gold pot. Bank it between fights or risk it for a larger payout on the next win.": "上阵 2／4／6 名押庄人获胜，可按档位累积赌金。两战之间可以领取，也可押下赌金，争取连胜后的更高回报。"
}))strings.set(en,zh);
 for(const [en,zh] of Object.entries(animalLexicon))strings.set(en,zh);
 const exact=s=>strings.get(s)??s;
 const patterns=[
  [/^Equipment slot (\d+)$/,n=>'装备位 '+n],
  [/^(\d+) enemies$/,n=>n+' 名敌人'],
  [/^Completes (★+)$/,stars=>'招募后升至 '+stars],
  [/^(Deployment slot|Holding spot) (\d+)$/,(row,i)=>(row==='Holding spot'?'备战位':'上阵位')+' '+i],
  [/^(.+) (★+)$/,(hero,stars)=>exact(hero)+' '+stars],
  [/^Stop (\d+)\/13$/,n=>'第 '+n+' 站／共 13 站'],
  [/^(\d+) s$/,n=>n+' 秒'],
  [/^Equip (.+) Crystal$/,role=>'装备'+exact(role)+'水晶'],
  [/^(.+) Crystal$/,role=>exact(role)+'水晶'],
  [/^Give one piece the (.+) role alongside its own\. Counts toward the role bonus\.$/,role=>'使一枚棋子额外获得「'+exact(role)+'」职业，并计入该职业的羁绊人数。'],
  [/^([+\d]+) (?:g|gold)$/,n=>n+' 金币'],
  [/^(\d+) tiles?$/,n=>n+' 格'],
  [/^([\d.]+(?: \/ [\d.]+)?) (HP|ATK|MAG|attack|armor|magic resistance\.)$/,(n,stat)=>n+' '+({HP:'生命',ATK:'攻击',MAG:'法强',attack:'攻击',armor:'护甲','magic resistance.':'魔抗'})[stat]],
  [/^(\d+) fielded\. (.+) Bonus tiers at 2, 4 and 6 different pieces\.$/,(n,desc)=>'已上阵 '+n+' 名。'+exact(desc)+'上阵 2、4、6 名不同棋子时分别解锁对应档位。'],
  [/^(\d+) fielded$/,n=>'已上阵 '+n+' 名'],
  [/^(.+) (\d+\/\d+|×\d+|★★)$/, (name,n)=>exact(name)+' '+n],
  [/^(.+) (reached ★★\.|joined your formation\.|is on your bench\.|approaches\.|defeated\.|lands a heavy hit\.|falls\.|attack demonstration)$/, (name,ending)=>exact(name)+({'reached ★★.':'升至二星。','joined your formation.':'已加入阵容。','is on your bench.':'已进入备战席。','approaches.':'逼近了。','defeated.':'已被击败。','lands a heavy hit.':'发动重击。','falls.':'倒下了。','attack demonstration':'的攻击演示'})[ending]],
  [/^Column (\d+), row (\d+)(?:, (.+))?$/, (x,y,name)=>'第 '+x+' 列，第 '+y+' 行'+(name?'，'+exact(name):'')],
  [/^The hive releases (\d+) beetles\.$/,n=>'虫巢放出了 '+n+' 只幼虫。'],
  [/^Toll echoes (.+)’s first cast when they start in this formation\.$/,n=>'以此阵型开战时，托尔会让'+exact(n)+'的首次主动技能再触发一次。'],
  [/^Second Ring repeats (.+)’s cast\.$/,n=>'二度鸣钟使'+exact(n)+'的技能再次触发。'],
  [/^(\d+) cover shots$/,n=>n+' 次掩护射击'],
  [/^back-row speed \+(\d+)%$/,n=>'后排攻速 +'+n+'%'],
  [/^Speed ×(\d+)$/,n=>n+' 倍速']
 ];
 function translated(s){
  if(strings.has(s))return strings.get(s);
  // Split compound labels only after checking complete phrases and field-guide prose.
  for(const sep of [' — ',' → ',' · ']){
   if(s.includes(sep))return s.split(sep).map(translated).join(sep);
  }
  for(const [pattern,format] of patterns){
   const match=pattern.exec(s);if(match)return format(...match.slice(1));
  }
  return s;
 }
 const language=document.getElementById('language'),pref='second-move-language';
 const originals=new WeakMap(),attributes=['title','aria-label'];
 let active='en';
 function localizeValue(node,key,read,write){
  const value=read();if(!value)return;
  let fields=originals.get(node),saved=fields?.get(key);
  if(active==='en'){
   if(saved&&value===saved.translated)write(saved.english);
   fields?.delete(key);return;
  }
  if(saved&&value===saved.translated)return;
  const stripped=value.trim();
  if(!/[a-z]/i.test(stripped)){fields?.delete(key);return}
  const tr=translated(stripped);
  if(tr===stripped){fields?.delete(key);return}
  const localized=value.slice(0,value.indexOf(stripped))+tr+value.slice(value.indexOf(stripped)+stripped.length);
  if(!fields){fields=new Map();originals.set(node,fields)}
  fields.set(key,{english:value,translated:localized});write(localized);
 }
 function apply(node){
  if(node.nodeType===3){localizeValue(node,'text',()=>node.data,v=>{node.data=v});return}
  if(node.nodeType!==1||['SCRIPT','STYLE','CANVAS'].includes(node.tagName))return;
  for(const key of attributes)if(node.hasAttribute(key))localizeValue(node,key,()=>node.getAttribute(key),v=>node.setAttribute(key,v));
  for(const child of node.childNodes)apply(child);
 }
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='childList')record.addedNodes.forEach(apply);
   else if(record.type==='characterData')apply(record.target);
   else {const node=record.target,key=record.attributeName;localizeValue(node,key,()=>node.getAttribute(key),v=>node.setAttribute(key,v))}
  }
 });
 function setLanguage(value){
  observer.disconnect();active=value==='zh-CN'?'zh-CN':'en';
  language.value=active;document.documentElement.lang=active;
  document.title=active==='zh-CN'?'第二手棋 · 灰港':'The Second Move · Greyharbor';
  apply(document.body);
  if(active==='zh-CN')observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:attributes,childList:true,characterData:true});
 }
 language.addEventListener('change',()=>{setLanguage(language.value);try{localStorage.setItem(pref,active)}catch{}});
 let saved='en';try{saved=localStorage.getItem(pref)||'en'}catch{}setLanguage(saved);
})();
