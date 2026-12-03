/* =========================================================
   红魔馆 · SCARLET DEVIL MANSION
   Interactions, ambient canvas and a very small night score.
   ========================================================= */

(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');

  /* -------------------------------------------------------
     Header, scroll progress, mobile navigation
     ------------------------------------------------------- */

  const header = $('#site-header');
  const progressBar = $('.scroll-progress span');
  const nav = $('#site-nav');
  const menuToggle = $('#menu-toggle');

  let scrollTicking = false;
  const updateScrollUI = () => {
    const y = window.scrollY || 0;
    header?.classList.toggle('is-scrolled', y > 36);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, y / max) : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    }
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  const setMenu = (open) => {
    document.body.classList.toggle('nav-open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  };

  menuToggle?.addEventListener('click', () => {
    setMenu(!document.body.classList.contains('nav-open'));
  });

  $$('a', nav).forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('nav-open')) setMenu(false);
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });

  /* -------------------------------------------------------
     Active navigation section
     ------------------------------------------------------- */

  const navLinks = $$('.site-nav a');
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-42% 0px -50% 0px', threshold: 0 });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* -------------------------------------------------------
     Hero clock
     ------------------------------------------------------- */

  const heroClock = $('#hero-clock');
  const updateClock = () => {
    if (!heroClock) return;
    heroClock.textContent = new Intl.DateTimeFormat('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  };
  updateClock();
  setInterval(updateClock, 15000);

  const footerYear = $('#footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  /* -------------------------------------------------------
     Custom cursor
     ------------------------------------------------------- */

  const cursor = $('#cursor');
  if (cursor && finePointer.matches && !reducedMotion.matches) {
    cursor.classList.add('is-hidden');
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let cursorX = targetX;
    let cursorY = targetY;
    let cursorFrame = 0;

    const renderCursor = () => {
      cursorX += (targetX - cursorX) * 0.2;
      cursorY += (targetY - cursorY) * 0.2;
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
      cursorFrame = requestAnimationFrame(renderCursor);
    };

    window.addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.classList.remove('is-hidden');
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
    document.documentElement.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
    window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));

    const interactiveSelector = 'a, button, input, [role="button"], .room, .resident-card, .spell-card';
    document.addEventListener('pointerover', (event) => {
      const interactive = event.target.closest(interactiveSelector);
      cursor.classList.toggle('is-active', Boolean(interactive));
    });
    document.addEventListener('pointerout', (event) => {
      if (!event.relatedTarget || !event.relatedTarget.closest?.(interactiveSelector)) {
        cursor.classList.remove('is-active');
      }
    });

    renderCursor();
    window.addEventListener('pagehide', () => cancelAnimationFrame(cursorFrame), { once: true });
  } else if (cursor) {
    cursor.remove();
  }

  /* -------------------------------------------------------
     Hero parallax
     ------------------------------------------------------- */

  const hero = $('#hero');
  if (hero && finePointer.matches && !reducedMotion.matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) - 0.5;
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) - 0.5;
      hero.style.setProperty('--mx', x.toFixed(3));
      hero.style.setProperty('--my', y.toFixed(3));
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
    });
  }

  /* -------------------------------------------------------
     Hero canvas: embers and bats
     ------------------------------------------------------- */

  const canvas = $('#hero-canvas');
  if (canvas && !reducedMotion.matches) {
    const context = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let lastTime = performance.now();
    let ambientClock = 0;
    const embers = [];
    const bats = [];
    const random = (min, max) => min + Math.random() * (max - min);

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedEmbers();
    };

    const seedEmbers = () => {
      embers.length = 0;
      const count = Math.max(34, Math.min(100, Math.round((width * height) / 15000)));
      for (let i = 0; i < count; i += 1) {
        embers.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: random(0.35, 1.5),
          speed: random(0.06, 0.28),
          drift: random(0.08, 0.42),
          phase: Math.random() * Math.PI * 2,
          warmth: Math.random(),
          alpha: random(0.12, 0.65),
        });
      }
    };

    const spawnBat = (x, y, count = 1, ambient = false) => {
      for (let i = 0; i < count; i += 1) {
        bats.push({
          x: x + random(-18, 18),
          y: y + random(-10, 10),
          vx: ambient ? random(-0.34, 0.34) : random(-1.25, 1.25),
          vy: ambient ? random(-0.18, 0.05) : random(-1.5, -0.25),
          size: ambient ? random(9, 17) : random(11, 24),
          flap: Math.random() * Math.PI * 2,
          flapSpeed: random(0.16, 0.3),
          life: 1,
          decay: ambient ? 0.0015 : random(0.005, 0.011),
        });
      }
    };

    const drawBat = (bat) => {
      const scale = bat.size / 20;
      const wing = Math.sin(bat.flap) * 3.4;
      context.save();
      context.translate(bat.x, bat.y);
      context.scale(scale, scale);
      context.globalAlpha = Math.max(0, Math.min(1, bat.life)) * 0.72;
      context.fillStyle = '#070306';
      context.strokeStyle = 'rgba(220, 53, 77, .38)';
      context.lineWidth = 0.7;
      context.beginPath();
      context.moveTo(0, 0);
      context.bezierCurveTo(-4, -4, -10, -8 + wing, -18, -4);
      context.bezierCurveTo(-13, 0, -11, 3, -8, 2);
      context.bezierCurveTo(-5, 4, -3, 6, 0, 4);
      context.bezierCurveTo(3, 6, 5, 4, 8, 2);
      context.bezierCurveTo(11, 3, 13, 0, 18, -4);
      context.bezierCurveTo(10, -8 + wing, 4, -4, 0, 0);
      context.closePath();
      context.fill();
      context.stroke();
      context.beginPath();
      context.moveTo(-2, -1);
      context.lineTo(-3.5, -5);
      context.lineTo(0, -2.5);
      context.lineTo(3.5, -5);
      context.lineTo(2, -1);
      context.stroke();
      context.restore();
    };

    const tick = (time) => {
      const delta = Math.min(50, time - lastTime);
      lastTime = time;
      context.clearRect(0, 0, width, height);

      const t = time * 0.001;
      context.save();
      context.globalCompositeOperation = 'lighter';
      embers.forEach((ember) => {
        ember.y -= ember.speed * (delta / 16.67);
        ember.x += Math.sin(t * 0.55 + ember.phase) * ember.drift * 0.12;
        if (ember.y < -8) {
          ember.y = height + 8;
          ember.x = Math.random() * width;
        }
        if (ember.x < -8) ember.x = width + 8;
        if (ember.x > width + 8) ember.x = -8;
        const flicker = 0.65 + Math.sin(t * 1.8 + ember.phase) * 0.35;
        context.beginPath();
        context.fillStyle = ember.warmth > 0.5
          ? `rgba(255, 93, 110, ${ember.alpha * flicker})`
          : `rgba(214, 169, 111, ${ember.alpha * 0.8 * flicker})`;
        context.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
        context.fill();
      });
      context.restore();

      ambientClock += delta;
      if (ambientClock > 5200 && bats.length < 9) {
        ambientClock = 0;
        spawnBat(random(width * 0.1, width * 0.9), random(height * 0.18, height * 0.62), 1, true);
      }

      for (let i = bats.length - 1; i >= 0; i -= 1) {
        const bat = bats[i];
        bat.x += bat.vx * (delta / 16.67);
        bat.y += bat.vy * (delta / 16.67);
        bat.flap += bat.flapSpeed * (delta / 16.67);
        bat.life -= bat.decay * (delta / 16.67);
        drawBat(bat);
        if (bat.life <= 0 || bat.x < -80 || bat.x > width + 80 || bat.y < -60) bats.splice(i, 1);
      }

      frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(hero);
    resizeCanvas();
    frame = requestAnimationFrame(tick);

    hero.addEventListener('pointerdown', (event) => {
      if (event.target.closest('a, button, input, [role="button"]')) return;
      const rect = canvas.getBoundingClientRect();
      spawnBat(event.clientX - rect.left, event.clientY - rect.top, 8);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    }, { once: true });
  }

  /* -------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------- */

  const revealElements = $$('[data-reveal]');
  const groupCounts = new Map();
  revealElements.forEach((element) => {
    const parent = element.parentElement;
    const index = groupCounts.get(parent) || 0;
    groupCounts.set(parent, index + 1);
    if (!element.style.getPropertyValue('--delay') && index > 0) {
      element.style.setProperty('--delay', `${Math.min(index * 0.065, 0.32)}s`);
    }
  });

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -7% 0px' });
    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  }

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) revealElements.forEach((element) => element.classList.add('is-visible'));
  });

  /* -------------------------------------------------------
     Residents: tilt + archive dialog
     ------------------------------------------------------- */

  const residents = {
    remilia: {
      num: '01',
      monogram: '蕾',
      name: '蕾米莉亚·斯卡雷特',
      romanized: 'REMILIA SCARLET',
      epithet: '永远鲜红的幼月',
      title: '红魔馆的主人 / 夜之女王',
      race: '吸血鬼',
      ability: '操纵命运程度的能力',
      home: '红魔馆 · 主人卧室',
      quote: '“命运，不过是另一条被我握在手里的线。”',
      bio: '红魔馆的主人，拥有操纵命运程度能力的吸血鬼。外表是幼小的少女，言行却像一位习惯了舞台的主人。她喜欢红茶、谜题，以及让别人按她的剧本行动。传说她能看见命运的走向，却从不轻易告诉客人结局。',
      tags: ['吸血鬼', '命运', '红茶', '夜之女王'],
      accent: '#ff3554',
      rgb: '255, 53, 84',
    },
    flandre: {
      num: '02',
      monogram: '芙',
      name: '芙兰朵露·斯卡雷特',
      romanized: 'FLANDRE SCARLET',
      epithet: '恶魔之妹',
      title: '禁忌的妹妹 / 地下室住人',
      race: '吸血鬼',
      ability: '破坏一切程度的能力',
      home: '红魔馆 · 地下室',
      quote: '“陪我玩吧。不会很痛的……大概。”',
      bio: '蕾米莉亚的妹妹，长年待在地下室。她能把目标的关键一点握在手中捏碎，因此被许多人视为红魔馆最危险的秘密。她并非不懂温柔，只是对“玩具”的理解与常人不同。请把她当作一位需要陪伴的孩子，而不是一件禁忌。',
      tags: ['吸血鬼', '破坏', '水晶', '禁忌'],
      accent: '#ff5f96',
      rgb: '255, 95, 150',
    },
    sakuya: {
      num: '03',
      monogram: '咲',
      name: '十六夜咲夜',
      romanized: 'SAKUYA IZAYOI',
      epithet: '完美而潇洒的从者',
      title: '红魔馆的女仆长 / 时间的裁缝',
      race: '人类',
      ability: '操纵时间程度的能力',
      home: '红魔馆 · 女仆室',
      quote: '“失礼了。接下来的一秒，归我。”',
      bio: '红魔馆的女仆长，也是馆内最接近“秩序”的人。她操纵时间，能在停止的世界里完成一整间宅邸的杂务。银色飞刀、红茶与一丝不苟的礼节，是她的三重签名。关于她的人类身份与过去，馆里没有人愿意多谈。',
      tags: ['人类', '时间', '飞刀', '女仆长'],
      accent: '#d8dbe7',
      rgb: '216, 219, 231',
    },
    patchouli: {
      num: '04',
      monogram: '帕',
      name: '帕秋莉·诺蕾姬',
      romanized: 'PATCHOULI KNOWLEDGE',
      epithet: '不动的大图书馆',
      title: 'Voile 的主人 / 七曜的魔女',
      race: '魔法使',
      ability: '使用魔法程度的能力',
      home: '红魔馆 · 大图书馆',
      quote: '“知识就是力量。尤其是当它爆炸的时候。”',
      bio: '大图书馆 Voile 的主人，一位几乎不离开书堆的魔女。她精通风、水、金、木、土、日、月等元素魔法，却常被哮喘和缺少运动打败。她说话不多，但每一句都像索引一样准确。',
      tags: ['魔法使', '七曜', '大图书馆', '哮喘'],
      accent: '#b48cff',
      rgb: '180, 140, 255',
    },
    meiling: {
      num: '05',
      monogram: '美',
      name: '红美铃',
      romanized: 'HONG MEILING',
      epithet: '华人小姑娘',
      title: '红魔馆的门卫 / 大门的睡神',
      race: '妖怪',
      ability: '使用气程度的能力',
      home: '红魔馆 · 正门',
      quote: '“站住……啊，抱歉，刚才是在练闭目养气。”',
      bio: '红魔馆的门卫，也是大门前最容易被忽略的一道防线。她懂得使用气，近身格斗了得；不过大部分时候，她都在打盹。若你成功叫醒她，请先礼貌地问好。',
      tags: ['妖怪', '气', '门卫', '打盹'],
      accent: '#e2b362',
      rgb: '226, 179, 98',
    },
    koakuma: {
      num: '06',
      monogram: '魔',
      name: '小恶魔',
      romanized: 'KOAKUMA',
      epithet: '图书馆的小恶魔',
      title: '帕秋莉的使魔 / 无名的助手',
      race: '恶魔（使魔）',
      ability: '不明 · 极擅长整理书架',
      home: '红魔馆 · 大图书馆',
      quote: '“这本是禁书。要帮您把它放回最高那层吗？”',
      bio: '大图书馆里的使魔，常被称作“小恶魔”。她没有在官方记录中留下正式名字，却是帕秋莉身边最可靠的助手。整理书架、递送魔导书，以及在魔女忘记吃饭时提醒她，都是她的工作。',
      tags: ['使魔', '无名的恶魔', '大图书馆', '勤奋'],
      accent: '#e0669d',
      rgb: '224, 102, 157',
    },
  };

  const residentCards = $$('.resident-card');
  residentCards.forEach((card) => {
    const key = card.dataset.resident;
    card.addEventListener('pointermove', (event) => {
      if (!finePointer.matches || reducedMotion.matches) return;
      const rect = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      card.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
    const resetTilt = () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '30%');
    };
    card.addEventListener('pointerleave', resetTilt);
    card.addEventListener('blur', resetTilt);
    card.addEventListener('click', () => openResident(key));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openResident(key);
      }
    });
  });

  const dialog = $('#resident-dialog');
  const dialogClose = $('#dialog-close');
  const dialogFields = {
    num: $('#dialog-num'),
    monogram: $('#dialog-monogram'),
    epithet: $('#dialog-epithet'),
    romanized: $('#dialog-romanized'),
    name: $('#dialog-name'),
    title: $('#dialog-title'),
    race: $('#dialog-race'),
    ability: $('#dialog-ability'),
    home: $('#dialog-home'),
    quote: $('#dialog-quote'),
    bio: $('#dialog-bio'),
    tags: $('#dialog-tags'),
  };

  function openResident(key) {
    const data = residents[key];
    if (!data || !dialog) return;
    if (dialog.open) dialog.close();

    dialog.style.setProperty('--accent', data.accent);
    dialog.style.setProperty('--accent-rgb', data.rgb);
    dialogFields.num.textContent = data.num;
    dialogFields.monogram.textContent = data.monogram;
    dialogFields.epithet.textContent = data.epithet;
    dialogFields.romanized.textContent = data.romanized;
    dialogFields.name.textContent = data.name;
    dialogFields.title.textContent = data.title;
    dialogFields.race.textContent = data.race;
    dialogFields.ability.textContent = data.ability;
    dialogFields.home.textContent = data.home;
    dialogFields.quote.textContent = data.quote;
    dialogFields.bio.textContent = data.bio;
    dialogFields.tags.replaceChildren(...data.tags.map((tag) => {
      const span = document.createElement('span');
      span.textContent = tag;
      return span;
    }));

    dialog.showModal();
    document.body.classList.add('dialog-open');
  }

  dialogClose?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener('close', () => document.body.classList.remove('dialog-open'));

  /* -------------------------------------------------------
     Mansion map
     ------------------------------------------------------- */

  const rooms = {
    clock: {
      floor: 'IV · 塔顶 / TOWER',
      num: '01',
      glyph: '时',
      jp: '時の鐘楼',
      name: '钟塔',
      desc: '齿轮咬合，钟摆切开时间。偶尔有一秒被悄悄借走，没人知道它去了哪里。',
      residents: '十六夜咲夜',
      scent: '冷铁、齿轮油与旧铜',
      quote: '“迟到是失礼。早到，则是一种秘密。”',
    },
    terrace: {
      floor: 'IV · 塔顶 / TOWER',
      num: '02',
      glyph: '月',
      jp: '月光の露台',
      name: '月光露台',
      desc: '离月亮最近的地方。夜风掀起披风，女主人俯瞰雾之湖，像在检阅自己的影子。',
      residents: '蕾米莉亚·斯卡雷特',
      scent: '夜风、石栏与冷蔷薇',
      quote: '“月亮今晚很听话。至少，比命运听话。”',
    },
    library: {
      floor: 'III · 上层 / UPPER FLOOR',
      num: '03',
      glyph: '书',
      jp: '大図書館ヴォワール',
      name: '大图书馆',
      desc: '书架高得看不见顶。尘埃在魔法灯下悬浮，像一场不肯落地的雪。请保持安静，魔女正在计算第七种元素。',
      residents: '帕秋莉·诺蕾姬 / 小恶魔',
      scent: '羊皮纸、墨与微苦的药草',
      quote: '“禁止饮食，禁止大声，禁止把书带走。”',
    },
    tearoom: {
      floor: 'III · 上层 / UPPER FLOOR',
      num: '04',
      glyph: '茶',
      jp: '紅茶の間',
      name: '茶室',
      desc: '窗帘只开一条缝。红茶、方糖与命运一起被搅拌。女主人说，今夜杯底的形状像一只蝙蝠。',
      residents: '蕾米莉亚·斯卡雷特 / 十六夜咲夜',
      scent: '大吉岭、蜂蜜与蜡油',
      quote: '“第三块方糖，是为不可预测的未来准备的。”',
    },
    hall: {
      floor: 'II · 主层 / MAIN FLOOR',
      num: '05',
      glyph: '宴',
      jp: '緋色の大広間',
      name: '绯红大厅',
      desc: '水晶灯像倒悬的血滴。长桌已经摆好，茶杯里的月亮微微发烫。初次来访的客人，通常会在这里失去方向感。',
      residents: '蕾米莉亚 / 咲夜',
      scent: '红茶、蜡油与旧丝绒',
      quote: '“在这里，影子比客人更懂礼节。”',
    },
    gate: {
      floor: 'II · 主层 / MAIN FLOOR',
      num: '06',
      glyph: '门',
      jp: '正門',
      name: '正门',
      desc: '铁门总在打盹的门卫身边吱呀作响。想进入红魔馆，先过美铃这一关，或者绕过她。',
      residents: '红美铃',
      scent: '夜露、铁锈与青草',
      quote: '“来者何人……等我把眼睛睁开。”',
    },
    kitchen: {
      floor: 'II · 主层 / MAIN FLOOR',
      num: '07',
      glyph: '厨',
      jp: '厨房',
      name: '厨房',
      desc: '银器发亮，炉火压低声音。咲夜停下时间，让最后一块方糖准确落进杯里。',
      residents: '十六夜咲夜',
      scent: '焦糖、橙皮与擦亮的银',
      quote: '“今晚的甜点，不包含任何意外。”',
    },
    basement: {
      floor: 'I · 地下 / BASEMENT',
      num: '08',
      glyph: '禁',
      jp: '禁忌の間',
      name: '禁忌之间',
      desc: '门锁很多，光很少。芙兰朵露数着自己的水晶，等待一个愿意陪她玩的人。不要问“玩什么”。',
      residents: '芙兰朵露·斯卡雷特',
      scent: '冷石、烛泪与碎裂的糖',
      quote: '“姐姐说这里很安全。对谁安全，她没说。”',
    },
  };

  const mapPanel = $('#map-panel');
  const roomButtons = $$('.room');
  let mapTimer = 0;

  const renderRoom = (room) => {
    const floorEl = $('.map-panel__floor', mapPanel);
    const numEl = $('.map-panel__num', mapPanel);
    const sealEl = $('.map-panel__seal span', mapPanel);
    const jpEl = $('.map-panel__jp', mapPanel);
    const nameEl = $('.map-panel__name', mapPanel);
    const descEl = $('.map-panel__desc', mapPanel);
    const metaValues = $$('.map-panel__meta p', mapPanel);
    const quoteEl = $('.map-panel__quote', mapPanel);

    if (floorEl) floorEl.textContent = room.floor;
    if (numEl) numEl.textContent = room.num;
    if (sealEl) sealEl.textContent = room.glyph;
    if (jpEl) jpEl.textContent = room.jp;
    if (nameEl) nameEl.textContent = room.name;
    if (descEl) descEl.textContent = room.desc;
    if (metaValues[0]) metaValues[0].textContent = room.residents;
    if (metaValues[1]) metaValues[1].textContent = room.scent;
    if (quoteEl) quoteEl.textContent = room.quote;
  };

  const selectRoom = (key) => {
    const room = rooms[key];
    if (!room || !mapPanel) return;
    roomButtons.forEach((button) => {
      const active = button.dataset.room === key;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    mapPanel.classList.add('is-updating');
    window.clearTimeout(mapTimer);
    mapTimer = window.setTimeout(() => {
      renderRoom(room);
      mapPanel.classList.remove('is-updating');
    }, reducedMotion.matches ? 0 : 170);
  };

  roomButtons.forEach((button) => button.addEventListener('click', () => selectRoom(button.dataset.room)));

  /* -------------------------------------------------------
     Spell cards
     ------------------------------------------------------- */

  const spellCards = $$('.spell-card');
  const toggleSpell = (card) => {
    const flipped = card.classList.toggle('is-flipped');
    card.setAttribute('aria-pressed', String(flipped));
  };

  spellCards.forEach((card) => {
    card.addEventListener('click', () => toggleSpell(card));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleSpell(card);
      }
    });
  });

  const drawSpell = $('#draw-spell');
  const spellResult = $('#spell-result');
  let lastSpell = -1;
  drawSpell?.addEventListener('click', () => {
    if (!spellCards.length) return;
    let index = Math.floor(Math.random() * spellCards.length);
    if (spellCards.length > 1 && index === lastSpell) index = (index + 1) % spellCards.length;
    lastSpell = index;
    const card = spellCards[index];
    spellCards.forEach((item) => {
      item.classList.remove('is-drawn');
      if (item !== card) {
        item.classList.remove('is-flipped');
        item.setAttribute('aria-pressed', 'false');
      }
    });
    card.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    window.setTimeout(() => {
      card.classList.add('is-drawn', 'is-flipped');
      card.setAttribute('aria-pressed', 'true');
    }, reducedMotion.matches ? 0 : 260);
    const title = card.querySelector('.spell-card__name h3')?.textContent.replace(/\s+/g, ' ').trim();
    if (spellResult) spellResult.textContent = `今夜为你翻开：${card.dataset.owner} · ${title}`;
  });

  /* -------------------------------------------------------
     The scarlet mist console
     ------------------------------------------------------- */

  const mist = $('#mist');
  const mistRange = $('#mist-range');
  const mistOutput = $('#mist-output');
  const mistStatus = $('#mist-status');
  const mistReset = $('#mist-reset');

  const mistDescription = (value) => {
    if (value <= 4) return '湖面平静，馆门尚未打开。';
    if (value < 35) return '雾正从湖面漫上来。';
    if (value < 60) return '红雾渐浓，路灯开始失去方向。';
    if (value < 82) return '异变成形。太阳已被雾遮住。';
    return '红雾异变。你确定还要往前走吗？';
  };

  const setMist = (value) => {
    if (!mist) return;
    const clamped = Math.max(0, Math.min(100, Number(value)));
    mist.style.setProperty('--mist', (clamped / 100).toFixed(2));
    if (mistRange) mistRange.value = String(clamped);
    if (mistOutput) mistOutput.innerHTML = `${clamped}<small>%</small>`;
    if (mistStatus) mistStatus.textContent = mistDescription(clamped);
  };

  mistRange?.addEventListener('input', (event) => setMist(event.target.value));
  mistReset?.addEventListener('click', () => setMist(0));

  /* -------------------------------------------------------
     A small ambient score, generated in the browser
     ------------------------------------------------------- */

  const soundToggle = $('#sound-toggle');
  const soundText = $('.sound-toggle__text', soundToggle || document);
  let audio = null;
  let chimeTimer = 0;
  let suspendTimer = 0;

  const createAudio = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    filter.Q.value = 0.7;
    filter.connect(master);

    const drone = context.createGain();
    drone.gain.value = 0.26;
    drone.connect(filter);

    const voices = [
      { frequency: 55, type: 'sine', gain: 0.34, detune: -4 },
      { frequency: 82.41, type: 'triangle', gain: 0.1, detune: 5 },
      { frequency: 110, type: 'sine', gain: 0.09, detune: -7 },
      { frequency: 164.81, type: 'sine', gain: 0.026, detune: 9 },
    ];

    voices.forEach((voice) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = voice.type;
      oscillator.frequency.value = voice.frequency;
      oscillator.detune.value = voice.detune;
      gain.gain.value = voice.gain;
      oscillator.connect(gain).connect(drone);
      oscillator.start();
    });

    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    lfo.frequency.value = 0.065;
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    const noiseBuffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i += 1) noiseData[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = context.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    const noiseFilter = context.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 380;
    noiseFilter.Q.value = 0.45;
    const noiseGain = context.createGain();
    noiseGain.gain.value = 0.022;
    noise.connect(noiseFilter).connect(noiseGain).connect(master);
    noise.start();

    return { context, master };
  };

  const playChime = () => {
    if (!audio) return;
    const { context, master } = audio;
    if (context.state !== 'running') return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = notes[Math.floor(Math.random() * notes.length)];
    const now = context.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
    oscillator.connect(gain).connect(master);
    oscillator.start(now);
    oscillator.stop(now + 4.6);
  };

  const startChimes = () => {
    window.clearInterval(chimeTimer);
    playChime();
    chimeTimer = window.setInterval(playChime, 6800);
  };

  const stopChimes = () => {
    window.clearInterval(chimeTimer);
    chimeTimer = 0;
  };

  soundToggle?.addEventListener('click', async () => {
    try {
      if (!audio) audio = createAudio();
      if (!audio) return;
      const { context, master } = audio;
      window.clearTimeout(suspendTimer);
      if (context.state === 'suspended') await context.resume();
      const turningOn = !soundToggle.classList.contains('is-on');

      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(turningOn ? 0.8 : 0, context.currentTime, turningOn ? 0.7 : 0.3);

      if (turningOn) {
        startChimes();
      } else {
        stopChimes();
        suspendTimer = window.setTimeout(() => {
          if (!soundToggle.classList.contains('is-on')) context.suspend().catch(() => {});
        }, 1200);
      }

      soundToggle.classList.toggle('is-on', turningOn);
      soundToggle.setAttribute('aria-pressed', String(turningOn));
      if (soundText) soundText.innerHTML = `夜曲 <em>${turningOn ? 'ON' : 'OFF'}</em>`;
    } catch {
      if (soundText) soundText.textContent = '无声';
      soundToggle.setAttribute('aria-label', '环境音在此浏览器中不可用');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.hidden) {
      audio.context.suspend().catch(() => {});
    } else if (soundToggle?.classList.contains('is-on')) {
      audio.context.resume().catch(() => {});
    }
  });
})();
