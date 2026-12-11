const themeButtons = document.querySelectorAll("[data-theme-choice]");
const themeColor = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  document.body.dataset.theme = theme;
  themeColor?.setAttribute("content", theme === "night" ? "#09090c" : "#e9ff3e");
  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  });
  try {
    localStorage.setItem("party-theme", theme);
  } catch {
    // The design still works when storage is unavailable.
  }
}

let savedTheme = "type";
try {
  savedTheme = localStorage.getItem("party-theme") || "type";
} catch {
  savedTheme = "type";
}
setTheme(savedTheme === "night" ? "night" : "type");
themeButtons.forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.themeChoice));
});

const gate = document.querySelector("#invitation-gate");
const identityForm = document.querySelector("#identity-form");
const nameInput = document.querySelector("#guest-name");
const formError = document.querySelector("#form-error");
const cellProgress = document.querySelector(".cell-progress");
const cellField = document.querySelector("#cell-progress-field");
const cellWash = document.querySelector(".cell-progress__wash");
const progressValue = document.querySelector("#progress-value");
const inviteMessage = document.querySelector('[data-scan-message="invite"]');
const identityMessage = document.querySelector('[data-scan-message="identity"]');
const mismatchDepartment = document.querySelector("#mismatch-department");
const mismatchName = document.querySelector("#mismatch-name");
const glitchDepartment = document.querySelector("#glitch-department");
const glitchStatus = document.querySelector("#glitch-status");
const successName = document.querySelector("#success-name");
const enterPartyButton = document.querySelector("#enter-party");
const reopenInviteButton = document.querySelector("#reopen-invite");
const openTalkButton = document.querySelector("#open-talk");
const talkModal = document.querySelector("#talk-modal");
const talkTrigger = document.querySelector("#talk-trigger");
const numberDraw = document.querySelector("#number-draw");
const talkNumber = document.querySelector("#talk-number");
const talkPaper = document.querySelector("#talk-paper");
const talkPaperNumber = document.querySelector("#talk-paper-number");
const talkTopic = document.querySelector("#talk-topic");
const talkAgainButton = document.querySelector("#talk-again");
const closeTalkButtons = document.querySelectorAll("[data-close-talk]");
const correctionButtons = document.querySelectorAll("[data-correction-choice]");
const stages = document.querySelectorAll("[data-gate-stage]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const invitation = { department: "컴퓨터학부", name: "" };
const progressCells = [];

function buildCellField() {
  if (!cellField) return;
  const palette = ["#f5ef25", "#ef68a7", "#4f8df7", "#20e766"];
  const rings = [
    { radius: 0, count: 1, size: 47 },
    { radius: 15, count: 7, size: 41 },
    { radius: 29, count: 12, size: 36 },
    { radius: 41, count: 17, size: 31 },
  ];

  rings.forEach((ring, ringIndex) => {
    for (let index = 0; index < ring.count; index += 1) {
      const angle = ring.count === 1 ? 0 : (Math.PI * 2 * index) / ring.count + ringIndex * 0.22;
      const wobble = ring.count === 1 ? 0 : ((index * 17 + ringIndex * 11) % 7) - 3;
      const radius = ring.radius + wobble * 0.7;
      const x = 50 + Math.cos(angle) * radius;
      const y = 50 + Math.sin(angle) * radius;
      const size = ring.size + ((index * 13 + ringIndex * 5) % 11) - 5;
      const cell = document.createElement("span");
      cell.className = "progress-cell";
      cell.style.setProperty("--x", `${x}%`);
      cell.style.setProperty("--y", `${y}%`);
      cell.style.setProperty("--size", `${size}px`);
      cell.style.setProperty("--rotate", `${(index * 29 + ringIndex * 13) % 90}deg`);
      cell.style.setProperty("--cell-color", palette[(index + ringIndex) % palette.length]);
      cell.dataset.threshold = String(Math.max(3, Math.min(98, Math.round(100 - y + wobble))));
      cellField.appendChild(cell);
      progressCells.push(cell);
    }
  });
}

buildCellField();

function showStage(stageName) {
  stages.forEach((stage) => {
    stage.hidden = stage.dataset.gateStage !== stageName;
  });
}

function updateCellProgress(percent) {
  progressValue.textContent = `${percent}%`;
  cellProgress.setAttribute("aria-valuenow", String(percent));
  cellWash.style.setProperty("--fill", `${percent}%`);
  progressCells.forEach((cell) => {
    cell.classList.toggle("is-filled", Number(cell.dataset.threshold) <= percent);
  });
}

function startScan() {
  showStage("scan");
  inviteMessage.classList.add("is-active");
  const duration = reducedMotion ? 650 : 3400;
  const start = performance.now();
  let identityActivated = false;

  function draw(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 2.4);
    const percent = Math.round(eased * 100);
    updateCellProgress(percent);

    if (progress > 0.44 && !identityActivated) {
      identityActivated = true;
      inviteMessage.classList.remove("is-active");
      inviteMessage.classList.add("is-done");
      identityMessage.classList.add("is-active");
    }

    if (progress < 1) {
      requestAnimationFrame(draw);
      return;
    }

    identityMessage.classList.remove("is-active");
    identityMessage.classList.add("is-done");
    window.setTimeout(() => showStage("mismatch"), reducedMotion ? 180 : 700);
  }

  requestAnimationFrame(draw);
}

identityForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const department = new FormData(identityForm).get("department");

  if (!name) {
    formError.textContent = "초대장에 적힌 이름을 입력해주세요.";
    nameInput.focus();
    return;
  }

  formError.textContent = "";
  invitation.name = name;
  invitation.department = String(department);
  mismatchDepartment.textContent = invitation.department;
  mismatchName.textContent = invitation.name;
  glitchDepartment.textContent = invitation.department;
  successName.textContent = invitation.name;
  startScan();
});

function runCorrection(choice) {
  showStage("glitch");
  const target = "융합특성화자유전공학부";
  const glyphs = "융합특성화자유전공학부컴퓨터AI#%!?01";
  const steps = reducedMotion ? 3 : 18;
  let step = 0;
  glitchDepartment.classList.add("is-glitching");
  glitchStatus.textContent = choice === "what"
    ? "설명은 나중에 할게요. 일단 바로잡는 중..."
    : "불일치 항목을 수정하고 있습니다...";

  const timer = window.setInterval(() => {
    step += 1;
    const reveal = Math.floor((step / steps) * target.length);
    glitchDepartment.textContent = [...target]
      .map((character, index) => {
        if (index < reveal) return character;
        return glyphs[Math.floor(Math.random() * glyphs.length)];
      })
      .join("");

    if (step < steps) return;
    window.clearInterval(timer);
    glitchDepartment.textContent = target;
    glitchDepartment.classList.remove("is-glitching");
    glitchStatus.textContent = "수정 완료. 초대장을 다시 등록합니다.";
    window.setTimeout(() => {
      showStage("success");
      autoEnterTimer = window.setTimeout(enterParty, reducedMotion ? 1200 : 3800);
    }, reducedMotion ? 250 : 900);
  }, reducedMotion ? 80 : 95);
}

correctionButtons.forEach((button) => {
  button.addEventListener("click", () => runCorrection(button.dataset.correctionChoice));
});

let partyEntered = false;
let autoEnterTimer = null;

function enterParty() {
  if (partyEntered) return;
  partyEntered = true;
  if (autoEnterTimer) {
    window.clearTimeout(autoEnterTimer);
    autoEnterTimer = null;
  }
  gate.classList.add("is-leaving");
  document.querySelectorAll(".site-content").forEach((element) => {
    element.style.visibility = "visible";
  });

  window.setTimeout(() => {
    document.body.classList.remove("gate-active");
    gate.hidden = true;
    gate.classList.remove("is-leaving");
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    document.querySelector(".brand")?.focus({ preventScroll: true });
  }, reducedMotion ? 120 : 780);
}

enterPartyButton?.addEventListener("click", enterParty);

function reopenInvitation() {
  if (autoEnterTimer) {
    window.clearTimeout(autoEnterTimer);
    autoEnterTimer = null;
  }

  partyEntered = false;
  invitation.department = "컴퓨터학부";
  invitation.name = "";
  identityForm.reset();
  formError.textContent = "";
  inviteMessage.classList.remove("is-active", "is-done");
  identityMessage.classList.remove("is-active", "is-done");
  updateCellProgress(0);
  showStage("form");
  gate.classList.remove("is-leaving");
  gate.hidden = false;
  document.body.classList.add("gate-active");
  document.querySelectorAll(".site-content").forEach((element) => {
    element.style.removeProperty("visibility");
  });
  window.scrollTo({ top: 0, behavior: "auto" });
  window.requestAnimationFrame(() => nameInput.focus({ preventScroll: true }));
}

reopenInviteButton?.addEventListener("click", reopenInvitation);

