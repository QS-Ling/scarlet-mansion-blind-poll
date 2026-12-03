/* ==========================================================================
   紅魔館 · 主交互编排器 (main.js)
   负责：导航滚动感应、血月视差、六大秘境切换与热点、人物魔导录、符卡演武联动、
         咲夜「世界」时间停止全局控制、红雾编年史渲染
   ========================================================================== */
(function () {
  const ROOMS = window.SDM.ROOMS || [];
  const RESIDENTS = window.SDM.RESIDENTS || [];
  const CHRONICLE = window.SDM.CHRONICLE || [];

  let activeRoomIndex = 0;
  let activeResidentIndex = 0;
  let isTimeStopped = false;
  let timeStopAutoTimer = null;

  /* ========================================================================
     1. 导航栏吸顶效果 & 血月视差
     ======================================================================== */
  const header = document.getElementById('site-header');
  const heroParallax = document.getElementById('hero-parallax');

  window.addEventListener('scroll', function () {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 45);
    }
  }, { passive: true });

  window.addEventListener('mousemove', function (e) {
    if (!heroParallax || isTimeStopped || window.scrollY > window.innerHeight) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * -18;
    const ny = (e.clientY / window.innerHeight - 0.5) * -14;
    heroParallax.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0) scale(1.03)`;
  }, { passive: true });

  /* ========================================================================
     2. 咲夜「幻世·世界」时间停止全局控制器
     ======================================================================== */
  const btnTimestopNav = document.getElementById('btn-timestop-nav');
  const floatingWatch = document.getElementById('floating-watch');
  const btnArenaTimestop = document.getElementById('btn-arena-timestop');

  function setTimeStop(stop) {
    if (isTimeStopped === stop) return;
    isTimeStopped = stop;
    document.body.classList.toggle('time-stopped', stop);

    if (window.SDM.Atmosphere) window.SDM.Atmosphere.setTimeStop(stop);
    if (window.SDM.Danmaku) window.SDM.Danmaku.setGlobalTimeStop(stop);
    if (window.SDM.Audio) window.SDM.Audio.playTimeStop(stop);

    if (timeStopAutoTimer) {
      clearTimeout(timeStopAutoTimer);
      timeStopAutoTimer = null;
    }

    if (stop) {
      // 6.5 秒后自动恢复时间，避免用户遗忘解冻
      timeStopAutoTimer = setTimeout(function () {
        setTimeStop(false);
      }, 6500);
    }
  }

  function toggleTimeStop() {
    setTimeStop(!isTimeStopped);
  }

  if (btnTimestopNav) btnTimestopNav.addEventListener('click', toggleTimeStop);
  if (floatingWatch) floatingWatch.addEventListener('click', toggleTimeStop);
  if (btnArenaTimestop) btnArenaTimestop.addEventListener('click', toggleTimeStop);

  window.addEventListener('keydown', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      toggleTimeStop();
    } else if (e.code === 'Space' && isTimeStopped) {
      e.preventDefault();
      setTimeStop(false);
    }
  });

  /* ========================================================================
     3. 哥特音乐盒音效开关
     ======================================================================== */
  const btnAudio = document.getElementById('btn-audio');
  if (btnAudio && window.SDM.Audio) {
    btnAudio.addEventListener('click', function () {
      const on = window.SDM.Audio.toggle();
      btnAudio.classList.toggle('active', on);
      const label = btnAudio.querySelector('.pill-label');
      if (label) label.textContent = on ? '乐章: 演奏中' : '乐章: 静音';
    });
  }

  /* ========================================================================
     4. 红魔馆六大秘境导览渲染与切换
     ======================================================================== */
  const roomSelector = document.getElementById('room-selector');
  const roomImage = document.getElementById('room-image');
  const roomTint = document.getElementById('room-tint');
  const roomFxLayer = document.getElementById('room-fx-layer');
  const roomHotspots = document.getElementById('room-hotspots');
  const roomFloor = document.getElementById('room-floor');
  const roomDanger = document.getElementById('room-danger');
  const roomEn = document.getElementById('room-en');
  const roomCn = document.getElementById('room-cn');
  const roomGuardian = document.getElementById('room-guardian');
  const roomDesc = document.getElementById('room-desc');
  const roomReadout = document.getElementById('room-hotspot-readout');
  const roomMetrics = document.getElementById('room-metrics');

  function renderRoomTabs() {
    if (!roomSelector) return;
    roomSelector.innerHTML = ROOMS.map(function (r, idx) {
      return `
        <button type="button" class="room-tab ${idx === activeRoomIndex ? 'active' : ''}" data-index="${idx}" role="tab" aria-selected="${idx === activeRoomIndex}">
          <div class="room-tab-meta">
            <span class="room-tab-floor">${r.shortFloor}</span>
            <span class="room-tab-name">${r.name}</span>
            <span class="room-tab-sub">${r.sub}</span>
          </div>
          <span class="room-tab-glyph">${r.glyph}</span>
        </button>
      `;
    }).join('');

    roomSelector.querySelectorAll('.room-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectRoom(Number(btn.dataset.index));
      });
    });
  }

  function selectRoom(index) {
    const room = ROOMS[index];
    if (!room) return;
    activeRoomIndex = index;

    if (roomSelector) {
      roomSelector.querySelectorAll('.room-tab').forEach(function (btn, idx) {
        const active = idx === index;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }

    if (roomImage) {
      roomImage.classList.add('switching');
      setTimeout(function () {
        roomImage.src = room.image;
        roomImage.alt = room.name;
        roomImage.style.objectPosition = room.imagePosition || '50% 50%';
        roomImage.style.filter = room.imageFilter || 'none';
        roomImage.style.transform = `scale(${room.imageScale || 1})`;
        roomImage.classList.remove('switching');
      }, 170);
    }

    if (roomTint) roomTint.style.background = room.tint;
    if (roomFxLayer) roomFxLayer.innerHTML = room.fxSvg || '';
    if (roomFloor) roomFloor.textContent = room.floor;
    if (roomDanger) roomDanger.textContent = room.danger;
    if (roomEn) roomEn.textContent = room.enName;
    if (roomCn) roomCn.textContent = room.name;
    if (roomGuardian) roomGuardian.textContent = room.guardian;
    if (roomDesc) roomDesc.textContent = room.description;

    if (roomReadout) {
      roomReadout.innerHTML = `<span class="readout-icon">◈</span><span class="readout-text">点击场景中的金色光点，窥探【${room.name}】的隐秘细节。</span>`;
    }

    if (roomHotspots) {
      roomHotspots.innerHTML = room.hotspots.map(function (hs, i) {
        return `<button type="button" class="hotspot-pin" style="left:${hs.x}%;top:${hs.y}%;" data-hs="${i}" title="查看细节">${hs.icon}</button>`;
      }).join('');

      roomHotspots.querySelectorAll('.hotspot-pin').forEach(function (pin) {
        pin.addEventListener('click', function () {
          const hs = room.hotspots[Number(pin.dataset.hs)];
          roomHotspots.querySelectorAll('.hotspot-pin').forEach(function (p) {
            p.classList.toggle('active', p === pin);
          });
          if (roomReadout && hs) {
            roomReadout.innerHTML = `<span class="readout-icon">${hs.icon}</span><span class="readout-text">${hs.text}</span>`;
          }
          if (window.SDM.Audio) window.SDM.Audio.playChime(783.99);
        });
      });
    }

    if (roomMetrics) {
      roomMetrics.innerHTML = room.metrics.map(function (m) {
        return `
          <div class="metric-card">
            <div class="metric-top">
              <span>${m.label}</span>
              <span class="gold-text">${m.value}%</span>
            </div>
            <div class="metric-bar-track">
              <div class="metric-bar-fill" style="width: ${m.value}%"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    if (window.SDM.Audio) window.SDM.Audio.playChime(440 + index * 45);
  }

  /* ========================================================================
     5. 红魔馆人物魔导录 (TAROT GRIMOIRE)
     ======================================================================== */
  const residentsGrid = document.getElementById('residents-grid');
  const detailPanel = document.getElementById('resident-detail-panel');
  const detailMedallion = document.getElementById('detail-medallion');
  const detailCrystalBar = document.getElementById('detail-crystal-bar');
  const detailEpithet = document.getElementById('detail-epithet');
  const detailName = document.getElementById('detail-name');
  const detailEn = document.getElementById('detail-en');
  const detailSpecies = document.getElementById('detail-species');
  const detailQuote = document.getElementById('detail-quote');
  const detailAbility = document.getElementById('detail-ability');
  const detailSpell = document.getElementById('detail-spell');
  const detailLore = document.getElementById('detail-lore');
  const detailStats = document.getElementById('detail-stats');
  const btnLaunchSpell = document.getElementById('btn-launch-spell');
  const btnCharFx = document.getElementById('btn-trigger-character-fx');
  const btnFxLabel = document.getElementById('btn-fx-label');

  function renderResidentCards() {
    if (!residentsGrid) return;
    residentsGrid.innerHTML = RESIDENTS.map(function (c, idx) {
      return `
        <button type="button" class="tarot-card ${idx === activeResidentIndex ? 'active' : ''}" data-index="${idx}" style="--card-accent:${c.accent}44; --card-glow:${c.glow};">
          <span class="tarot-roman">${c.roman}</span>
          <div class="tarot-svg-wrap">${c.svg}</div>
          <span class="tarot-name">${c.shortName}</span>
          <span class="tarot-role">${c.epithet}</span>
        </button>
      `;
    }).join('');

    residentsGrid.querySelectorAll('.tarot-card').forEach(function (card) {
      card.addEventListener('click', function () {
        selectResident(Number(card.dataset.index));
      });
    });
  }

  function selectResident(index) {
    const c = RESIDENTS[index];
    if (!c) return;
    activeResidentIndex = index;

    if (residentsGrid) {
      residentsGrid.querySelectorAll('.tarot-card').forEach(function (card, idx) {
        card.classList.toggle('active', idx === index);
      });
    }

    if (detailPanel) {
      detailPanel.style.setProperty('--active-char-glow', c.glow);
    }
    if (detailMedallion) detailMedallion.innerHTML = c.svg;
    if (detailCrystalBar) {
      detailCrystalBar.innerHTML = c.crystals.map(function (color, i) {
        return `<span class="crystal-gem" style="background:${color}; box-shadow: 0 0 12px ${color}; animation-delay:${i * 0.22}s;"></span>`;
      }).join('');
    }
    if (detailEpithet) detailEpithet.textContent = c.epithet;
    if (detailName) detailName.textContent = c.name;
    if (detailEn) detailEn.textContent = c.enName;
    if (detailSpecies) detailSpecies.textContent = c.species;
    if (detailQuote) detailQuote.textContent = c.quote;
    if (detailAbility) detailAbility.textContent = c.ability;
    if (detailSpell) detailSpell.textContent = c.spell;
    if (detailLore) detailLore.textContent = c.lore;
    if (btnFxLabel) btnFxLabel.textContent = c.fxLabel;

    if (detailStats) {
      detailStats.innerHTML = c.stats.map(function (st) {
        return `
          <div class="stat-item">
            <div class="stat-label-row">
              <span>${st.label}</span>
              <span style="color:${st.color}; font-weight:700;">${st.value}</span>
            </div>
            <div class="stat-bar">
              <div class="stat-fill" style="width:${st.value}%; background:${st.color}; box-shadow: 0 0 8px ${st.color};"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    if (window.SDM.Audio) window.SDM.Audio.playChime(520 + index * 50);
  }

  if (btnLaunchSpell) {
    btnLaunchSpell.addEventListener('click', function () {
      const c = RESIDENTS[activeResidentIndex];
      if (!c) return;
      if (window.SDM.Danmaku) {
        window.SDM.Danmaku.selectSpell(c.spellIndex);
      }
      const target = document.getElementById('danmaku');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (btnCharFx) {
    btnCharFx.addEventListener('click', function (e) {
      const c = RESIDENTS[activeResidentIndex];
      if (!c) return;
      if (c.id === 'sakuya') {
        toggleTimeStop();
        return;
      }
      if (window.SDM.Atmosphere) {
        window.SDM.Atmosphere.burst(e.clientX, e.clientY, c.crystals);
      }
      if (window.SDM.Audio) window.SDM.Audio.playChime(880);
    });
  }

  /* ========================================================================
     6. 符卡演武场按钮绑定
     ======================================================================== */
  const spellRow = document.getElementById('spell-selector-row');
  const btnModeGraze = document.getElementById('mode-graze');
  const btnModeShowcase = document.getElementById('mode-showcase');
  const btnArenaClear = document.getElementById('btn-arena-clear');

  if (spellRow && window.SDM.Danmaku) {
    const spells = window.SDM.Danmaku.SPELLS;
    spellRow.innerHTML = spells.map(function (sp, idx) {
      return `
        <button type="button" class="spell-btn ${idx === 0 ? 'active' : ''}" data-spell="${idx}">
          <span class="spell-btn-caster">${sp.shortCaster}</span>
          <span class="spell-btn-name">${sp.shortName}</span>
        </button>
      `;
    }).join('');

    spellRow.querySelectorAll('.spell-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.SDM.Danmaku.selectSpell(Number(btn.dataset.spell));
      });
    });
  }

  if (btnModeGraze && btnModeShowcase && window.SDM.Danmaku) {
    btnModeGraze.addEventListener('click', function () {
      btnModeGraze.classList.add('active');
      btnModeShowcase.classList.remove('active');
      window.SDM.Danmaku.setMode('graze');
    });
    btnModeShowcase.addEventListener('click', function () {
      btnModeShowcase.classList.add('active');
      btnModeGraze.classList.remove('active');
      window.SDM.Danmaku.setMode('showcase');
    });
  }

  if (btnArenaClear && window.SDM.Danmaku) {
    btnArenaClear.addEventListener('click', function () {
      window.SDM.Danmaku.clear();
      if (window.SDM.Audio) window.SDM.Audio.playChime(987.77);
    });
  }

  /* ========================================================================
     7. 红雾异变编年史渲染
     ======================================================================== */
  const timeline = document.getElementById('chronicle-timeline');
  if (timeline) {
    timeline.innerHTML = CHRONICLE.map(function (item) {
      return `
        <article class="chronicle-item">
          <div class="chronicle-stage">${item.stage}</div>
          <div class="chronicle-seal" aria-hidden="true"></div>
          <div class="chronicle-card">
            <div class="chronicle-card-head">
              <h3 class="chronicle-title">${item.title}</h3>
              <span class="chronicle-bgm">${item.bgm}</span>
            </div>
            <p class="chronicle-desc">${item.desc}</p>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ========================================================================
     8. 滚动渐入动画 (IntersectionObserver)
     ======================================================================== */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { obs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ========================================================================
     初始化默认展示状态
     ======================================================================== */
  renderRoomTabs();
  selectRoom(0);
  renderResidentCards();
  selectResident(0);
})();
