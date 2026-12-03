/* ==========================================================================
   紅魔館 · 全屏大气粒子与咲夜时停飞刀渲染引擎 (atmosphere.js)
   包含：漂浮绯红玫瑰花瓣、暗红火星、远空蝙蝠剪影、指针魔法尾迹、时停飞刀阵
   ========================================================================== */
window.SDM = window.SDM || {};

(function () {
  const canvas = document.getElementById('atmosphere-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let isTimeStopped = false;
  let mouse = { x: W * 0.5, y: H * 0.5, active: false };

  const petals = [];
  const embers = [];
  const bats = [];
  const trails = [];
  const frozenKnives = [];
  const burstParticles = [];

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -20,
      size: 4 + Math.random() * 6,
      vx: -0.35 - Math.random() * 0.7,
      vy: 0.55 + Math.random() * 0.9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.45,
      hue: Math.random() > 0.2 ? '#d91b38' : '#8b0d26'
    };
  }

  function createEmber(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : H + 10,
      r: 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.35 - Math.random() * 0.8,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.35 ? '#ff4664' : '#f5df98'
    };
  }

  function createBat() {
    const fromLeft = Math.random() > 0.5;
    return {
      x: fromLeft ? -40 : W + 40,
      y: 60 + Math.random() * (H * 0.45),
      vx: (fromLeft ? 1 : -1) * (1.2 + Math.random() * 1.6),
      vy: (Math.random() - 0.5) * 0.35,
      wing: Math.random() * Math.PI * 2,
      scale: 0.45 + Math.random() * 0.5,
      alpha: 0.22 + Math.random() * 0.28
    };
  }

  function initParticles() {
    petals.length = 0;
    embers.length = 0;
    bats.length = 0;
    const petalCount = W < 768 ? 16 : 30;
    const emberCount = W < 768 ? 22 : 42;
    for (let i = 0; i < petalCount; i++) petals.push(createPetal(true));
    for (let i = 0; i < emberCount; i++) embers.push(createEmber(true));
    for (let i = 0; i < 4; i++) bats.push(createBat());
  }

  function spawnFrozenKnives() {
    frozenKnives.length = 0;
    const cx = mouse.active ? mouse.x : W * 0.5;
    const cy = mouse.active ? mouse.y : H * 0.45;
    const count = 16;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const dist = 115 + (i % 2) * 58;
      frozenKnives.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        angle: angle + Math.PI, // 指向中心
        vx: Math.cos(angle + Math.PI) * 16,
        vy: Math.sin(angle + Math.PI) * 16,
        alpha: 0,
        released: false
      });
    }
  }

  function releaseFrozenKnives() {
    for (let i = 0; i < frozenKnives.length; i++) {
      frozenKnives[i].released = true;
    }
  }

  function spawnBurst(x, y, colors) {
    const palette = colors || ['#ef2346', '#f5df98', '#ff647f'];
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 6.5;
      burstParticles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        size: 2.5 + Math.random() * 4.5,
        color: palette[i % palette.length],
        life: 1,
        decay: 0.015 + Math.random() * 0.02
      });
    }
  }

  function drawKnife(k) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(k.angle);
    ctx.globalAlpha = k.alpha;

    // 银色寒光
    ctx.shadowColor = '#7dd3fc';
    ctx.shadowBlur = 14;

    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-4, -4.5);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-4, 4.5);
    ctx.closePath();
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-20, 0);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();
  }

  function drawBat(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(b.scale, b.scale);
    ctx.globalAlpha = b.alpha;
    ctx.fillStyle = '#18050d';
    const flap = Math.sin(b.wing) * 8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-12, -14 + flap, -26, -2 + flap);
    ctx.quadraticCurveTo(-15, 6, -8, 4);
    ctx.lineTo(0, 7);
    ctx.lineTo(8, 4);
    ctx.quadraticCurveTo(15, 6, 26, -2 + flap);
    ctx.quadraticCurveTo(12, -14 + flap, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);

    // 1. 远空蝙蝠剪影
    for (let i = 0; i < bats.length; i++) {
      const b = bats[i];
      if (!isTimeStopped) {
        b.x += b.vx;
        b.y += b.vy + Math.sin(b.wing * 0.5) * 0.25;
        b.wing += 0.16;
        if (b.x < -80 || b.x > W + 80) {
          bats[i] = createBat();
        }
      }
      drawBat(b);
    }

    // 2. 上升的绯红与金色火星
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      if (!isTimeStopped) {
        e.phase += 0.04;
        e.x += e.vx + Math.sin(e.phase) * 0.3;
        e.y += e.vy;
        if (e.y < -15) embers[i] = createEmber(false);
      }
      ctx.save();
      ctx.globalAlpha = e.alpha * (0.65 + 0.35 * Math.sin(e.phase));
      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. 飘落的红玫瑰花瓣
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      if (!isTimeStopped) {
        p.sway += 0.025;
        p.x += p.vx + Math.sin(p.sway) * 0.65;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.y > H + 25 || p.x < -30) {
          petals[i] = createPetal(false);
          petals[i].x = Math.random() * (W + 180);
        }
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.hue;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. 指针魔法光点尾迹
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i];
      if (!isTimeStopped) {
        t.life -= 0.032;
        t.y -= 0.35;
      }
      if (t.life <= 0) {
        trails.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = t.life * 0.6;
      ctx.fillStyle = t.color;
      ctx.shadowColor = t.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * t.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. 角色技能粒子爆发
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const bp = burstParticles[i];
      if (!isTimeStopped) {
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.vx *= 0.96;
        bp.vy *= 0.96;
        bp.life -= bp.decay;
      }
      if (bp.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = bp.life;
      ctx.fillStyle = bp.color;
      ctx.shadowColor = bp.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, bp.size * bp.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. 咲夜「时间停止」悬停与齐射飞刀
    for (let i = frozenKnives.length - 1; i >= 0; i--) {
      const k = frozenKnives[i];
      if (!k.released) {
        k.alpha = Math.min(0.95, k.alpha + 0.08);
      } else {
        k.x += k.vx;
        k.y += k.vy;
        k.alpha -= 0.025;
        if (k.alpha <= 0) {
          frozenKnives.splice(i, 1);
          continue;
        }
      }
      drawKnife(k);
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', function () {
    resize();
    initParticles();
  });

  window.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
    if (trails.length < 36 && Math.random() > 0.35) {
      trails.push({
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        r: 1.8 + Math.random() * 2.2,
        life: 1,
        color: isTimeStopped ? '#7dd3fc' : (Math.random() > 0.45 ? '#ef2346' : '#f5df98')
      });
    }
  });

  resize();
  initParticles();
  requestAnimationFrame(frame);

  window.SDM.Atmosphere = {
    setTimeStop: function (stopped) {
      isTimeStopped = stopped;
      if (stopped) {
        spawnFrozenKnives();
      } else {
        releaseFrozenKnives();
      }
    },
    burst: function (x, y, colors) {
      spawnBurst(
        typeof x === 'number' ? x : W * 0.5,
        typeof y === 'number' ? y : H * 0.5,
        colors
      );
    }
  };
})();
