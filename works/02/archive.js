const archive = {
  places: [
    {id:'gate', title:'雾湖之门', english:'The Crimson Gate', tag:'庭园', text:'沿着雾之湖走到石径尽头，两扇铁门正停在半开的地方。门柱上的石兽俯视来客，翅尖还沾着湖上的水汽。越过门槛时回头，来时的路已经没入白雾。'},
    {id:'library', title:'地下大图书馆', english:'The Great Library', tag:'地下书库', text:'楼梯拐过最后一个弯，旧纸与蜡油的气息迎面而来。书架一直排到烛光照不见的地方。帕秋莉给摊开的书压上一枚月牙书签，抬手指了指对面的空椅。'},
    {id:'clock', title:'红月钟楼', english:'The Scarlet Clocktower', tag:'钟楼', text:'螺旋梯的尽头，是一面被月光染红的钟盘。铜齿轮咬合，一声轻响从脚下传到掌心。隔着数字之间的缝隙望出去，整座雾之湖正躺在夜色里。'}
  ],
  residents: [
    {id:'remilia', title:'蕾米莉亚', english:'Remilia Scarlet', tag:'红魔馆之主', text:'蕾米莉亚·斯卡蕾特在窗边摆了两只茶杯。她收拢蝠翼，看了一眼湖上的红月，仿佛来客抵达的时刻也在她的预料之中。今夜的第一杯红茶，属于她邀请的客人。'},
    {id:'sakuya', title:'十六夜咲夜', english:'Sakuya Izayoi', tag:'女仆长', text:'怀表的银盖咔哒一声合上。方才还在走廊尽头的女仆长，已把热茶放在你手边。她扶正杯柄，向下一扇门略一欠身，馆内的钟摆这才继续摇动。'},
    {id:'patchouli', title:'帕秋莉', english:'Patchouli Knowledge', tag:'魔法使', text:'帕秋莉·诺蕾姬把烛台移近一些，紫色的长发从书脊上滑过。她的指尖停在一段关于月光的笔记上。远处又响起了钟声，她只翻过一页。'}
  ]
};

const find = selector => document.querySelector(selector);
const cards = find('#cards');
const viewer = find('#viewer');
const content = find('#dialog-content');
const entries = [...archive.places, ...archive.residents];
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
let bookmarks = new Set();
let journal = '';
try {
  const ids = JSON.parse(localStorage.getItem('scarlet.bookmarks') || '[]');
  if (Array.isArray(ids)) bookmarks = new Set(ids.filter(id => entries.some(entry => entry.id === id)));
  journal = localStorage.getItem('scarlet.journal') || '';
} catch {}

function storeValue(key,value) {
  try { localStorage.setItem('scarlet.'+key,value); return true; }
  catch { return false; }
}

