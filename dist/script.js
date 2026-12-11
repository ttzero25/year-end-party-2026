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
      window.setTimeout(enterParty, reducedMotion ? 1200 : 3800);
    }, reducedMotion ? 250 : 900);
  }, reducedMotion ? 80 : 95);
}

correctionButtons.forEach((button) => {
  button.addEventListener("click", () => runCorrection(button.dataset.correctionChoice));
});

let partyEntered = false;
function enterParty() {
  if (partyEntered) return;
  partyEntered = true;
  gate.classList.add("is-leaving");
  document.querySelectorAll(".site-content").forEach((element) => {
    element.style.visibility = "visible";
  });

  window.setTimeout(() => {
    document.body.classList.remove("gate-active");
    gate.remove();
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    document.querySelector(".brand")?.focus({ preventScroll: true });
  }, reducedMotion ? 120 : 780);
}

enterPartyButton?.addEventListener("click", enterParty);