const talkTopics = [
  { topic: "올해 내가 가장 잘했다고 생각하는 선택은?", color: "#f5ef25", ink: "#070807" },
  { topic: "최근 예상하지 못하게 크게 웃었던 순간은?", color: "#ef68a7", ink: "#070807" },
  { topic: "지금 당장 함께 떠난다면 어디로 가고 싶어?", color: "#4f8df7", ink: "#070807" },
  { topic: "요즘 가장 자주 듣는 노래 한 곡을 추천한다면?", color: "#20e766", ink: "#070807" },
  { topic: "학창 시절을 떠올리면 가장 먼저 생각나는 장면은?", color: "#ff8c42", ink: "#070807" },
  { topic: "내년에 꼭 한 번 해보고 싶은 일은?", color: "#9a80ff", ink: "#070807" },
  { topic: "아무도 잘 모르는 나만의 소소한 특기는?", color: "#45dce7", ink: "#070807" },
  { topic: "최근 새롭게 좋아하게 된 것은 무엇이야?", color: "#f8f8f2", ink: "#070807" },
  { topic: "과거의 나에게 딱 한 문장을 보낼 수 있다면?", color: "#f5ef25", ink: "#070807" },
  { topic: "우리와 다시 만나서 가장 반가웠던 순간은?", color: "#ef68a7", ink: "#070807" },
  { topic: "요즘 나를 가장 설레게 하는 계획은?", color: "#4f8df7", ink: "#070807" },
  { topic: "오늘 꼭 사진으로 남기고 싶은 순간은?", color: "#20e766", ink: "#070807" },
];

let talkRollTimer = null;
let talkRevealTimer = null;
let lastTalkIndex = -1;

function clearTalkTimers() {
  if (talkRollTimer) window.clearInterval(talkRollTimer);
  if (talkRevealTimer) window.clearTimeout(talkRevealTimer);
  talkRollTimer = null;
  talkRevealTimer = null;
}

function resetTalkDraw() {
  clearTalkTimers();
  talkTrigger.hidden = false;
  numberDraw.hidden = true;
  numberDraw.classList.remove("is-complete");
  talkNumber.textContent = "?";
  talkPaper.classList.remove("is-unfolding");
  talkAgainButton.classList.remove("is-ready");
}

function openTalk() {
  resetTalkDraw();
  talkModal.hidden = false;
  document.body.classList.add("talk-open");
  window.requestAnimationFrame(() => talkTrigger.focus({ preventScroll: true }));
}

function closeTalk() {
  clearTalkTimers();
  talkModal.hidden = true;
  document.body.classList.remove("talk-open");
  openTalkButton?.focus({ preventScroll: true });
}

function pickTalkIndex() {
  let next = Math.floor(Math.random() * talkTopics.length);
  if (talkTopics.length > 1 && next === lastTalkIndex) {
    next = (next + 1 + Math.floor(Math.random() * (talkTopics.length - 1))) % talkTopics.length;
  }
  lastTalkIndex = next;
  return next;
}

function startTalkDraw() {
  clearTalkTimers();
  talkTrigger.hidden = true;
  numberDraw.hidden = false;
  numberDraw.classList.remove("is-complete");
  talkPaper.classList.remove("is-unfolding");
  talkAgainButton.classList.remove("is-ready");

  const finalIndex = pickTalkIndex();
  const finalNumber = finalIndex + 1;
  const ticks = reducedMotion ? 3 : 18;
  let tick = 0;

  talkRollTimer = window.setInterval(() => {
    tick += 1;
    talkNumber.textContent = String(Math.floor(Math.random() * talkTopics.length) + 1).padStart(2, "0");

    if (tick < ticks) return;
    window.clearInterval(talkRollTimer);
    talkRollTimer = null;
    talkNumber.textContent = String(finalNumber).padStart(2, "0");

    const selected = talkTopics[finalIndex];
    talkPaperNumber.textContent = `NO. ${String(finalNumber).padStart(2, "0")}`;
    talkTopic.textContent = selected.topic;
    talkPaper.style.setProperty("--paper-color", selected.color);
    talkPaper.style.setProperty("--paper-ink", selected.ink);

    talkRevealTimer = window.setTimeout(() => {
      numberDraw.classList.add("is-complete");
      talkPaper.classList.remove("is-unfolding");
      void talkPaper.offsetWidth;
      talkPaper.classList.add("is-unfolding");
      talkRevealTimer = window.setTimeout(() => {
        talkAgainButton.classList.add("is-ready");
        talkAgainButton.focus({ preventScroll: true });
      }, reducedMotion ? 120 : 1200);
    }, reducedMotion ? 100 : 420);
  }, reducedMotion ? 60 : 75);
}

openTalkButton?.addEventListener("click", openTalk);
talkTrigger?.addEventListener("click", startTalkDraw);
talkAgainButton?.addEventListener("click", () => {
  resetTalkDraw();
  talkTrigger.focus({ preventScroll: true });
});
closeTalkButtons.forEach((button) => button.addEventListener("click", closeTalk));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !talkModal.hidden) closeTalk();
});
