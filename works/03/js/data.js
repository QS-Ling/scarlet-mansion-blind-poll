/* ==========================================================================
   紅魔館 · 设定档案与数据中心 (data.js)
   ========================================================================== */
window.SDM = window.SDM || {};

window.SDM.ROOMS = [
  {
    id: 'gate',
    floor: 'EXTERIOR · 雾之湖畔',
    shortFloor: 'EXTERIOR',
    name: '正门与雾之湖',
    enName: 'MAIN GATE & MISTY LAKE',
    sub: '红白铁门 · 湖畔红雾',
    glyph: '⛩',
    guardian: '红美铃 (门番)',
    danger: '危险度: ★★★☆☆',
    image: './assets/hero-mansion.jpg',
    imagePosition: '42% 52%',
    imageFilter: 'brightness(0.86) contrast(1.06)',
    imageScale: 1,
    tint: 'linear-gradient(180deg, rgba(16, 42, 34, 0.14) 0%, rgba(12, 4, 9, 0.88) 100%)',
    fxSvg: '',
    description:
      '矗立在幻想乡雾之湖畔的绯红洋馆正门。高耸的铸铁雕花大门隔绝了湖面的清凉水雾与馆内浓郁的红魔气息。虽然外观庄严肃穆，但偶尔会撞见在门廊树荫下打盹的门番——可别因此轻视她，一旦有人擅闯，七彩气功波便会如台风般席卷而来。',
    metrics: [
      { label: '红雾浓度', value: 84 },
      { label: '空间异变度', value: 42 },
      { label: '入侵拦截率', value: 78 }
    ],
    hotspots: [
      { x: 24, y: 58, icon: '✦', text: '【雾之湖倒影】血月倒映在漆黑湖面上，妖精与冰精琪露诺常在远岸喧闹。' },
      { x: 52, y: 46, icon: '◈', text: '【猩红尖顶】全馆几乎没有采光窗，只为让惧怕阳光的吸血鬼主人在白昼亦能安步。' },
      { x: 76, y: 66, icon: '❖', text: '【门番警戒区】红美铃最喜欢的午睡花坛，残留着淡淡的太极「气」的波动。' }
    ]
  },
  {
    id: 'foyer',
    floor: '1F · 绯红大堂',
    shortFloor: '1ST FLOOR',
    name: '大堂与红毯长廊',
    enName: 'GRAND FOYER & CRIMSON HALL',
    sub: '哥特穹顶 · 玫瑰彩窗',
    glyph: '♛',
    guardian: '十六夜咲夜 & 妖精女仆队',
    danger: '危险度: ★★★★☆',
    image: './assets/crimson-hall.jpg',
    imagePosition: '50% 52%',
    imageFilter: 'brightness(0.88) contrast(1.08)',
    imageScale: 1,
    tint: 'linear-gradient(180deg, rgba(138, 12, 38, 0.16) 0%, rgba(12, 4, 9, 0.88) 100%)',
    fxSvg: '',
    description:
      '推开沉重的红木大门，映入眼帘的是极尽巴洛克奢华的大堂。巨大的哥特式玫瑰彩绘玻璃将血月过滤成深邃的猩红光瀑，铺满金丝刺绣的绯红绒毯直通二层阶梯。空气中弥漫着红茶与玫瑰的芬芳，妖精女仆们在完美潇洒的女仆长指挥下穿梭不息。',
    metrics: [
      { label: '红茶香气指数', value: 96 },
      { label: '空间扩张倍率', value: 88 },
      { label: '银器整洁度', value: 100 }
    ],
    hotspots: [
      { x: 50, y: 28, icon: '✦', text: '【绯红玫瑰窗】高逾十米的彩绘玻璃，折射出红魔馆标志性的血色光晕。' },
      { x: 30, y: 68, icon: '◈', text: '【空间魔术痕迹】咲夜通过操纵时间与空间，令洋馆内部远比外观更加辽阔。' },
      { x: 72, y: 60, icon: '❖', text: '【午后茶会银器】摆放着蕾米莉亚偏爱的红茶茶具，茶杯中盛着神秘的“红茶”。' }
    ]
  },
  {
    id: 'library',
    floor: 'B1 · 巴瓦鲁魔法图书馆',
    shortFloor: 'BASEMENT 1',
    name: '巴瓦鲁魔法图书馆',
    enName: 'VOILE, THE MAGIC LIBRARY',
    sub: '无窗书海 · 七曜魔导',
    glyph: '✶',
    guardian: '帕秋莉·诺蕾姬 & 小恶魔',
    danger: '危险度: ★★★★☆',
    image: './assets/crimson-hall.jpg',
    imagePosition: '22% 42%',
    imageFilter: 'hue-rotate(255deg) saturate(1.25) brightness(0.68) contrast(1.16)',
    imageScale: 1.18,
    tint: 'linear-gradient(180deg, rgba(72, 22, 120, 0.34) 0%, rgba(10, 4, 16, 0.92) 100%)',
    fxSvg: `
      <svg viewBox="0 0 800 365" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="libGlow" cx="50%" cy="48%" r="42%">
            <stop offset="0%" stop-color="rgba(168,85,247,0.34)"/>
            <stop offset="100%" stop-color="transparent"/>
          </radialGradient>
        </defs>
        <rect width="800" height="365" fill="url(#libGlow)"/>
        <g class="fx-spin-slow" style="transform-origin:400px 175px" opacity="0.55">
          <circle cx="400" cy="175" r="112" fill="none" stroke="#c084fc" stroke-width="1.2" stroke-dasharray="6 6"/>
          <circle cx="400" cy="175" r="82" fill="none" stroke="#f5df98" stroke-width="1" opacity="0.7"/>
          <circle cx="400" cy="63" r="6" fill="#ef4444"/>
          <circle cx="487" cy="105" r="6" fill="#3b82f6"/>
          <circle cx="509" cy="200" r="6" fill="#22c55e"/>
          <circle cx="448" cy="276" r="6" fill="#facc15"/>
          <circle cx="352" cy="276" r="6" fill="#f59e0b"/>
          <circle cx="291" cy="200" r="6" fill="#f8fafc"/>
          <circle cx="313" cy="105" r="6" fill="#a855f7"/>
        </g>
      </svg>`,
    description:
      '深藏于红魔馆地下的浩瀚知识迷宫。这里没有一扇通往外界的窗户，以防止阳光令古老羊皮卷褪色。无数红木书架直插阴暗穹顶，收藏着足以覆盖整个幻想乡的魔导书、星象仪与炼金笔记——同时也常年遭受某位黑白魔法使的“借阅”威胁。',
    metrics: [
      { label: '七曜魔力密度', value: 99 },
      { label: '藏书总量', value: 100 },
      { label: '雾雨魔理沙出没率', value: 92 }
    ],
    hotspots: [
      { x: 28, y: 42, icon: '✦', text: '【悬浮魔导书】帕秋莉亲手撰写的七曜魔导书，书页间流淌着火水木金土日月的魔力。' },
      { x: 54, y: 55, icon: '◈', text: '【贤者之石祭坛】七枚元素光球在此共鸣，构筑起不动的大图书馆核心结界。' },
      { x: 78, y: 38, icon: '❖', text: '【小恶魔整理架】标记着“已被魔理沙借走（未还）”的空白书格。' }
    ]
  },
  {
    id: 'clocktower',
    floor: '3F · 绯红钟楼与阳台',
    shortFloor: 'CLOCK TOWER',
    name: '绯红钟楼与月下阳台',
    enName: 'SCARLET CLOCK TOWER & BALCONY',
    sub: '永恒时计 · 银刃寒光',
    glyph: '⏱',
    guardian: '十六夜咲夜',
    danger: '危险度: ★★★★★',
    image: './assets/crimson-hall.jpg',
    imagePosition: '64% 38%',
    imageFilter: 'hue-rotate(195deg) saturate(0.9) brightness(0.76) contrast(1.16)',
    imageScale: 1.24,
    tint: 'linear-gradient(180deg, rgba(28, 68, 118, 0.28) 0%, rgba(8, 6, 16, 0.9) 100%)',
    fxSvg: `
      <svg viewBox="0 0 800 365" preserveAspectRatio="xMidYMid slice">
        <g class="fx-spin-slow" style="transform-origin:400px 175px" opacity="0.45">
          <circle cx="400" cy="175" r="126" fill="none" stroke="#bae6fd" stroke-width="1.3" stroke-dasharray="3 8"/>
          <circle cx="400" cy="175" r="96" fill="none" stroke="#7dd3fc" stroke-width="1"/>
        </g>
      </svg>`,
    description:
      '俯瞰整个雾之湖的最高阳台与钟楼核心。巨大的青铜齿轮在猩红月色下低沉运转，偶尔却会毫无征兆地陷入死寂——那是完美潇洒的女仆长按下了怀表。于此迎战红魔馆的异变解决者，必须直面停滞时间中凭空浮现的百柄银色飞刀。',
    metrics: [
      { label: '时间扭曲指数', value: 100 },
      { label: '银刃密度', value: 97 },
      { label: '月光澄澈度', value: 95 }
    ],
    hotspots: [
      { x: 50, y: 35, icon: '⏱', text: '【巨型青铜表盘】时针每逢午夜指向 XII，与咲夜的银怀表产生共振。' },
      { x: 25, y: 55, icon: '✦', text: '【悬停飞刀阵】肉眼无法捕捉的瞬间，数十柄银质飞刀早已封锁全部退路。' },
      { x: 75, y: 65, icon: '❖', text: '【血月观景廊】红雾散尽后，蕾米莉亚与咲夜常在此共赏幻想乡的夜空。' }
    ]
  },
  {
    id: 'chamber',
    floor: '4F · 主人寝殿',
    shortFloor: 'TOP FLOOR',
    name: '主人的绯红寝殿',
    enName: "REMILIA'S CRIMSON CHAMBER",
    sub: '命运红线 · 血月王座',
    glyph: '🦇',
    guardian: '蕾米莉亚·斯卡雷特',
    danger: '危险度: ★★★★★',
    image: './assets/hero-mansion.jpg',
    imagePosition: '62% 24%',
    imageFilter: 'saturate(1.28) brightness(0.8) contrast(1.14)',
    imageScale: 1.22,
    tint: 'linear-gradient(180deg, rgba(190, 14, 48, 0.26) 0%, rgba(12, 3, 7, 0.92) 100%)',
    fxSvg: `
      <svg viewBox="0 0 800 365" preserveAspectRatio="xMidYMid slice">
        <path d="M0 240 Q 250 120 460 190 T 800 95" fill="none" stroke="rgba(255,60,95,0.42)" stroke-width="1.5"/>
        <path d="M0 130 Q 320 260 540 150 T 800 260" fill="none" stroke="rgba(212,175,55,0.34)" stroke-width="1.2"/>
      </svg>`,
    description:
      '位于洋馆顶层的猩红圣殿，红魔馆真正主人——蕾米莉亚·斯卡雷特的居所。猩红丝绒帷幔环绕着华丽的蕾丝天鹅绒棺榻，巨大的落地穹顶窗外是触手可及的巨大血月。在这里，只需轻轻一挥手，命运的轨迹与神枪冈格尼尔便会同时降临。',
    metrics: [
      { label: '大小姐威严值', value: 100 },
      { label: '命运干涉强度', value: 98 },
      { label: '红雾源头浓度', value: 100 }
    ],
    hotspots: [
      { x: 48, y: 24, icon: '✦', text: '【血月天穹】红雾异变的起点，遮蔽幻想乡盛夏烈日的绯红之幕自此蔓延。' },
      { x: 32, y: 60, icon: '◈', text: '【绯红命运之丝】隐约可见缠绕于虚空的红线，编织着无法违逆的宿命。' },
      { x: 70, y: 52, icon: '❖', text: '【神枪残影】炽烈血光凝结成枪形，即使偏离也必将命中注定之物。' }
    ]
  },
  {
    id: 'basement',
    floor: 'B2 · 深渊封印室',
    shortFloor: 'EXTRA STAGE',
    name: '深渊封印地下室',
    enName: 'THE SEALED BASEMENT',
    sub: '495年封印 · 七彩棱晶',
    glyph: '❖',
    guardian: '芙兰朵露·斯卡雷特',
    danger: '危险度: EX (禁忌)',
    image: './assets/sealed-basement.jpg',
    imagePosition: '50% 48%',
    imageFilter: 'brightness(0.92) contrast(1.08) saturate(1.12)',
    imageScale: 1,
    tint: 'linear-gradient(180deg, rgba(12, 4, 18, 0.14) 0%, rgba(10, 3, 12, 0.88) 100%)',
    fxSvg: '',
    description:
      '位于红魔馆最深处的隐秘地下室，连大门铁锁都铭刻着层层抑制魔力的咒印。四百九十五年来，恶魔之妹芙兰朵露静静栖居于此。黑暗石壁间，唯有那对如枝形吊灯般璀璨的七彩水晶羽翼折射出梦幻而致命的虹光——「要和我一起玩弹幕游戏吗？」',
    metrics: [
      { label: '破坏力评估', value: 100 },
      { label: '水晶折射虹度', value: 100 },
      { label: '生还概率', value: 12 }
    ],
    hotspots: [
      { x: 50, y: 48, icon: '❖', text: '【七彩水晶羽翼】红橙黄绿青蓝紫七枚魔力棱晶，每一次闪烁都伴随着破坏的目。' },
      { x: 24, y: 62, icon: '✦', text: '【禁忌「莱瓦汀」余烬】石柱上残留着足以斩断夜空的炽烈炎剑焦痕。' },
      { x: 77, y: 42, icon: '◈', text: '【帕秋莉的雨幕封印】通往外界的铁门被多层流动水魔法封锁，唯恐这位妹妹擅自外出。' }
    ]
  }
];