function renderCards(group) {
  cards.innerHTML = archive[group].map(entry => `<button class="card" data-entry="${entry.id}">
    <img src="assets/${entry.id}.webp" alt=""><span class="card-tag">${entry.tag}</span>
    <span class="card-copy"><strong>${entry.title}</strong><em lang="en">${entry.english}</em></span>
    </button>`).join('');
  document.querySelectorAll('[data-group]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.group === group)));
}

function displayDialog(html) {
  content.innerHTML = html;
  if (!viewer.open) viewer.showModal();
  document.body.style.overflow = 'hidden';
  viewer.scrollTop = 0;
  viewer.querySelector('.close').focus({preventScroll:true});
}

function openEntry(id, touring = false) {
  const entry = entries.find(item => item.id === id);
  const index = archive.places.indexOf(entry);
  const saved = bookmarks.has(id);
  displayDialog(`<img class="detail-image" src="assets/${id}.webp" alt="">
    <div class="detail-body"><div class="eyebrow"><span class="rule"></span>${touring ? '夜访路线 · '+(index+1)+' / 3' : entry.tag}</div>
    <h2 id="dialog-title">${entry.title}</h2><p class="detail-en" lang="en">${entry.english}</p>
    <p class="reading">${entry.text}</p><div class="detail-actions">
    <button id="bookmark" aria-pressed="${saved}">${icon('mark')}<span>${saved ? '已收入手记' : '收入手记'}</span></button>
    <button id="continue">${touring ? (index < 2 ? '下一站 · '+archive.places[index+1].title : '结束夜访') : '返回浏览'}</button>
    </div></div>`);
  find('#bookmark').onclick = event => {
    if (bookmarks.has(id)) bookmarks.delete(id); else bookmarks.add(id);
    const persisted = storeValue('bookmarks',JSON.stringify([...bookmarks]));
    event.currentTarget.setAttribute('aria-pressed',String(bookmarks.has(id)));
    event.currentTarget.querySelector('span').textContent = bookmarks.has(id) ? (persisted ? '已收入手记' : '本次夜访已收录') : '收入手记';
  };
  find('#continue').onclick = () => {
    if (touring && index < 2) openEntry(archive.places[index+1].id,true);
    else if (touring) openJournal();
    else viewer.close();
  };
}

function openJournal() {
  const saved = entries.filter(entry => bookmarks.has(entry.id));
  displayDialog(`<div class="detail-body note-body"><div class="eyebrow"><span class="rule"></span>VISITOR'S JOURNAL</div>
    <h2 id="dialog-title">夜访手记</h2><h3>收藏的档案</h3><div class="saved-list">
    ${saved.length ? saved.map(entry => '<button class="saved-link" data-entry="'+entry.id+'">'+entry.title+'</button>').join('') : '<p class="empty">翻开任意档案，点「收入手记」即可收藏。</p>'}</div>
    <h3><label for="note">我的见闻</label></h3><textarea id="note" placeholder="记下今夜印象最深的一幕……"></textarea><p class="note-status" role="status">手记保存在当前浏览器。</p></div>`);
  const note = find('#note');
  note.value = journal;
  note.oninput = () => {
    journal = note.value;
    find('.note-status').textContent = storeValue('journal',journal) ? '已保存到当前浏览器。' : '已暂存至本次夜访，关闭页面后清除。';
  };
}

document.addEventListener('click', event => {
  const card = event.target.closest('[data-entry]');
  if (card) openEntry(card.dataset.entry);
  const filter = event.target.closest('[data-group]');
  if (filter) renderCards(filter.dataset.group);
});
find('#tour').onclick = () => openEntry('gate',true);
find('#notes-link').onclick = openJournal;
find('.close').onclick = () => viewer.close();
viewer.addEventListener('click',event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('close',() => { document.body.style.overflow = ''; });

const navLinks = document.querySelectorAll('nav a');
function updateNav() {
  const atArchive = window.scrollY > 40 && find('#collection').getBoundingClientRect().top < window.innerHeight * .65;
  navLinks.forEach((link,index) => {
    const current = index === Number(atArchive);
    link.classList.toggle('current',current);
    if (current) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',updateNav,{passive:true});
updateNav();
renderCards('places');

// A quiet original bell motif over a low, steady organ chord.
let context;
let motif;
const sound = find('#sound');
function ringBell(ctx,frequency,time) {
  const voice = ctx.createOscillator();
  const envelope = ctx.createGain();
  voice.frequency.value = frequency;
  envelope.gain.setValueAtTime(.0001,time);
  envelope.gain.exponentialRampToValueAtTime(.045,time+.02);
  envelope.gain.exponentialRampToValueAtTime(.0001,time+3.5);
  voice.connect(envelope).connect(ctx.destination);
  voice.start(time);
  voice.stop(time+3.6);
}
sound.onclick = async () => {
  sound.disabled = true;
  try {
    if (context) {
      clearInterval(motif);
      await context.close();
      context = null;
    } else {
      context = new AudioContext();
      await context.resume();
      const ctx = context;
      for (const pitch of [73.42,110,174.61]) {
        const drone = ctx.createOscillator();
        const volume = ctx.createGain();
        volume.gain.setValueAtTime(0,ctx.currentTime);
        volume.gain.linearRampToValueAtTime(.014,ctx.currentTime+1.5);
        drone.frequency.value = pitch;
        drone.connect(volume).connect(ctx.destination);
        drone.start();
      }
      let tick = 0;
      const pitches = [440,349.23,293.66,329.63,261.63,293.66];
      const chime = () => ringBell(ctx,pitches[tick++ % pitches.length],ctx.currentTime+.02);
      chime();
      motif = setInterval(chime,3000);
    }
    sound.setAttribute('aria-pressed',String(Boolean(context)));
    sound.setAttribute('aria-label',context ? '关闭环境音' : '开启环境音');
    sound.querySelector('small').textContent = context ? 'ON' : 'OFF';
  } catch {
    clearInterval(motif);
    if (context && context.state !== 'closed') await context.close().catch(() => {});
    context = null;
    sound.querySelector('small').textContent = '不可用';
  } finally { sound.disabled = false; }
};
