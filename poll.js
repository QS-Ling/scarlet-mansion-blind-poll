const roundPicker = document.querySelector("#round-picker");
const roundCaption = document.querySelector("#round-caption");
const roundSelect = document.querySelector("#round");
const form = document.querySelector("#poll");
const workList = document.querySelector("#works");
const workTemplate = document.querySelector("#work");
const submit = document.querySelector("#submit");
const status = document.querySelector("#status");
const retry = document.querySelector("#retry");

const memory = new Map();
const prefix = "scarlet-mansion:";
let api;
let rounds;
let browserId;
let bootstrapFailed = false;
let offline = false;

function load(key) {
  try {
    return localStorage.getItem(prefix + key) ?? memory.get(key);
  } catch {
    return memory.get(key);
  }
}

function save(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(prefix + key, value);
  } catch {
    // The current page can still submit when persistent storage is unavailable.
  }
}

async function request(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function shuffled(values) {
  const ordered = [...values];
  for (let index = ordered.length - 1; index > 0; index -= 1) {
    const next = Math.floor(Math.random() * (index + 1));
    [ordered[index], ordered[next]] = [ordered[next], ordered[index]];
  }
  return ordered;
}

function orderedWorks(round) {
  const key = `order:${round.id}`;
  const previous = load(key)?.split(",");
  if (previous?.length === round.works.length &&
      new Set(previous).size === round.works.length &&
      previous.every(id => round.works.includes(id))) {
    return previous;
  }
  const order = shuffled(round.works);
  save(key, order.join(","));
  return order;
}

function updateSubmit() {
  const choice = workList.querySelector("input:checked");
  submit.disabled = !choice || choice.disabled;
}

function lockChoices(locked) {
  for (const choice of workList.querySelectorAll("input")) choice.disabled = locked;
  updateSubmit();
}

function renderRound() {
  const round = rounds.find(entry => entry.id === roundSelect.value);
  if (!round) return;
  const selected = load(round.id);
  roundCaption.textContent = round.title;
  form.classList.remove("is-revealed");
  form.classList.toggle("view-only", !round.open && !selected);
  workList.replaceChildren();
  for (const [index, workId] of orderedWorks(round).entries()) {
    const label = `作品 ${index < 26 ? String.fromCharCode(65 + index) : index + 1}`;
    const card = workTemplate.content.cloneNode(true);
    card.querySelector("article").dataset.work = workId;
    card.querySelector("h3").textContent = label;
    const link = card.querySelector("a");
    link.href = `works/${encodeURIComponent(workId)}/`;
    link.setAttribute("aria-label", `打开${label}试玩（新标签页）`);
    const choice = card.querySelector("input");
    choice.value = workId;
    choice.checked = selected === workId;
    choice.setAttribute("aria-label", `选中${label}`);
    workList.append(card);
  }
  form.hidden = false;
  submit.hidden = !round.open;
  lockChoices(!round.open || Boolean(selected));
  status.textContent = offline ? "暂时无法投票，仍可试玩。" :
    round.open ? "每轮一票，提交后揭晓模型与档位。" : "本轮暂未开放投票，仍可试玩。";
  retry.hidden = !offline;
  if (selected && !offline) void sendVote(round, selected, true);
}

async function sendVote(round, workId, restoring) {
  lockChoices(true);
  roundSelect.disabled = true;
  retry.hidden = true;
  status.textContent = restoring ? "正在读取本轮投票结果…" : "正在提交选票…";
  try {
    const receipt = await request(`${api}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roundId: round.id, workId, browserId }),
    });
    save(round.id, receipt.workId);
    for (const card of workList.children) {
      const work = receipt.works.find(entry => entry.id === card.dataset.work);
      const choice = card.querySelector("input");
      choice.checked = receipt.workId === choice.value;
      if (choice.checked) card.querySelector(".choice span").textContent = "你投给了这份";
      const reveal = card.querySelector(".reveal");
      reveal.textContent = `${work.model} · ${work.tier}`;
      reveal.hidden = false;
    }
    form.classList.add("is-revealed");
    submit.hidden = true;
    status.textContent = "本轮选票已记录，模型与档位已揭晓。";
  } catch (error) {
    const closed = error.message === "409";
    status.textContent = closed ? "本轮暂未开放投票。" :
      restoring ? "读取本轮投票结果失败，请重试。" : "暂未收到投票确认，请重试。";
    if (!restoring && !closed) lockChoices(false);
    if (restoring && !closed) retry.hidden = false;
  } finally {
    roundSelect.disabled = false;
  }
}

async function initialize() {
  retry.hidden = true;
  try {
    const config = await request("config.json");
    api = config.api;
    offline = true;
    rounds = config.rounds;
    if (api) {
      try {
        ({ rounds } = await request(`${api}/rounds`));
        offline = false;
      } catch {
        // Keep the demos available while the ballot endpoint is unreachable.
      }
    }
    if (!rounds.length) {
      status.textContent = "暂无投票轮次。";
      return;
    }
    browserId = load("browser") ?? crypto.randomUUID();
    save("browser", browserId);
    roundSelect.replaceChildren(...rounds.map(round => new Option(round.title, round.id)));
    roundSelect.value = rounds.findLast(round => round.open)?.id ?? rounds.at(-1).id;
    roundPicker.hidden = rounds.length === 1;
    roundCaption.hidden = rounds.length !== 1;
    bootstrapFailed = false;
    renderRound();
  } catch {
    bootstrapFailed = true;
    status.textContent = "暂时无法加载参赛作品，请重试。";
    retry.hidden = false;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const workId = new FormData(form).get("choice");
  if (workId) void sendVote(rounds.find(round => round.id === roundSelect.value), workId, false);
});
form.addEventListener("change", updateSubmit);
roundSelect.addEventListener("change", renderRound);
retry.addEventListener("click", () => {
  if (bootstrapFailed || offline) void initialize();
  else renderRound();
});
void initialize();
