/* ==========================================================================
   紅魔館 · 实时 60FPS 东方弹幕符卡演武场引擎 (danmaku.js)
   包含 5 张经典红魔馆符卡、博丽阴阳玉擦弹(GRAZE)挑战模式与咲夜时停联动
   ========================================================================== */
window.SDM = window.SDM || {};

(function () {
  const canvas = document.getElementById('danmaku-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const elSpellName = document.getElementById('arena-spell-name');
  const elSpellCaster = document.getElementById('arena-spell-caster');
  const elBullets = document.getElementById('hud-bullets');
  const elGraze = document.getElementById('hud-graze');
  const elScore = document.getElementById('hud-score');
  const elHitFlash = document.getElementById('arena-hit-flash');
  const elHint = document.getElementById('arena-hint');

  const SPELLS = [
    {
      id: 'gungnir',
      name: '神枪「冈格尼尔之枪」',
      shortName: '神枪「冈格尼尔」',
      caster: '蕾米莉亚·斯卡雷特 · Remilia Scarlet',
      shortCaster: '蕾米莉亚',
      accent: '#ef2346'
    },
    {
      id: 'flandre',
      name: '禁忌「四重存在」&「莱瓦汀」',
      shortName: '禁忌「四重存在」',
      caster: '芙兰朵露·斯卡雷特 · Flandre Scarlet',
      shortCaster: '芙兰朵露',
      accent: '#facc15'
    },
    {
      id: 'theworld',
      name: '幻世「世界 (The World)」',
      shortName: '幻世「世界」',
      caster: '十六夜咲夜 · Sakuya Izayoi',
      shortCaster: '十六夜咲夜',
      accent: '#7dd3fc'
    },
    {
      id: 'philosopher',
      name: '火水木金土日符「贤者之石」',
      shortName: '七曜「贤者之石」',
      caster: '帕秋莉·诺蕾姬 · Patchouli Knowledge',
      shortCaster: '帕秋莉',
      accent: '#a855f7'
    },
    {
      id: 'typhoon',
      name: '彩符「极彩台风」',
      shortName: '彩符「极彩台风」',
      caster: '红美铃 · Hong Meiling',
      shortCaster: '红美铃',
      accent: '#10b981'
    }
  ];

  let W = 900;
  let H = 520;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let currentSpell = 0;
  let mode = 'graze'; // 'graze' | 'showcase'
  let globalTimeStopped = false;
  let tick = 0;
  let sakuyaLocalFreeze = 0;

  let grazeCount = 0;
  let score = 0;
  let invulnFrames = 0;

  const player = { x: 450, y: 400, targetX: 450, targetY: 400, active: false };
  const bullets = [];
  const sparks = [];
  const lasers = [];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = Math.max(320, Math.floor(rect.width));
    H = Math.max(360, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!player.active) {
      player.x = player.targetX = W * 0.5;
      player.y = player.targetY = H * 0.78;
    }
  }

  function clearArena() {
    for (let i = 0; i < bullets.length; i += 2) {
      const b = bullets[i];
      sparks.push({
        x: b.x, y: b.y,
        vx: (Math.random() - 0.5) * 3,
        vy: (Math.random() - 0.5) * 3,
        color: b.color,
        life: 1
      });
    }
    bullets.length = 0;
    lasers.length = 0;
    sakuyaLocalFreeze = 0;
  }

  function addBullet(opts) {
    if (bullets.length > 680) return;
    bullets.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx || 0,
      vy: opts.vy || 0,
      r: opts.r || 5,
      color: opts.color || '#ef2346',
      core: opts.core || '#ffffff',
      shape: opts.shape || 'orb', // 'orb' | 'knife' | 'crystal' | 'spear'
      angle: opts.angle || Math.atan2(opts.vy || 1, opts.vx || 0),
      grazed: false,
      frozen: !!opts.frozen,
      pendingVx: opts.pendingVx || 0,
      pendingVy: opts.pendingVy || 0,
      age: 0
    });
  }

  function addSpark(x, y, color, count) {
    for (let i = 0; i < (count || 6); i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 3.5;
      sparks.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color: color || '#f5df98',
        life: 1
      });
    }
  }

  /* ======================== 5 种符卡发射算法 ======================== */
  function emitSpellPattern(cx, cy) {
    const spell = SPELLS[currentSpell].id;

    if (spell === 'gungnir') {
      // 蕾米莉亚：旋转红金蔷薇花瓣弹 + 周期性狙击神枪冈格尼尔
      if (tick % 8 === 0) {
        const arms = 10;
        const base = tick * 0.055;
        for (let i = 0; i < arms; i++) {
          const a = base + (Math.PI * 2 * i) / arms;
          const speed = 2.6 + Math.sin(tick * 0.08 + i) * 0.55;
          addBullet({
            x: cx, y: cy,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            r: 5.5,
            color: i % 2 === 0 ? '#ef2346' : '#d4af37',
            shape: 'orb'
          });
        }
      }
      if (tick % 62 === 0) {
        // 神枪冈格尼尔光束与高速红枪弹列
        const aimAngle = mode === 'graze'
          ? Math.atan2(player.y - cy, player.x - cx)
          : Math.PI * 0.5 + Math.sin(tick * 0.04) * 0.7;
        lasers.push({ x: cx, y: cy, angle: aimAngle, life: 1, width: 22, color: '#ff2a4b' });
        for (let k = -2; k <= 2; k++) {
          const a = aimAngle + k * 0.11;
          addBullet({
            x: cx, y: cy,
            vx: Math.cos(a) * 6.4,
            vy: Math.sin(a) * 6.4,
            r: 7,
            color: '#ff2a4b',
            shape: 'spear',
            angle: a
          });
        }
      }
    } else if (spell === 'flandre') {
      // 芙兰朵露：4重分身围绕主阵发射七彩棱晶弹 + 莱瓦汀炎剑横扫
      const rainbow = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];
      if (tick % 10 === 0) {
        for (let clone = 0; clone < 4; clone++) {
          const orbit = tick * 0.02 + (Math.PI * 2 * clone) / 4;
          const ex = cx + Math.cos(orbit) * 115;
          const ey = cy + Math.sin(orbit) * 42;
          for (let j = 0; j < 3; j++) {
            const a = tick * 0.07 + clone * 1.57 + j * ((Math.PI * 2) / 3);
            addBullet({
              x: ex, y: ey,
              vx: Math.cos(a) * 2.8,
              vy: Math.sin(a) * 2.8,
              r: 6,
              color: rainbow[(tick + clone + j) % rainbow.length],
              shape: 'crystal',
              angle: a
            });
          }
        }
      }
      if (tick % 90 === 0) {
        const sweep = Math.PI * 0.25 + Math.sin(tick * 0.05) * 0.8;
        lasers.push({ x: cx, y: cy, angle: sweep, life: 1.15, width: 30, color: '#f97316' });
      }
    } else if (spell === 'theworld') {
      // 十六夜咲夜：每 130 帧发动 45 帧局部时停，在空中排布银刀，解冻瞬间发射
      const cycle = tick % 135;
      if (cycle === 65) {
        sakuyaLocalFreeze = 48;
      }
      if (sakuyaLocalFreeze > 0) {
        if (sakuyaLocalFreeze % 4 === 0) {
          const rx = 80 + Math.random() * (W - 160);
          const ry = 55 + Math.random() * (H * 0.6);
          const targetX = mode === 'graze' ? player.x : W * 0.5;
          const targetY = mode === 'graze' ? player.y : H * 0.78;
          const aim = Math.atan2(targetY - ry, targetX - rx) + (Math.random() - 0.5) * 0.35;
          const spd = 4.6 + Math.random() * 1.6;
          addBullet({
            x: rx, y: ry,
            vx: 0, vy: 0,
            pendingVx: Math.cos(aim) * spd,
            pendingVy: Math.sin(aim) * spd,
            r: 5.5,
            color: Math.random() > 0.35 ? '#7dd3fc' : '#e2e8f0',
            shape: 'knife',
            angle: aim,
            frozen: true
          });
        }
        sakuyaLocalFreeze--;
        if (sakuyaLocalFreeze === 0) {
          // 解除局部时停，所有悬停飞刀齐射！
          for (let i = 0; i < bullets.length; i++) {
            if (bullets[i].frozen) {
              bullets[i].frozen = false;
              bullets[i].vx = bullets[i].pendingVx;
              bullets[i].vy = bullets[i].pendingVy;
            }
          }
          addSpark(cx, cy, '#7dd3fc', 16);
        }
      } else if (tick % 12 === 0) {
        const count = 8;
        const base = tick * 0.06;
        for (let i = 0; i < count; i++) {
          const a = base + (Math.PI * 2 * i) / count;
          addBullet({
            x: cx, y: cy,
            vx: Math.cos(a) * 3.4,
            vy: Math.sin(a) * 3.4,
            r: 5,
            color: '#bae6fd',
            shape: 'knife',
            angle: a
          });
        }
      }
    } else if (spell === 'philosopher') {
      // 帕秋莉：七曜魔法阵，7 个节点旋转发射火水木金土日月交错几何花瓣
      const sevenColors = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#d97706', '#f8fafc', '#a855f7'];
      if (tick % 9 === 0) {
        for (let e = 0; e < 7; e++) {
          const ringAngle = tick * 0.018 + (Math.PI * 2 * e) / 7;
          const ex = cx + Math.cos(ringAngle) * 76;
          const ey = cy + Math.sin(ringAngle) * 76;
          const shootA = ringAngle + Math.sin(tick * 0.04) * 1.15;
          addBullet({
            x: ex, y: ey,
            vx: Math.cos(shootA) * 2.5,
            vy: Math.sin(shootA) * 2.5,
            r: 5.5,
            color: sevenColors[e],
            shape: 'orb'
          });
        }
      }
    } else if (spell === 'typhoon') {
      // 红美铃：双螺旋极彩台风
      if (tick % 4 === 0) {
        const hue = (tick * 7) % 360;
        const col1 = `hsl(${hue}, 92%, 62%)`;
        const col2 = `hsl(${(hue + 180) % 360}, 92%, 62%)`;
        for (let k = 0; k < 2; k++) {
          const dir = k === 0 ? 1 : -1;
          const a = dir * tick * 0.14 + k * Math.PI;
          const spd = 2.9 + (tick % 20) * 0.05;
          addBullet({
            x: cx, y: cy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            r: 6,
            color: k === 0 ? col1 : col2,
            shape: 'crystal',
            angle: a
          });
        }
      }
    }
  }

  /* ======================== 绘制魔法阵与弹幕 ======================== */
  function drawMagicCircle(cx, cy) {
    const accent = SPELLS[currentSpell].accent;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tick * 0.01);

    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 95);
    grad.addColorStop(0, accent + '44');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = accent + '88';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 六芒星
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3 + (s * Math.PI) / 3;
        const px = Math.cos(a) * 68;
        const py = Math.sin(a) * 68;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBullet(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.shadowColor = b.color;
    ctx.shadowBlur = 10;

    if (b.shape === 'knife') {
      ctx.rotate(b.angle);
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-4, -3.5);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-4, 3.5);
      ctx.closePath();
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-3, -1.5);
      ctx.lineTo(-3, 1.5);
      ctx.closePath();
      ctx.fill();
    } else if (b.shape === 'spear') {
      ctx.rotate(b.angle);
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-8, -5);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-8, 5);
      ctx.closePath();
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.fillStyle = '#fff3f5';
      ctx.beginPath();
      ctx.ellipse(2, 0, 7, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.shape === 'crystal') {
      ctx.rotate(b.angle);
      ctx.beginPath();
      ctx.moveTo(b.r * 1.4, 0);
      ctx.lineTo(0, -b.r * 0.85);
      ctx.lineTo(-b.r * 1.4, 0);
      ctx.lineTo(0, b.r * 0.85);
      ctx.closePath();
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = b.core;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayer() {
    if (mode !== 'graze') return;
    ctx.save();
    ctx.translate(player.x, player.y);

    // 外层擦弹判定光环
    ctx.strokeStyle = invulnFrames > 0 ? 'rgba(255,80,100,0.45)' : 'rgba(245, 223, 152, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 博丽阴阳玉旋转外环
    ctx.rotate(tick * 0.08);
    ctx.strokeStyle = '#ef2346';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 1.3);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 12, Math.PI, Math.PI * 2.3);
    ctx.stroke();

    // 中心微小核心判定点
    ctx.shadowColor = '#ff2a4b';
    ctx.shadowBlur = 14;
    ctx.fillStyle = invulnFrames > 0 && tick % 6 < 3 ? '#ff99aa' : '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* ======================== 主循环 ======================== */
  function loop() {
    // 残影背景拖尾
    ctx.fillStyle = sakuyaLocalFreeze > 0
      ? 'rgba(10, 18, 32, 0.32)'
      : 'rgba(9, 3, 8, 0.28)';
    ctx.fillRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.28;

    drawMagicCircle(cx, cy);

    if (!globalTimeStopped) {
      tick++;
      if (invulnFrames > 0) invulnFrames--;

      // 平滑跟随鼠标
      player.x += (player.targetX - player.x) * 0.26;
      player.y += (player.targetY - player.y) * 0.26;

      emitSpellPattern(cx, cy);
    }

    // 绘制光束（冈格尼尔 / 莱瓦汀）
    for (let i = lasers.length - 1; i >= 0; i--) {
      const l = lasers[i];
      if (!globalTimeStopped) l.life -= 0.028;
      if (l.life <= 0) {
        lasers.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.globalAlpha = Math.min(1, l.life);
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 24;
      ctx.fillStyle = l.color;
      ctx.fillRect(0, -l.width * 0.5 * l.life, W * 1.2, l.width * l.life);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -l.width * 0.18 * l.life, W * 1.2, l.width * 0.36 * l.life);
      ctx.restore();
    }

    // 更新与绘制弹幕
    const frozenNow = globalTimeStopped || sakuyaLocalFreeze > 0;
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (!frozenNow && !b.frozen) {
        b.x += b.vx;
        b.y += b.vy;
        b.age++;
      }

      if (b.x < -40 || b.x > W + 40 || b.y < -40 || b.y > H + 40) {
        bullets.splice(i, 1);
        continue;
      }

      // 擦弹与中弹判定
      if (mode === 'graze' && !globalTimeStopped) {
        const dx = b.x - player.x;
        const dy = b.y - player.y;
        const distSq = dx * dx + dy * dy;
        const hitR = b.r * 0.65 + 3.5;
        const grazeR = b.r + 24;

        if (distSq < hitR * hitR && invulnFrames === 0) {
          // 被弹（轻微闪烁并清掉附近弹幕，保护游戏体验）
          invulnFrames = 55;
          score = Math.max(0, Math.floor(score * 0.75));
          addSpark(player.x, player.y, '#ff2a4b', 20);
          if (elHitFlash) {
            elHitFlash.classList.add('flash');
            setTimeout(function () { elHitFlash.classList.remove('flash'); }, 220);
          }
          bullets.splice(i, 1);
          continue;
        } else if (!b.grazed && distSq < grazeR * grazeR) {
          b.grazed = true;
          grazeCount++;
          score += 250;
          addSpark(player.x + dx * 0.4, player.y + dy * 0.4, '#f5df98', 5);
          if (window.SDM.Audio) window.SDM.Audio.playGraze();
        }
      }

      drawBullet(b);
    }

    // 绘制火花
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      if (!globalTimeStopped) {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.045;
      }
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawPlayer();

    // 局部时停提示文字
    if (sakuyaLocalFreeze > 0 && !globalTimeStopped) {
      ctx.save();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.font = '600 13px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— ILLUSION WORLD : TIME FROZEN —', W * 0.5, 30);
      ctx.restore();
    }

    // 刷新 HUD
    if (tick % 4 === 0) {
      if (elBullets) elBullets.textContent = String(bullets.length);
      if (elGraze) elGraze.textContent = String(grazeCount);
      if (elScore) elScore.textContent = String(score).padStart(6, '0');
    }

    requestAnimationFrame(loop);
  }

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    player.targetX = Math.max(16, Math.min(W - 16, clientX - rect.left));
    player.targetY = Math.max(16, Math.min(H - 16, clientY - rect.top));
    player.active = true;
  }

  canvas.addEventListener('mousemove', function (e) {
    updatePointer(e.clientX, e.clientY);
  });

  canvas.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches[0]) {
      updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);

  window.SDM.Danmaku = {
    SPELLS: SPELLS,
    selectSpell: function (index) {
      currentSpell = Math.max(0, Math.min(SPELLS.length - 1, index));
      clearArena();
      tick = 0;
      const sp = SPELLS[currentSpell];
      if (elSpellName) elSpellName.textContent = sp.name;
      if (elSpellCaster) elSpellCaster.textContent = sp.caster;
      if (window.SDM.Audio) window.SDM.Audio.playChime(523.25 + index * 65);
      // 同步按钮激活态
      document.querySelectorAll('.spell-btn').forEach(function (btn, idx) {
        btn.classList.toggle('active', idx === currentSpell);
      });
    },
    setMode: function (newMode) {
      mode = newMode;
      if (elHint) {
        elHint.innerHTML = mode === 'graze'
          ? '移动鼠标控制「博丽阴阳玉」判定点，贴近弹幕边缘触发金色 <strong>GRAZE 擦弹火花</strong>；按 <kbd>T</kbd> 发动咲夜时停冻结全屏弹幕！'
          : '纯粹观赏模式已开启：尽情欣赏红魔馆的几何弹幕美学，按 <kbd>T</kbd> 可随时静止时间定格瞬间。';
      }
    },
    clear: clearArena,
    setGlobalTimeStop: function (stopped) {
      globalTimeStopped = stopped;
    }
  };
})();