/* ==========================================================================
   6 位红魔馆核心人物数据 & 专属哥特纹章 SVG
   ========================================================================== */
window.SDM.RESIDENTS = [
  {
    id: 'remilia',
    roman: 'ARCANA I',
    name: '蕾米莉亚·斯卡雷特',
    shortName: '蕾米莉亚',
    enName: 'Remilia Scarlet',
    epithet: '永远鲜红的幼月',
    role: '红魔馆馆主 · 吸血鬼',
    species: '吸血鬼 · 500岁',
    accent: '#ef2346',
    glow: 'rgba(239, 35, 70, 0.5)',
    crystals: ['#ef2346', '#9b0f26', '#d4af37', '#9b0f26', '#ef2346'],
    quote: '「这么美的月夜，不来一场华丽的弹幕之舞岂不可惜？放心，你的命运早已握在我的掌心。」',
    ability: '操纵命运程度的能力',
    spell: '神枪「冈格尼尔之枪」 / 红符「不夜城红色」',
    spellIndex: 0,
    fxLabel: '降下绯红命运之光',
    lore: '红魔馆的主人，拥有深蓝色羽翼与威严气度的少女形态吸血鬼。虽然举止优雅高傲、自称拥有绝对威严，实则充满孩童般的好奇心与任性。因讨厌阳光而释放覆盖幻想乡的“红雾”，由此拉开了东方红魔乡与符卡规则时代的序幕。',
    stats: [
      { label: '魔力与身体能力', value: 96, color: '#ef2346' },
      { label: '命运干涉', value: 99, color: '#d4af37' },
      { label: '大小姐威严', value: 94, color: '#f43f5e' },
      { label: '抗日照耐性', value: 18, color: '#a855f7' }
    ],
    svg: `
      <svg viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="46" stroke="#d4af37" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.65"/>
        <circle cx="60" cy="54" r="24" fill="rgba(239,35,70,0.28)" stroke="#ef2346" stroke-width="2"/>
        <path d="M60 16 L60 104" stroke="#f5df98" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="60,8 67,26 60,22 53,26" fill="#ff3b5c"/>
        <path d="M58 58 C42 40, 20 44, 14 60 C24 58, 30 66, 26 76 C36 68, 46 68, 56 72" fill="rgba(220,25,60,0.45)" stroke="#ff5c7a" stroke-width="1.6"/>
        <path d="M62 58 C78 40, 100 44, 106 60 C96 58, 90 66, 94 76 C84 68, 74 68, 64 72" fill="rgba(220,25,60,0.45)" stroke="#ff5c7a" stroke-width="1.6"/>
        <circle cx="60" cy="58" r="5" fill="#f5df98"/>
      </svg>`
  },
  {
    id: 'flandre',
    roman: 'ARCANA II',
    name: '芙兰朵露·斯卡雷特',
    shortName: '芙兰朵露',
    enName: 'Flandre Scarlet',
    epithet: '恶魔之妹 · 禁忌存在',
    role: '地下室的幼妹 · 吸血鬼',
    species: '吸血鬼 · 495岁',
    accent: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.55)',
    crystals: ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'],
    quote: '「把一切物体的“目”握在手里，只要轻轻“咔嚓”一下——呐，接下来换你陪我玩吧？」',
    ability: '破坏一切程度的能力',
    spell: '禁忌「四重存在」 / 禁忌「莱瓦汀」',
    spellIndex: 1,
    fxLabel: '绽放七彩棱晶羽翼',
    lore: '蕾米莉亚的亲妹妹，也是红魔馆最深的秘密。背后生长着挂满七色发光水晶的奇异羽翼。因力量过于恐怖且难以自控，已在地下室度过了近五个世纪的时光。天真无邪的笑容背后，潜藏着足以令幻想乡颤栗的绝对毁灭之力。',
    stats: [
      { label: '破坏上限', value: 100, color: '#ef4444' },
      { label: '弹幕狂气', value: 99, color: '#facc15' },
      { label: '七彩光辉', value: 100, color: '#06b6d4' },
      { label: '外出频率', value: 15, color: '#a855f7' }
    ],
    svg: `
      <svg viewBox="0 0 120 120" fill="none">
        <path d="M60 88 L22 44 M60 88 L98 44 M22 44 L98 44" stroke="#d4af37" stroke-width="1.8" opacity="0.8"/>
        <polygon points="22,44 27,54 22,66 17,54" fill="#ef4444"/>
        <polygon points="35,44 40,56 35,68 30,56" fill="#f97316"/>
        <polygon points="48,44 53,55 48,66 43,55" fill="#facc15"/>
        <polygon points="60,36 66,52 60,68 54,52" fill="#22c55e"/>
        <polygon points="72,44 77,55 72,66 67,55" fill="#06b6d4"/>
        <polygon points="85,44 90,56 85,68 80,56" fill="#3b82f6"/>
        <polygon points="98,44 103,54 98,66 93,54" fill="#a855f7"/>
        <circle cx="60" cy="88" r="7" fill="rgba(255,60,95,0.5)" stroke="#f5df98" stroke-width="1.6"/>
        <path d="M60 12 L64 26 L60 22 L56 26 Z" fill="#facc15"/>
      </svg>`
  },
  {
    id: 'sakuya',
    roman: 'ARCANA III',
    name: '十六夜咲夜',
    shortName: '十六夜咲夜',
    enName: 'Sakuya Izayoi',
    epithet: '红魔馆的女仆长',
    role: '完美潇洒的从者 · 人类',
    species: '人类 · 时间操纵者',
    accent: '#7dd3fc',
    glow: 'rgba(125, 211, 252, 0.5)',
    crystals: ['#e0f2fe', '#7dd3fc', '#94a3b8', '#7dd3fc', '#e0f2fe'],
    quote: '「大小姐的茶会容不得一丝差错。至于不速之客……就请在静止的时间里好好反省吧。」',
    ability: '操纵时间程度的能力',
    spell: '幻世「世界 (The World)」 / 幻葬「夜雾幻影杀人鬼」',
    spellIndex: 2,
    fxLabel: '发动「幻世·世界」时间停止',
    lore: '红魔馆中唯一的人类，侍奉蕾米莉亚的完美潇洒女仆长。她不仅以滴水不漏的礼仪、料理与家务维系着庞大洋馆的运转，更能自由停止、加速与压缩时间，在无人察觉的刹那铺满密不透风的银制飞刀矩阵。',
    stats: [
      { label: '时间掌控', value: 100, color: '#7dd3fc' },
      { label: '飞刀精准', value: 98, color: '#e2e8f0' },
      { label: '家务完美度', value: 100, color: '#60a5fa' },
      { label: '忠诚度', value: 100, color: '#d4af37' }
    ],
    svg: `
      <svg viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="64" r="34" fill="rgba(125,211,252,0.12)" stroke="#bae6fd" stroke-width="2"/>
        <circle cx="60" cy="64" r="27" stroke="#7dd3fc" stroke-width="1" stroke-dasharray="3 4"/>
        <rect x="54" y="21" width="12" height="7" rx="2" stroke="#e0f2fe" stroke-width="1.6"/>
        <line x1="60" y1="64" x2="60" y2="43" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="60" y1="64" x2="76" y2="71" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M18 28 L42 50 L36 53 Z" fill="#e2e8f0"/>
        <path d="M102 28 L78 50 L84 53 Z" fill="#e2e8f0"/>
        <circle cx="60" cy="64" r="3.5" fill="#fff"/>
      </svg>`
  },
  {
    id: 'patchouli',
    roman: 'ARCANA IV',
    name: '帕秋莉·诺蕾姬',
    shortName: '帕秋莉',
    enName: 'Patchouli Knowledge',
    epithet: '不动的大图书馆',
    role: '七曜大魔女 · 魔法使',
    species: '魔法使 · 约100岁',
    accent: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.5)',
    crystals: ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#d97706', '#f8fafc', '#a855f7'],
    quote: '「七曜之力相生相克，万象皆归于魔导之理……咳咳，别把灰尘扬到书架上了。」',
    ability: '操纵魔法（七曜属性）程度的能力',
    spell: '火水木金土日符「贤者之石」 / 日符「皇家圣焰」',
    spellIndex: 3,
    fxLabel: '展开七曜元素光轮',
    lore: '蕾米莉亚的挚友，常年栖身于巴瓦鲁魔法图书馆的博学魔女。精通火、水、木、金、土、日、月七种属性魔法并能将其自由复合，创造出无穷无尽的崭新咒文。虽患有哮喘与贫血、极少离开书库，但魔力造诣在幻想乡首屈一指。',
    stats: [
      { label: '七曜魔力', value: 99, color: '#a855f7' },
      { label: '知识储备', value: 100, color: '#c084fc' },
      { label: '符卡多样性', value: 100, color: '#facc15' },
      { label: '体能耐久', value: 24, color: '#f43f5e' }
    ],
    svg: `
      <svg viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="42" stroke="#c084fc" stroke-width="1.3" stroke-dasharray="4 4"/>
        <path d="M68 30 A28 28 0 1 0 68 90 A20 20 0 1 1 68 30 Z" fill="rgba(192,132,252,0.42)" stroke="#e9d5ff" stroke-width="1.8"/>
        <circle cx="60" cy="18" r="4.5" fill="#ef4444"/>
        <circle cx="94" cy="36" r="4.5" fill="#3b82f6"/>
        <circle cx="99" cy="74" r="4.5" fill="#22c55e"/>
        <circle cx="76" cy="99" r="4.5" fill="#facc15"/>
        <circle cx="44" cy="99" r="4.5" fill="#f59e0b"/>
        <circle cx="21" cy="74" r="4.5" fill="#f8fafc"/>
        <circle cx="26" cy="36" r="4.5" fill="#a855f7"/>
      </svg>`
  },
  {
    id: 'meiling',
    roman: 'ARCANA V',
    name: '红美铃',
    shortName: '红美铃',
    enName: 'Hong Meiling',
    epithet: '华人小娘 · 红魔馆门番',
    role: '正门守卫与园丁 · 妖怪',
    species: '妖怪 · 武术家',
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.5)',
    crystals: ['#10b981', '#34d399', '#ef4444', '#facc15', '#10b981'],
    quote: '「站住！没预约可不能随随便便闯进红魔馆哦——就让我用这招极彩台风好好招待你吧！」',
    ability: '操纵气程度的能力',
    spell: '彩符「极彩台风」 / 华符「彩光莲花掌」',
    spellIndex: 4,
    fxLabel: '激荡极彩气功波纹',
    lore: '守卫红魔馆正门并兼顾庭园花草的武术家妖怪。性格开朗随和、待人友善，是馆内最平易近人的居民。虽然偶尔因为白昼打盹而挨咲夜的飞刀，但一旦认真迎战，其收放自如的拳脚武艺与七彩气功弹幕绝不容小觑。',
    stats: [
      { label: '武术体术', value: 94, color: '#10b981' },
      { label: '气的操控', value: 92, color: '#34d399' },
      { label: '花圃照料', value: 95, color: '#facc15' },
      { label: '站岗清醒度', value: 58, color: '#ef4444' }
    ],
    svg: `
      <svg viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="40" stroke="#34d399" stroke-width="2" fill="rgba(16,185,129,0.12)"/>
        <path d="M60 20 A20 20 0 0 1 60 60 A20 20 0 0 0 60 100 A40 40 0 0 1 60 20 Z" fill="rgba(239,68,68,0.45)"/>
        <circle cx="60" cy="40" r="6" fill="#facc15"/>
        <circle cx="60" cy="80" r="6" fill="#34d399"/>
        <polygon points="60,8 64,17 73,17 66,22 69,31 60,26 51,31 54,22 47,17 56,17" fill="#f5df98" opacity="0.9"/>
      </svg>`
  },
  {
    id: 'koakuma',
    roman: 'ARCANA VI',
    name: '小恶魔',
    shortName: '小恶魔',
    enName: 'Koakuma',
    epithet: '图书馆的忠实司书',
    role: '帕秋莉的使魔 · 恶魔',
    species: '恶魔 · 图书馆司书',
    accent: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.45)',
    crystals: ['#be185d', '#ec4899', '#d4af37', '#ec4899', '#be185d'],
    quote: '「帕秋莉大人，您要查阅的《星辰秘典》已经为您整理好了。至于闯入书库的客人……请交给我吧。」',
    ability: '魔导书管理与暗红弹幕术',
    spell: '秘典「暗红魔导连弹」 (道中迎击)',
    spellIndex: 3,
    fxLabel: '唤醒巴瓦鲁书库灯火',
    lore: '侍奉于巴瓦鲁魔法图书馆的恶魔司书，常伴帕秋莉左右，负责海量古籍的归档、寻找资料与照料身体虚弱的魔女大人。虽位列下级恶魔，却在面对图书馆入侵者时毫不退缩，是红魔馆不可或缺的温柔守护者。',
    stats: [
      { label: '书库检索力', value: 98, color: '#ec4899' },
      { label: '魔力素养', value: 76, color: '#be185d' },
      { label: '细心照料', value: 96, color: '#d4af37' },
      { label: '神秘度', value: 90, color: '#a855f7' }
    ],
    svg: `
      <svg viewBox="0 0 120 120" fill="none">
        <rect x="34" y="34" width="52" height="58" rx="4" fill="rgba(190,24,93,0.32)" stroke="#f472b6" stroke-width="2"/>
        <line x1="44" y1="34" x2="44" y2="92" stroke="#d4af37" stroke-width="1.6"/>
        <path d="M34 52 C18 42, 12 52, 16 66 C22 60, 28 62, 34 66" fill="rgba(236,72,153,0.4)" stroke="#f472b6" stroke-width="1.5"/>
        <path d="M86 52 C102 42, 108 52, 104 66 C98 60, 92 62, 86 66" fill="rgba(236,72,153,0.4)" stroke="#f472b6" stroke-width="1.5"/>
        <polygon points="64,48 68,58 78,60 68,64 64,74 60,64 50,60 60,58" fill="#f5df98"/>
      </svg>`
  }
];

