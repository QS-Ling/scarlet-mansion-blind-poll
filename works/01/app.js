(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const supportsInert = 'inert' in HTMLElement.prototype;

  /* ============================================================
     OVERTURE
     ============================================================ */
  const intro = $('#intro');
  const introSkip = $('#introSkip');
  let introFinished = false;
  let introTimer = null;

  const syncScrollLock = () => {
    const overlayOpen =
      $('#mobileNav')?.classList.contains('is-open') ||
      $('#residentModal')?.classList.contains('is-open') ||
      $('#passOverlay')?.classList.contains('is-open');
    body.classList.toggle('no-scroll', Boolean(overlayOpen));
  };

  const finishIntro = () => {
    if (introFinished) return;
    introFinished = true;
    if (introTimer) window.clearTimeout(introTimer);
    intro?.classList.add('is-out');
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    window.setTimeout(() => {
      if (!intro) return;
      intro.setAttribute('aria-hidden', 'true');
      intro.style.display = 'none';
    }, 1200);
    syncScrollLock();
  };

  const startIntroTimer = () => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('skipintro') || reducedMotion.matches) {
      window.setTimeout(finishIntro, reducedMotion.matches ? 120 : 300);
      return;
    }
    introTimer = window.setTimeout(finishIntro, 2800);
  };

  if (intro) {
    intro.addEventListener('click', finishIntro);
    introSkip?.addEventListener('click', (event) => {
      event.stopPropagation();
      finishIntro();
    });
    document.addEventListener('keydown', (event) => {
      if (introFinished) return;
      if (['Escape', 'Enter', ' ', 'Spacebar'].includes(event.key)) {
        event.preventDefault();
        finishIntro();
      }
    });
    startIntroTimer();
  } else {
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
  }

  /* ============================================================
     SCROLL / HEADER / PROGRESS
     ============================================================ */
  const header = $('#siteHeader');
  const progressBar = $('#scrollProgress');
  let lastScrollY = window.scrollY;
  let scrollTicking = false;

  const updateScrollUI = () => {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, y / maxScroll));
    if (progressBar) progressBar.style.width = `${progress * 100}%`;

    if (header) {
      header.classList.toggle('is-scrolled', y > 30);
      const navOpen = $('#mobileNav')?.classList.contains('is-open');
      if (!navOpen && y > 640 && y > lastScrollY + 6) {
        header.classList.add('is-hidden');
      } else if (y < lastScrollY - 4 || y < 180 || navOpen) {
        header.classList.remove('is-hidden');
      }
    }
    lastScrollY = y;
    scrollTicking = false;
  };

  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  header?.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  header?.addEventListener('pointerenter', () => header.classList.remove('is-hidden'));
  updateScrollUI();

  /* ============================================================
     MOBILE NAVIGATION
     ============================================================ */
  const menuBtn = $('#menuBtn');
  const mobileNav = $('#mobileNav');
  let menuPreviousFocus = null;

  const setMobileNav = (open) => {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    mobileNav.setAttribute('aria-hidden', String(!open));
    mobileNav.classList.toggle('is-open', open);
    if (supportsInert) mobileNav.inert = !open;
    if (open) {
      menuPreviousFocus = document.activeElement;
      header?.classList.remove('is-hidden');
      const firstLink = $('a', mobileNav);
      window.setTimeout(() => firstLink?.focus({ preventScroll: true }), 280);
    } else {
      if (menuPreviousFocus instanceof HTMLElement) {
        menuPreviousFocus.focus({ preventScroll: true });
      }
      menuPreviousFocus = null;
    }
    syncScrollLock();
  };

  if (menuBtn && mobileNav) {
    if (supportsInert) mobileNav.inert = true;
    menuBtn.addEventListener('click', () => {
      setMobileNav(!mobileNav.classList.contains('is-open'));
    });
    $$('a', mobileNav).forEach((link) => {
      link.addEventListener('click', () => setMobileNav(false));
    });
  }

  /* ============================================================
     ACTIVE SECTION IN NAV
     ============================================================ */
  const navLinks = $$('.nav a');
  const sectionMap = new Map();
  navLinks.forEach((link) => {
    const id = link.getAttribute('href')?.slice(1);
    if (id) sectionMap.set(id, link);
  });

  const setActiveNav = (id) => {
    navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`));
  };

  if ('IntersectionObserver' in window && sectionMap.size) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: '-38% 0px -54% 0px', threshold: 0 }
    );
    ['prologue', 'mansion', 'residents', 'tea', 'chronicles', 'invitation'].forEach((id) => {
      const section = document.getElementById(id);
      if (section) navObserver.observe(section);
    });
  }

  /* ============================================================
     REVEALS & COUNT-UP
     ============================================================ */
  const revealElements = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('in-view'));
  }

  const numberElements = $$('[data-count]');
  const animateNumber = (el) => {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    if (reducedMotion.matches) {
      el.textContent = String(target);
      return;
    }
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const raw = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - raw, 3);
      el.textContent = String(Math.round(target * eased));
      if (raw < 1) window.requestAnimationFrame(tick);
    };
    el.textContent = '0';
    window.requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const numberObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateNumber(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    numberElements.forEach((el) => numberObserver.observe(el));
  } else {
    numberElements.forEach(animateNumber);
  }

  /* ============================================================
     HERO SKY CANVAS
     ============================================================ */
  const hero = $('.hero');
  const canvas = $('#skyCanvas');

  if (canvas && hero) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let motes = [];
    let shootingStar = null;
    let nextShootingStar = performance.now() + 5500;
    let animationFrame = null;
    let heroVisible = true;

    const random = (min, max) => min + Math.random() * (max - min);

    const buildScene = () => {
      const starCount = Math.min(150, Math.max(46, Math.round((width * height) / 11500)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.78,
        r: random(0.35, 1.45),
        alpha: random(0.25, 0.9),
        phase: random(0, Math.PI * 2),
        speed: random(0.25, 1.1),
        red: Math.random() > 0.86
      }));
      const moteCount = width < 700 ? 18 : 34;
      motes = Array.from({ length: moteCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: random(0.5, 1.8),
        vx: random(-0.06, 0.13),
        vy: random(-0.22, -0.06),
        alpha: random(0.08, 0.34),
        phase: random(0, Math.PI * 2)
      }));
    };

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScene();
      if (reducedMotion.matches) drawFrame(performance.now(), true);
    };

    const drawStar = (star, time) => {
      const twinkle = 0.5 + 0.5 * Math.sin(time * 0.001 * star.speed + star.phase);
      const alpha = star.alpha * (0.38 + twinkle * 0.62);
      const color = star.red ? `rgba(237, 119, 124, ${alpha})` : `rgba(244, 232, 218, ${alpha})`;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
      if (star.r > 1.05 && twinkle > 0.78) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.55;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(star.x - star.r * 4, star.y);
        ctx.lineTo(star.x + star.r * 4, star.y);
        ctx.moveTo(star.x, star.y - star.r * 4);
        ctx.lineTo(star.x, star.y + star.r * 4);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    const drawFrame = (time, staticFrame = false) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      for (const star of stars) drawStar(star, staticFrame ? 800 : time);

      for (const mote of motes) {
        if (!staticFrame) {
          mote.x += mote.vx;
          mote.y += mote.vy;
          if (mote.y < -10) {
            mote.y = height + 10;
            mote.x = Math.random() * width;
          }
          if (mote.x < -10) mote.x = width + 10;
          if (mote.x > width + 10) mote.x = -10;
        }
        const glow = 0.6 + 0.4 * Math.sin(time * 0.0009 + mote.phase);
        const gradient = ctx.createRadialGradient(mote.x, mote.y, 0, mote.x, mote.y, mote.r * 6);
        gradient.addColorStop(0, `rgba(219, 79, 81, ${mote.alpha * glow})`);
        gradient.addColorStop(0.45, `rgba(145, 26, 44, ${mote.alpha * glow * 0.4})`);
        gradient.addColorStop(1, 'rgba(145, 26, 44, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r * 6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!staticFrame) {
        if (!shootingStar && time > nextShootingStar) {
          shootingStar = {
            x: random(width * 0.2, width * 0.9),
            y: random(height * 0.08, height * 0.35),
            vx: random(-8, -4.5),
            vy: random(1.4, 3),
            life: 0,
            maxLife: 34
          };
          nextShootingStar = time + random(9000, 17000);
        }
        if (shootingStar) {
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life += 1;
          const alpha = Math.sin((shootingStar.life / shootingStar.maxLife) * Math.PI) * 0.65;
          const tailX = shootingStar.x + shootingStar.vx * 7;
          const tailY = shootingStar.y + shootingStar.vy * 7;
          const gradient = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
          gradient.addColorStop(0, `rgba(255, 230, 206, ${alpha})`);
          gradient.addColorStop(1, 'rgba(255, 230, 206, 0)');
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
          if (shootingStar.life > shootingStar.maxLife) shootingStar = null;
        }
      }

      ctx.globalCompositeOperation = 'source-over';
    };

    const loop = (time) => {
      if (!heroVisible || document.hidden) {
        animationFrame = null;
        return;
      }
      drawFrame(time);
      animationFrame = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (animationFrame || reducedMotion.matches) return;
      animationFrame = window.requestAnimationFrame(loop);
    };

    resizeCanvas();
    if (!reducedMotion.matches) {
      startLoop();
      if ('IntersectionObserver' in window) {
        const heroObserver = new IntersectionObserver(
          (entries) => {
            heroVisible = entries[0].isIntersecting;
            if (heroVisible) startLoop();
          },
          { threshold: 0 }
        );
        heroObserver.observe(hero);
      }
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resizeCanvas, 180);
      });
    }
  }

  /* ============================================================
     HERO PARALLAX
     ============================================================ */
  if (hero && finePointer && !reducedMotion.matches) {
    const moonWrap = $('.hero__moon-wrap');
    const mansion = $('.hero__mansion');
    const heroContent = $('.hero__content');
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let parallaxFrame = null;

    const renderParallax = () => {
      currentX += (targetX - currentX) * 0.075;
      currentY += (targetY - currentY) * 0.075;
      if (moonWrap) {
        moonWrap.style.transform = `translateX(calc(-50% + ${(currentX * 24).toFixed(2)}px)) translateY(${(currentY * 16).toFixed(2)}px)`;
      }
      if (mansion) {
        mansion.style.transform = `translateX(calc(-50% + ${(currentX * 9).toFixed(2)}px)) translateY(${(currentY * 6).toFixed(2)}px)`;
      }
      if (heroContent) {
        heroContent.style.transform = `translate3d(${(currentX * -5).toFixed(2)}px, ${(currentY * -4).toFixed(2)}px, 0)`;
      }
      if (Math.abs(targetX - currentX) > 0.0005 || Math.abs(targetY - currentY) > 0.0005) {
        parallaxFrame = window.requestAnimationFrame(renderParallax);
      } else {
        parallaxFrame = null;
      }
    };

    hero.addEventListener(
      'pointermove',
      (event) => {
        const rect = hero.getBoundingClientRect();
        targetX = (event.clientX - rect.left) / rect.width - 0.5;
        targetY = (event.clientY - rect.top) / rect.height - 0.5;
        if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(renderParallax);
      },
      { passive: true }
    );
    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(renderParallax);
    });
  }

  /* ============================================================
     CUSTOM CURSOR
     ============================================================ */
  const cursor = $('#cursor');
  if (cursor && finePointer && !reducedMotion.matches) {
    const ring = $('.cursor__ring', cursor);
    const dot = $('.cursor__dot', cursor);
    const label = $('.cursor__label', cursor);
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let dotX = mouseX;
    let dotY = mouseY;
    let cursorFrame = null;
    let cursorVisible = false;

    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      dotX += (mouseX - dotX) * 0.62;
      dotY += (mouseY - dotY) * 0.62;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
      label.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate3d(0, 4px, 0)`;
      if (Math.abs(mouseX - ringX) > 0.1 || Math.abs(mouseY - ringY) > 0.1) {
        cursorFrame = window.requestAnimationFrame(renderCursor);
      } else {
        cursorFrame = null;
      }
    };

    document.addEventListener(
      'pointermove',
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        if (!cursorVisible) {
          cursorVisible = true;
          document.documentElement.classList.add('has-custom-cursor');
          cursor.style.opacity = '1';
        }
        if (!cursorFrame) cursorFrame = window.requestAnimationFrame(renderCursor);
      },
      { passive: true }
    );

    document.addEventListener('pointerover', (event) => {
      const target = event.target.closest('a, button, [role="button"], .map-room, .resident-card');
      if (!target) {
        document.documentElement.classList.remove('cursor-hover');
        label.textContent = '';
        return;
      }
      let text = '';
      if (target.closest('.map-room')) text = 'EXPLORE';
      else if (target.closest('.resident-card')) text = 'ARCHIVE';
      else if (target.closest('.knock')) text = 'KNOCK';
      else if (target.closest('.js-audio-toggle')) text = 'WALTZ';
      else if (target.closest('.nav') || target.closest('.header__invite')) text = 'ENTER';
      document.documentElement.classList.add('cursor-hover');
      label.textContent = text;
    });

    document.addEventListener('pointerleave', () => {
      cursor.style.opacity = '0';
      document.documentElement.classList.remove('cursor-hover');
    });
    document.addEventListener('pointerenter', () => {
      if (cursorVisible) cursor.style.opacity = '1';
    });
    document.addEventListener('pointerdown', () => {
      ring.style.borderColor = 'rgba(240, 217, 168, 0.95)';
    });
    document.addEventListener('pointerup', () => {
      ring.style.borderColor = '';
    });
  }

  /* ============================================================
     FLOOR PLAN
     ============================================================ */
  const mapData = {
    hall: {
      no: '01',
      en: 'GRAND HALL',
      name: '大厅',
      desc: '血色长毯自门厅一路铺向阶梯，水晶吊灯将光切成细碎的猩红。壁炉里的火从五百年前燃烧至今，却从未添过一根柴。',
      guest: '全体住人',
      danger: '低 · 通常',
      quote: '“欢迎。请把伞和名字一起留在门外。”'
    },
    library: {
      no: '02',
      en: 'THE UNMOVING LIBRARY',
      name: '大图书馆',
      desc: '书架高得看不见顶端，魔导书在无人翻阅时窃窃私语。空气里是纸页、尘埃与七曜元素混合的气味。',
      guest: '帕秋莉、小恶魔',
      danger: '中 · 迷路风险极高',
      quote: '“安静。书在听。”'
    },
    tearoom: {
      no: '03',
      en: 'THE CRIMSON PARLOR',
      name: '茶室',
      desc: '银器、蕾丝与血色的茶汤。馆主相信，任何命运都可以在一杯茶的时间里被重新安排。',
      guest: '蕾米莉亚',
      danger: '中 · 会被留下喝茶',
      quote: '“坐下吧。命运已经替你选好了座位。”'
    },
    courtyard: {
      no: '04',
      en: 'THE ROSE COURTYARD',
      name: '中庭',
      desc: '红玫瑰在雾里开得过分鲜艳。门卫靠在门边打盹，梦里大概正在与某位黑白魔法使过招。',
      guest: '红美铃',
      danger: '低 · 睡着时',
      quote: '“我没睡。我在用气感知四周。”'
    },
    tower: {
      no: '05',
      en: 'THE THIRTEENTH BELL',
      name: '钟楼',
      desc: '钟面没有数字，只有十二道刻痕。女仆长偶尔会让它多敲一下——那通常是有人迟到了。',
      guest: '十六夜咲夜',
      danger: '时间异常',
      quote: '“迟到一秒，也是迟到。”'
    },
    basement: {
      no: '06',
      en: 'THE LOCKED BASEMENT',
      name: '地下室',
      desc: '厚重的门后是芙兰朵露的房间。墙壁上贴满彩纸与蜡笔画，唯一一扇窗，永远朝着月亮。',
      guest: '芙兰朵露',
      danger: '极高',
      quote: '“姐姐说，月亮出来之前不可以出门。”'
    }
  };

  const roomOrder = ['hall', 'library', 'tearoom', 'courtyard', 'tower', 'basement'];
  const mapDetail = $('#mapDetail');
  const roomElements = $$('.map-room');
  const detailFields = mapDetail
    ? {
        no: $('[data-field="no"]', mapDetail),
        en: $('[data-field="en"]', mapDetail),
        name: $('[data-field="name"]', mapDetail),
        desc: $('[data-field="desc"]', mapDetail),
        guest: $('[data-field="guest"]', mapDetail),
        danger: $('[data-field="danger"]', mapDetail),
        quote: $('[data-field="quote"]', mapDetail)
      }
    : null;
  const mapDots = $$('.map-detail__dot');
  let mapSwapTimer = null;

  const applyMapState = (key) => {
    const data = mapData[key];
    if (!data || !mapDetail || !detailFields) return;
    mapDetail.dataset.activeRoom = key;
    roomElements.forEach((room) => {
      const active = room.dataset.room === key;
      room.classList.toggle('is-active', active);
      room.setAttribute('aria-pressed', String(active));
    });
    detailFields.no.textContent = data.no;
    detailFields.en.textContent = data.en;
    detailFields.name.textContent = data.name;
    detailFields.desc.textContent = data.desc;
    detailFields.guest.textContent = data.guest;
    detailFields.danger.textContent = data.danger;
    detailFields.quote.textContent = data.quote;
    const activeIndex = roomOrder.indexOf(key);
    mapDots.forEach((dot, index) => dot.classList.toggle('is-active', index === activeIndex));
  };

  const selectRoom = (key) => {
    if (!mapData[key] || !mapDetail) return;
    if (mapDetail.dataset.activeRoom === key) return;
    mapDetail.classList.add('is-swapping');
    roomElements.forEach((room) => {
      const active = room.dataset.room === key;
      room.classList.toggle('is-active', active);
      room.setAttribute('aria-pressed', String(active));
    });
    if (mapSwapTimer) window.clearTimeout(mapSwapTimer);
    mapSwapTimer = window.setTimeout(() => {
      applyMapState(key);
      mapDetail.classList.remove('is-swapping');
    }, 180);
  };

  if (mapDetail && roomElements.length) {
    applyMapState('hall');
    const mapWrap = $('.map-wrap');
    const mapSwipe = $('.map-swipe');
    if (mapWrap && mapSwipe) {
      mapWrap.addEventListener(
        'scroll',
        () => {
          if (Math.abs(mapWrap.scrollLeft) > 12) mapSwipe.classList.add('is-hidden');
        },
        { passive: true }
      );
    }
    roomElements.forEach((room) => {
      room.addEventListener('click', () => selectRoom(room.dataset.room));
      room.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectRoom(room.dataset.room);
          return;
        }
        if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        const currentIndex = roomOrder.indexOf(room.dataset.room);
        const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
        const nextIndex = (currentIndex + direction + roomOrder.length) % roomOrder.length;
        const nextKey = roomOrder[nextIndex];
        const nextRoom = roomElements.find((el) => el.dataset.room === nextKey);
        selectRoom(nextKey);
        nextRoom?.focus({ preventScroll: true });
      });
    });
  }

  /* ============================================================
     RESIDENT ARCHIVE
     ============================================================ */
  const residentData = {
    remilia: {
      index: 'FILE · I',
      en: 'REMILIA SCARLET',
      name: '蕾米莉亚·斯卡雷特',
      epithet: '永远鲜红的幼月',
      lore: '夜之眷属的君主，红魔馆的主人。拥有操纵命运程度的能力，却热衷于把命运写进茶会邀请函里。她看起来永远年幼，却已经看过四百九十五个冬天。喜欢红茶、游戏，以及被人认真地对待。',
      quote: '“命运向来站在我这一边。”',
      accent: '#d23a50',
      rgb: '210,58,80',
      stats: [
        ['危险度', '高', 78],
        ['优雅指数', '极高', 96],
        ['任性频率', '偶尔', 46]
      ]
    },
    flandre: {
      index: 'FILE · II',
      en: 'FLANDRE SCARLET',
      name: '芙兰朵露·斯卡雷特',
      epithet: '恶魔之妹',
      lore: '馆主的妹妹，被留在地下室深处的少女。她的力量足以将目之所及的一切握碎，但更多时候，她只想找人陪她玩。彩纸、蜡烛与水晶，是她为夜晚准备的玩具。',
      quote: '“要不要一起玩？我会很小心的。”',
      accent: '#e4a84c',
      rgb: '228,168,76',
      stats: [
        ['危险度', '极危', 98],
        ['破坏力', '极危', 99],
        ['纯真度', '满格', 91]
      ]
    },
    sakuya: {
      index: 'FILE · III',
      en: 'SAKUYA IZAYOI',
      name: '十六夜咲夜',
      epithet: '完美而潇洒的从者',
      lore: '红魔馆的女仆长，也是唯一能把这座宅邸打理得滴水不漏的人。她操纵时间，却总在为主人迟到的下午茶补上最后一秒。飞刀、怀表与银器，是她永恒不变的三件套。',
      quote: '“今夜的时间，由我保管。”',
      accent: '#c9c4cf',
      rgb: '201,196,207',
      stats: [
        ['完美度', '极高', 97],
        ['危险度', '高', 74],
        ['时间感', '异常', 88]
      ]
    },
    patchouli: {
      index: 'FILE · IV',
      en: 'PATCHOULI KNOWLEDGE',
      name: '帕秋莉·诺蕾姬',
      epithet: '不动的大图书馆',
      lore: '不动的大图书馆的主人，精通七曜魔法。她很少离开书库，因为书页里藏着比走廊更辽阔的世界。哮喘与低血压让她名副其实地“不动”，但她的知识几乎没有边界。',
      quote: '“知识的味道，比红茶更值得细品。”',
      accent: '#ab88ca',
      rgb: '171,136,202',
      stats: [
        ['知识量', '无限', 99],
        ['危险度', '中', 61],
        ['体力值', '极低', 16]
      ]
    },
    meiling: {
      index: 'FILE · V',
      en: 'HONG MEILING',
      name: '红美铃',
      epithet: '华人小姑娘',
      lore: '红魔馆的门卫，擅长被称为“气”的武术。她大多数时候在睡觉，少数时候在和访客切磋，极少数时候会被女仆长的飞刀叫醒。她守着的门，其实很少真正锁上。',
      quote: '“我只是闭目养神，真的只闭了一下。”',
      accent: '#7eaf96',
      rgb: '126,175,150',
      stats: [
        ['武技', '高', 84],
        ['危险度', '中', 55],
        ['睡意', '极高', 94]
      ]
    },
    koakuma: {
      index: 'FILE · VI',
      en: 'KOAKUMA',
      name: '小恶魔',
      epithet: '图书馆的小恶魔',
      lore: '大图书馆里的小恶魔，负责整理永远也整理不完的魔导书。她没有名字，或者说名字并不重要。只要你有想找的书，她就会出现；只要你回头，她又消失在书架之间。',
      quote: '“需要我替你找哪一本书呢？”',
      accent: '#cf7d8c',
      rgb: '207,125,140',
      stats: [
        ['好奇心', '极高', 92],
        ['危险度', '低', 30],
        ['隐匿术', '高', 76]
      ]
    }
  };

  const residentModal = $('#residentModal');
  const residentPanel = residentModal ? $('.modal__panel', residentModal) : null;
  let residentPreviousFocus = null;

  const openResident = (key, card) => {
    const data = residentData[key];
    if (!data || !residentModal || !residentPanel) return;
    residentPreviousFocus = card || document.activeElement;
    residentPanel.style.setProperty('--accent', data.accent);
    residentPanel.style.setProperty('--accent-rgb', data.rgb);
    $('#residentIndex').textContent = data.index;
    $('#residentEn').textContent = data.en;
    $('#residentName').textContent = data.name;
    $('#residentEpithet').textContent = data.epithet;
    $('#residentLore').textContent = data.lore;
    $('#residentQuote').textContent = data.quote;
    const sigilSource = card?.querySelector('.resident-card__sigil');
    $('#residentSigil').innerHTML = sigilSource ? sigilSource.innerHTML : '';
    $('#residentStats').innerHTML = data.stats
      .map(
        ([statName, statLabel, value]) => `
          <div class="modal__stat">
            <div><span>${statName}</span><b>${statLabel}</b></div>
            <i><span style="width:${value}%"></span></i>
          </div>`
      )
      .join('');
    residentModal.classList.add('is-open');
    residentModal.setAttribute('aria-hidden', 'false');
    if (supportsInert) residentModal.inert = false;
    syncScrollLock();
    window.setTimeout(() => $('.modal__close', residentModal)?.focus({ preventScroll: true }), 80);
  };

  const closeResident = () => {
    if (!residentModal) return;
    residentModal.classList.remove('is-open');
    residentModal.setAttribute('aria-hidden', 'true');
    if (supportsInert) residentModal.inert = true;
    syncScrollLock();
    if (residentPreviousFocus instanceof HTMLElement) {
      residentPreviousFocus.focus({ preventScroll: true });
    }
    residentPreviousFocus = null;
  };

  if (residentModal) {
    if (supportsInert) residentModal.inert = true;
    $$('.resident-card').forEach((card) => {
      const key = card.dataset.resident;
      card.addEventListener('click', () => openResident(key, card));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openResident(key, card);
        }
      });
      card.addEventListener(
        'pointermove',
        (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
        },
        { passive: true }
      );
    });
    $$('[data-modal-close]', residentModal).forEach((el) => el.addEventListener('click', closeResident));
  }

  /* ============================================================
     NIGHT WALTZ — generative Web Audio score
     ============================================================ */
  class NightWaltz {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.dry = null;
      this.reverb = null;
      this.session = null;
      this.playing = false;
      this.timer = null;
      this.nextBar = 0;
      this.bar = 0;
      this.progression = [
        { bass: 73.42, chord: [146.83, 174.61, 220.0], melody: [587.33, 698.46, 880.0, 698.46] },
        { bass: 58.27, chord: [116.54, 146.83, 174.61], melody: [466.16, 587.33, 698.46, 587.33] },
        { bass: 49.0, chord: [98.0, 116.54, 146.83], melody: [392.0, 466.16, 587.33, 466.16] },
        { bass: 55.0, chord: [110.0, 138.59, 164.81], melody: [440.0, 554.37, 659.25, 554.37] }
      ];
    }

    makeImpulse(ctx, seconds, decay) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const buffer = ctx.createBuffer(2, length, rate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = buffer.getChannelData(channel);
        for (let i = 0; i < length; i += 1) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
      }
      return buffer;
    }

    init() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error('Web Audio is not supported');
      const ctx = new AudioContextClass();
      const master = ctx.createGain();
      master.gain.value = 0.52;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -22;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.35;
      master.connect(compressor);
      compressor.connect(ctx.destination);
      const dry = ctx.createGain();
      dry.gain.value = 0.72;
      dry.connect(master);
      const reverb = ctx.createConvolver();
      reverb.buffer = this.makeImpulse(ctx, 3.1, 2.4);
      const wet = ctx.createGain();
      wet.gain.value = 0.42;
      reverb.connect(wet);
      wet.connect(master);
      this.ctx = ctx;
      this.master = master;
      this.dry = dry;
      this.reverb = reverb;
    }

    voice(freq, when, duration, options = {}) {
      if (!this.ctx || !this.session) return;
      const {
        type = 'sine',
        gain = 0.02,
        attack = 0.008,
        filter = 2200,
        pan = 0
      } = options;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, when);
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, when);
      amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), when + attack);
      amp.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(filter, when);
      lowpass.Q.value = 0.45;
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panner) panner.pan.value = pan;
      osc.connect(amp);
      amp.connect(lowpass);
      if (panner) {
        lowpass.connect(panner);
        panner.connect(this.session);
      } else {
        lowpass.connect(this.session);
      }
      osc.start(when);
      osc.stop(when + duration + 0.1);
    }

    schedule() {
      if (!this.ctx || !this.playing) return;
      const beat = 60 / 63;
      const barLength = beat * 3;
      while (this.nextBar < this.ctx.currentTime + 1.3) {
        const bar = this.progression[this.bar % this.progression.length];
        const start = this.nextBar;
        bar.chord.forEach((freq, index) => {
          this.voice(freq, start, barLength * 1.06, {
            type: index === 1 ? 'triangle' : 'sine',
            gain: index === 0 ? 0.021 : 0.016,
            attack: 0.85,
            filter: 1050,
            pan: (index - 1) * 0.4
          });
        });
        this.voice(bar.bass, start, barLength * 0.94, {
          type: 'triangle',
          gain: 0.047,
          attack: 0.02,
          filter: 280,
          pan: -0.08
        });
        this.voice(bar.bass * 1.5, start + barLength * 0.66, barLength * 0.3, {
          type: 'sine',
          gain: 0.018,
          attack: 0.02,
          filter: 240,
          pan: 0.08
        });
        bar.melody.forEach((freq, index) => {
          const noteStart = start + index * (barLength / bar.melody.length);
          const pan = index % 2 === 0 ? -0.28 : 0.3;
          this.voice(freq, noteStart, 1.15, {
            type: 'sine',
            gain: 0.018,
            attack: 0.006,
            filter: 3600,
            pan
          });
          this.voice(freq * 2, noteStart, 0.55, {
            type: 'sine',
            gain: 0.005,
            attack: 0.004,
            filter: 5200,
            pan: -pan * 0.5
          });
        });
        if (this.bar % 8 === 0) {
          this.voice(bar.bass * 8, start, 2.3, {
            type: 'sine',
            gain: 0.008,
            attack: 0.01,
            filter: 6000,
            pan: 0.18
          });
        }
        this.bar += 1;
        this.nextBar += barLength;
      }
    }

    async start() {
      if (!this.ctx) this.init();
      await this.ctx.resume();
      if (this.playing) return;
      this.playing = true;
      this.bar = 0;
      const session = this.ctx.createGain();
      session.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      session.connect(this.dry);
      session.connect(this.reverb);
      this.session = session;
      const now = this.ctx.currentTime;
      session.gain.exponentialRampToValueAtTime(1, now + 1.3);
      this.nextBar = now + 0.12;
      this.schedule();
      this.timer = window.setInterval(() => this.schedule(), 420);
    }

    stop() {
      if (!this.ctx || !this.playing) return;
      this.playing = false;
      if (this.timer) window.clearInterval(this.timer);
      this.timer = null;
      const session = this.session;
      this.session = null;
      if (!session) return;
      const now = this.ctx.currentTime;
      const level = Math.max(0.0001, session.gain.value);
      session.gain.cancelScheduledValues(now);
      session.gain.setValueAtTime(level, now);
      session.gain.exponentialRampToValueAtTime(0.0001, now + 1);
      window.setTimeout(() => {
        try {
          session.disconnect();
        } catch (error) {
          /* already disconnected */
        }
      }, 1600);
    }

    knock() {
      if (!this.ctx || !this.master) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i += 1) {
        const start = now + i * 0.19;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(86, start);
        osc.frequency.exponentialRampToValueAtTime(43, start + 0.2);
        const amp = ctx.createGain();
        amp.gain.setValueAtTime(0.0001, start);
        amp.gain.exponentialRampToValueAtTime(0.14, start + 0.008);
        amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);
        osc.connect(amp);
        amp.connect(this.master);
        osc.start(start);
        osc.stop(start + 0.4);
      }
    }
  }

  const waltz = new NightWaltz();
  const audioButtons = $$('.js-audio-toggle');
  let audioStarting = false;

  const setAudioUI = (isOn) => {
    body.classList.toggle('is-audio-on', isOn);
    audioButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(isOn));
      const label = $('[data-audio-label]', button);
      if (label) {
        label.textContent = isOn ? '正在播放《雾之湖夜曲》' : '播放《雾之湖夜曲》';
      }
    });
    const headerLabel = $('.audio-btn__label');
    if (headerLabel) headerLabel.textContent = isOn ? '暂停' : '夜曲';
    const heroLabel = $('.hero__actions [data-audio-label]');
    if (heroLabel) heroLabel.textContent = isOn ? '暂停夜曲' : '聆听夜曲';
  };

  const toggleAudio = async () => {
    if (audioStarting) return;
    audioStarting = true;
    audioButtons.forEach((button) => button.setAttribute('aria-busy', 'true'));
    try {
      if (waltz.playing) {
        waltz.stop();
        setAudioUI(false);
      } else {
        await waltz.start();
        setAudioUI(true);
      }
    } catch (error) {
      audioButtons.forEach((button) => {
        button.setAttribute('aria-pressed', 'false');
        button.disabled = true;
        const label = $('[data-audio-label]', button);
        if (label) label.textContent = '夜曲暂不可用';
      });
      const headerLabel = $('.audio-btn__label');
      if (headerLabel) headerLabel.textContent = '无夜曲';
      // eslint-disable-next-line no-console
      console.warn('Night Waltz could not start:', error);
    } finally {
      audioStarting = false;
      audioButtons.forEach((button) => button.removeAttribute('aria-busy'));
    }
  };

  audioButtons.forEach((button) => button.addEventListener('click', toggleAudio));

  /* ============================================================
     MIDNIGHT COUNTDOWN
     ============================================================ */
  const countdown = $('[data-countdown]');
  if (countdown) {
    const hourEl = $('[data-cd="hours"]', countdown);
    const minuteEl = $('[data-cd="minutes"]', countdown);
    const secondEl = $('[data-cd="seconds"]', countdown);
    const dateEl = $('[data-cd="date"]', countdown);
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const pad = (value) => String(value).padStart(2, '0');

    const updateCountdown = () => {
      const now = new Date();
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
      const distance = Math.max(0, target.getTime() - now.getTime());
      const hours = Math.floor(distance / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      const seconds = Math.floor((distance % 60000) / 1000);
      if (hourEl) hourEl.textContent = pad(hours);
      if (minuteEl) minuteEl.textContent = pad(minutes);
      if (secondEl) secondEl.textContent = pad(seconds);
      if (dateEl) {
        dateEl.textContent = `${target.getFullYear()}.${pad(target.getMonth() + 1)}.${pad(target.getDate())} · ${weekdays[target.getDay()]} · 00:00`;
      }
    };

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  /* ============================================================
     INVITATION / KNOCK / PASS
     ============================================================ */
  const inviteCard = $('#inviteCard');
  const knockBtn = $('#knockBtn');
  const invitation = $('#invitation');
  const passOverlay = $('#passOverlay');
  const passCard = passOverlay ? $('.pass__card', passOverlay) : null;
  const batBurst = $('#batBurst');
  let passPreviousFocus = null;

  const guestTitles = [
    '月下的不速之客',
    '被命运漏写的人',
    '第七位茶客',
    '雾之湖的夜航者',
    '红茶与绯月的见证人',
    '迟到了四百九十五年的客人',
    '不会被端上餐桌的客人',
    '与蝙蝠同行的旅人',
    '午夜钟声的偷听者'
  ];

  const spawnBatBurst = () => {
    if (!batBurst) return;
    batBurst.innerHTML = '';
    batBurst.classList.add('is-active');
    const count = window.innerWidth < 600 ? 20 : 34;
    const maxRadius = Math.max(window.innerWidth, window.innerHeight);
    for (let i = 0; i < count; i += 1) {
      const svgNS = 'http://www.w3.org/2000/svg';
      const bat = document.createElementNS(svgNS, 'svg');
      bat.setAttribute('viewBox', '0 0 240 104');
      bat.setAttribute('aria-hidden', 'true');
      bat.classList.add('burst-bat');
      const use = document.createElementNS(svgNS, 'use');
      use.setAttribute('href', '#bat');
      bat.appendChild(use);
      const angle = Math.random() * Math.PI * 2;
      const radius = maxRadius * (0.32 + Math.random() * 0.55);
      const bx = Math.cos(angle) * radius;
      const by = Math.sin(angle) * radius * 0.7 - 70;
      bat.style.setProperty('--bx', `${bx.toFixed(0)}px`);
      bat.style.setProperty('--by', `${by.toFixed(0)}px`);
      bat.style.setProperty('--br', `${Math.round((Math.random() - 0.5) * 280)}deg`);
      bat.style.setProperty('--bs', (0.55 + Math.random() * 1.1).toFixed(2));
      bat.style.setProperty('--size', `${Math.round(20 + Math.random() * 54)}px`);
      bat.style.setProperty('--dur', `${(1.7 + Math.random() * 1.25).toFixed(2)}s`);
      bat.style.setProperty('--delay', `${(Math.random() * 0.22).toFixed(2)}s`);
      batBurst.appendChild(bat);
    }
    window.setTimeout(() => {
      batBurst.classList.remove('is-active');
      batBurst.innerHTML = '';
    }, 3400);
  };

  const openPass = () => {
    if (!passOverlay) return;
    passPreviousFocus = document.activeElement;
    const number = String(400 + Math.floor(Math.random() * 100)).padStart(4, '0');
    $('[data-pass-no]', passOverlay).textContent = number;
    $('[data-pass-role]', passOverlay).textContent = guestTitles[Math.floor(Math.random() * guestTitles.length)];
    const now = new Date();
    const dateString = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    $('[data-pass-date]', passOverlay).textContent = dateString;
    passOverlay.classList.add('is-open');
    passOverlay.setAttribute('aria-hidden', 'false');
    if (supportsInert) passOverlay.inert = false;
    syncScrollLock();
    window.setTimeout(() => $('.pass__close', passOverlay)?.focus({ preventScroll: true }), 100);
  };

  const closePass = () => {
    if (!passOverlay) return;
    passOverlay.classList.remove('is-open');
    passOverlay.setAttribute('aria-hidden', 'true');
    if (supportsInert) passOverlay.inert = true;
    syncScrollLock();
    if (passPreviousFocus instanceof HTMLElement) {
      passPreviousFocus.focus({ preventScroll: true });
    }
    passPreviousFocus = null;
  };

  if (passOverlay) {
    if (supportsInert) passOverlay.inert = true;
    $$('[data-pass-close]', passOverlay).forEach((el) => el.addEventListener('click', closePass));
  }

  if (knockBtn && invitation) {
    knockBtn.addEventListener('click', () => {
      spawnBatBurst();
      invitation.classList.add('is-knocking');
      window.setTimeout(() => invitation.classList.remove('is-knocking'), 760);
      if (waltz.ctx) waltz.knock();
      window.setTimeout(openPass, 480);
    });
  }

  if (inviteCard && finePointer && !reducedMotion.matches) {
    inviteCard.addEventListener(
      'pointermove',
      (event) => {
        const rect = inviteCard.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
        inviteCard.style.transform = `perspective(1000px) rotateX(${((0.5 - y) * 4.6).toFixed(2)}deg) rotateY(${((x - 0.5) * 5.5).toFixed(2)}deg) translateY(-2px)`;
        inviteCard.style.setProperty('--glow-x', `${(x * 100).toFixed(0)}%`);
        inviteCard.style.setProperty('--glow-y', `${(y * 100).toFixed(0)}%`);
      },
      { passive: true }
    );
    inviteCard.addEventListener('pointerleave', () => {
      inviteCard.style.transform = '';
    });
  }

  /* ============================================================
     KEYBOARD BEHAVIOUR / FOCUS TRAPS
     ============================================================ */
  const focusableSelector =
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])';

  const trapFocus = (event, container) => {
    if (event.key !== 'Tab' || !container) return;
    const focusable = $$(focusableSelector, container).filter(
      (element) => element.offsetParent !== null || element.getClientRects().length > 0
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  document.addEventListener('keydown', (event) => {
    const passOpen = passOverlay?.classList.contains('is-open');
    const modalOpen = residentModal?.classList.contains('is-open');
    const navOpen = mobileNav?.classList.contains('is-open');

    if (event.key === 'Escape') {
      if (passOpen) {
        closePass();
        return;
      }
      if (modalOpen) {
        closeResident();
        return;
      }
      if (navOpen) {
        setMobileNav(false);
        return;
      }
    }

    if (event.key === 'Tab') {
      if (passOpen) trapFocus(event, passCard);
      else if (modalOpen) trapFocus(event, residentPanel);
      else if (navOpen) trapFocus(event, $('.mobile-nav__inner', mobileNav));
    }
  });

  /* ============================================================
     CLEAN-UP / RESIZE
     ============================================================ */
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && mobileNav?.classList.contains('is-open')) {
      setMobileNav(false);
    }
  });

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        revealElements.forEach((el) => el.classList.add('in-view'));
      }
    });
  }
})();
