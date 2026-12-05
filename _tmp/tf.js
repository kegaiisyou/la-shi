module.exports= [
    /* arena 0 · 下水道 */
    { arena:0, art:'slime',    name:'便便史莱姆', hp:30,  atk:5,  def:0,  reward:{items:[{id:'shards',n:1}]}, rr:10, stars:1 },
    { arena:0, art:'guard',    name:'压缩卫兵',   hp:50,  atk:8,  def:1,  reward:{items:[{id:'shards',n:1}]}, rr:15, stars:1 },
    { arena:0, art:'rat',      name:'下水道巨鼠', hp:80,  atk:12, def:2,  reward:{items:[{id:'shards',n:2}]}, rr:22, stars:1 },
    /* arena 1 · 化粪池 */
    { arena:1, art:'ghost',    name:'沼气幽灵',   hp:110, atk:15, def:3,  reward:{items:[{id:'shards',n:2}]}, rr:30, stars:1 },
    { arena:1, art:'knight',   name:'干粪砖骑士', hp:150, atk:19, def:4,  reward:{items:[{id:'shards',n:3}]}, rr:40, stars:2 },
    { arena:1, art:'beast',    name:'发酵巨兽',   hp:200, atk:22, def:5,  reward:{items:[{id:'essence',n:1},{id:'shards',n:3}]}, rr:60, stars:2, elite:true },
    /* arena 2 · 宇宙厕所 */
    { arena:2, art:'plunger',  name:'马桶搋子守卫', hp:280, atk:28, def:6,  reward:{items:[{id:'shards',n:4}]}, rr:80, stars:2 },
    { arena:2, art:'gold',     name:'黄金便便守卫', hp:380, atk:34, def:8,  reward:{items:[{id:'shards',n:5},{id:'essence',n:1}]}, rr:110, stars:2 },
    { arena:2, art:'alien',    name:'外星触手屎',   hp:500, atk:42, def:10, reward:{items:[{id:'shards',n:6},{id:'essence',n:1}]}, rr:150, stars:2 },
    /* arena 3 · 卫生纸神殿 */
    { arena:3, art:'alchemy',  name:'便便炼金师',   hp:680, atk:50, def:12, reward:{items:[{id:'shards',n:8},{id:'essence',n:2}]}, rr:200, stars:3 },
    { arena:3, art:'queen',    name:'卫生纸女王',   hp:900, atk:60, def:15, reward:{items:[{id:'essence',n:4},{id:'shards',n:12}]}, rr:300, stars:3, boss:true },
    /* arena 4 · 火山口 */
    { arena:4, art:'lava_slime',    name:'岩浆史莱姆',    hp:1100, atk:72, def:18, reward:{items:[{id:'diamond',n:1},{id:'essence',n:1}]}, rr:350, stars:3 },
    { arena:4, art:'lava_guard',    name:'烈焰卫兵',       hp:1400, atk:80, def:22, reward:{items:[{id:'diamond',n:2},{id:'essence',n:1}]}, rr:450, stars:3 },
    /* arena 5 · 深渊地带 */
    { arena:5, art:'abyss_rat',      name:'深渊巨鼠',       hp:1700, atk:95, def:28, reward:{items:[{id:'shards',n:3},{id:'shards',n:8}]}, rr:550, stars:3 },
    { arena:5, art:'abyss_ghost',    name:'深渊幽灵',       hp:2000, atk:108, def:32, reward:{items:[{id:'shards',n:4},{id:'shards',n:10}]}, rr:700, stars:3 },
    /* arena 6 · 遗忘神殿 */
    { arena:6, art:'ruin_priest',  name:'神殿祭司',       hp:2600, atk:125, def:40, reward:{items:[{id:'essence',n:3},{id:'shards',n:15}]}, rr:900, stars:4, boss:true },
    { arena:6, art:'ruin_void',    name:'暗物质守卫',     hp:3200, atk:140, def:48, reward:{items:[{id:'essence',n:5},{id:'shards',n:20}]}, rr:1200, stars:4, elite:true },
    { arena:6, art:'ruin_goddess',    name:'遗忘女神',       hp:4000, atk:165, def:55, reward:{items:[{id:'diamond',n:3},{id:'essence',n:8}]}, rr:1600, stars:5, boss:true },
    /* arena 7 · 骷髅排水渠（旧管线里爬出来的东西） */
    { arena:7, art:'beetle',  tint:'t-ash',   name:'锈蚀屎壳郎',   hp:4600, atk:150, def:42, reward:{items:[{id:'shards',n:10},{id:'ore',n:2}]}, rr:1500, stars:4 },
    { arena:7, art:'rat',     tint:'t-ash',   name:'白骨鼠王',     hp:5200, atk:162, def:46, reward:{items:[{id:'shards',n:12},{id:'diamond',n:1}]}, rr:1700, stars:4 },
    { arena:7, art:'knight',  tint:'t-ash',   name:'锈甲卫兵长',   hp:6000, atk:176, def:54, reward:{items:[{id:'diamond',n:2},{id:'essence',n:3}]}, rr:2000, stars:4, boss:true },
    /* arena 8 · 云端马桶 */
    { arena:8, art:'ghost',   tint:'t-sky',   name:'云汽幽灵',     hp:7000, atk:190, def:58, reward:{items:[{id:'diamond',n:2},{id:'essence',n:3}]}, rr:2400, stars:4 },
    { arena:8, art:'plunger', tint:'t-sky',   name:'云端搋子兵',   hp:8000, atk:205, def:64, reward:{items:[{id:'diamond',n:3},{id:'essence',n:4}]}, rr:2700, stars:4 },
    { arena:8, art:'queen',   tint:'t-sky',   name:'云端瓷后',     hp:9200, atk:220, def:72, reward:{items:[{id:'diamond',n:4},{id:'essence',n:6}]}, rr:3200, stars:5, boss:true },
    /* arena 9 · 虚空尽头 */
    { arena:9, art:'alien',   tint:'t-void',  name:'虚空触须',     hp:10500, atk:240, def:80, reward:{items:[{id:'diamond',n:4},{id:'essence',n:6}]}, rr:3800, stars:5 },
    { arena:9, art:'ruin_void', tint:'t-void', name:'湮灭之影',    hp:12000, atk:260, def:88, reward:{items:[{id:'diamond',n:6},{id:'essence',n:8}]}, rr:4400, stars:5 },
    { arena:9, art:'ruin_goddess', tint:'t-void', name:'虚空吞食者', hp:14000, atk:285, def:96, reward:{items:[{id:'diamond',n:10},{id:'essence',n:12}]}, rr:5200, stars:5, boss:true },
    /* ---- 之后新增的怪一律追加在末尾，避免打乱旧索引与存档 ---- */
    { arena:0, art:'diaper',   name:'湿纸尿裤怪', hp:45,   atk:6,   def:1,  reward:{items:[{id:'shards',n:1}]}, rr:12, stars:1 },
    { arena:0, art:'soap',     name:'肥皂泡怪',   hp:60,   atk:10,  def:1,  reward:{items:[{id:'shards',n:1}]}, rr:18, stars:1 },
    { arena:1, art:'spore',    name:'孢子便便菇', hp:150,  atk:18,  def:3,  reward:{items:[{id:'shards',n:2},{id:'moss',n:2}]}, rr:35, stars:1 },
    { arena:1, art:'worm',     name:'便便蚯蚓',   hp:180,  atk:21,  def:4,  reward:{items:[{id:'shards',n:2},{id:'moss',n:3}]}, rr:45, stars:2 },
    { arena:2, art:'orbitpoop',name:'轨道便便',   hp:420,  atk:38,  def:9,  reward:{items:[{id:'shards',n:5},{id:'ore',n:2}]}, rr:130, stars:2 },
    { arena:3, art:'scroll',   name:'卷纸信徒',   hp:780,  atk:56,  def:14, reward:{items:[{id:'shards',n:9},{id:'tissue',n:2}]}, rr:240, stars:3 },
    { arena:4, art:'lava_worm',name:'熔岩蛆',     hp:1250, atk:78,  def:20, reward:{items:[{id:'diamond',n:1},{id:'essence',n:1}]}, rr:420, stars:3 },
    { arena:5, art:'hound',    name:'深渊猎犬',   hp:1850, atk:102, def:30, reward:{items:[{id:'diamond',n:1},{id:'shards',n:8}]}, rr:640, stars:3 },
    { arena:6, art:'scribe',   name:'抄经傀儡',   hp:3000, atk:135, def:44, reward:{items:[{id:'essence',n:3},{id:'crystal',n:1}]}, rr:1100, stars:4 },
    { arena:7, art:'spider',   name:'锈管蜘蛛',   hp:5500, atk:170, def:50, reward:{items:[{id:'diamond',n:2},{id:'ore',n:4}]}, rr:1900, stars:4 },
    { arena:8, art:'cloudpuff',name:'云棉怪',     hp:8500, atk:212, def:66, reward:{items:[{id:'diamond',n:3},{id:'tissue',n:4}]}, rr:2900, stars:4 },
    { arena:9, art:'eye',      name:'虚无之眼',   hp:13000,atk:275, def:90, reward:{items:[{id:'diamond',n:7},{id:'essence',n:9}]}, rr:4900, stars:5 }
  ];

  /* ---- 挑战塔专属楼层：只爬塔，不做探索。每层都是精英，一场地三层（第三层是守卫） ---- */