/* ==========================================================================
   红雾异变编年史 (东方红魔乡 Stage 1 ~ Extra)
   ========================================================================== */
window.SDM.CHRONICLE = [
  {
    stage: 'STAGE 1',
    title: '梦幻夜行绘卷 · 妖魔夜行',
    bgm: '♪ 妖魔夜行 / 露米娅',
    desc: '盛夏的幻想乡突降遮天蔽日的神秘红雾，白昼亦如晦暗黄昏。循着红雾的流向，巫女与魔法使穿过幽暗森林，揭开了异变调查的序幕。'
  },
  {
    stage: 'STAGE 2',
    title: '湖上的魔精 · 雾之湖激战',
    bgm: '♪ 活泼的纯情小姑娘 / 琪露诺',
    desc: '红雾自湖面源源不断涌出。越过冰晶纷飞的雾之湖与自称“最强”的冰精后，湖畔深处那座猩红洋馆的轮廓终于现身。'
  },
  {
    stage: 'STAGE 3',
    title: '红之境 · 正门的极彩风暴',
    bgm: '♪ 明治十七年的上海爱丽丝 / 红美铃',
    desc: '抵达红魔馆正门，守卫铁门的华人小娘红美铃以如梦似幻的七彩气功弹幕迎战来访者。门后，正式步入猩红之境。'
  },
  {
    stage: 'STAGE 4',
    title: '暗闇之馆 · 巴瓦鲁魔法图书馆',
    bgm: '♪ 巴瓦鲁魔法图书馆 / 帕秋莉·诺蕾姬',
    desc: '穿越无窗的浩瀚地下书库，七曜大魔女帕秋莉以火水木金土日月交织的华丽几何弹幕阻挡入侵者，展现魔导的极致美学。'
  },
  {
    stage: 'STAGE 5',
    title: '红月下的潇洒从者 · 静止的钟楼',
    bgm: '♪ 月时计 ~ Luna Dial / 十六夜咲夜',
    desc: '踏上通往顶层的红毯长廊与钟楼，时间在怀表轻响中骤然凝固。银刃如雨划破静止的夜色，唯有一往无前之志方能突破完美女仆的守护。'
  },
  {
    stage: 'FINAL',
    title: '永远鲜红的幼月 · 血月终章',
    bgm: '♪ 亡き王女の為のセプテット / 蕾米莉亚·斯卡雷特',
    desc: '红雾之主蕾米莉亚降临血月阳台。神枪冈格尼尔撕裂天穹，命运的红丝在七重奏中狂舞——最终红雾散尽，盛夏的阳光重新洒满幻想乡。'
  },
  {
    stage: 'EXTRA',
    title: '东方红魔乡 · 恶魔之妹与七彩之翼',
    bgm: '♪ U.N.オーエンは彼女なのか？ / 芙兰朵露·斯卡雷特',
    desc: '异变落幕数日后的细雨之夜，潜入红魔馆深处的来访者叩响了沉寂四百九十五年的地下室之门。四重分身、莱瓦汀炎剑与「之后就一个人都没有了吗？」的华丽禁忌之舞就此上演。'
  }
];
