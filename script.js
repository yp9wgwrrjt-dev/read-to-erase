const text = `RAW SENTIMENTAL ESSENTIAL CRISPY ROMANTIC CLEAN DIRTY STRONG PINK Good-bye Lil Wayne voice got me trippin like roblox ma outfit is so drippin so ain't no going nowhere till you get it twice well, no i can't be here takin' u years to understand codes i'm playing like GTA you play games, you know what i'm saying? to be slow to be slow you have it in DNA click restart my darlin and no see on the other side cus me gone darlin you know thas has be right goodbye darlin good - bye`;

const cloud = document.getElementById("word-cloud");
const blurCloud = document.getElementById("blur-cloud");
const centerHover = document.getElementById("center-hover");
const sentenceOutput = document.getElementById("collected-sentence");
const audio = document.getElementById("song");

const words = text.trim().split(/\s+/);
let randomWordPool = [...words];

let wordIndex = 0;
let wordTimer = null;
let audioStarted = false;
let audioStarting = false;
let centerHovered = false;
let volumeAnimation = null;
const collectedWords = [];

const wordInterval = 2800;
const normalVolume = 0.1;
const loudVolume = 1.0;
const lensRadius = 240;
const lensPush = 6;

function fadeVolume(targetVolume, duration) {
  cancelAnimationFrame(volumeAnimation);

  const startVolume = audio.volume;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    audio.volume = startVolume + (targetVolume - startVolume) * progress;

    if (progress < 1) {
      volumeAnimation = requestAnimationFrame(step);
    }
  }

  volumeAnimation = requestAnimationFrame(step);
}

function measureWord(word) {
  word.querySelectorAll(".glyph").forEach(letter => {
    letter.style.transform = "translate(0, 0) scale(1)";

    const rect = letter.getBoundingClientRect();
    letter.dataset.baseX = rect.left + rect.width / 2;
    letter.dataset.baseY = rect.top + rect.height / 2;
  });
}

function createWordLayer(target, textWord, color) {
  const word = document.createElement("div");
  word.className = "cloud-word";
  word.style.color = color;

  [...textWord].forEach(character => {
    const letter = document.createElement("span");
    letter.className = "glyph";
    letter.textContent = character;
    word.appendChild(letter);
  });

  target.appendChild(word);
  measureWord(word);
}

function showNextWord() {
  const hue = Math.floor(Math.random() * 360);
  const color = `hsl(${hue}, 85%, 68%)`;
  const currentWord = words[wordIndex];

  createWordLayer(cloud, currentWord, color);
  createWordLayer(blurCloud, currentWord, color);

  wordIndex = (wordIndex + 1) % words.length;

  while (cloud.children.length > 40) {
    cloud.firstElementChild.remove();
    blurCloud.firstElementChild?.remove();
  }
}

function applyLens(event) {
  [cloud, blurCloud].forEach(layer => {
    layer.querySelectorAll(".glyph").forEach(letter => {
      const dx = Number(letter.dataset.baseX) - event.clientX;
      const dy = Number(letter.dataset.baseY) - event.clientY;
      const distance = Math.hypot(dx, dy);

      if (distance >= lensRadius) {
        letter.style.transform = "translate(0, 0) scale(1)";
        return;
      }

      const influence = Math.pow(1 - distance / lensRadius, 2);
      const angle = distance > 0
        ? Math.atan2(dy, dx)
        : Number(letter.dataset.baseX) * 0.01;

      const push = influence * lensPush;
      const pushX = Math.cos(angle) * push;
      const pushY = Math.sin(angle) * push;
      const scale = 1 + influence * 0.025;

      letter.style.transform =
        `translate(${pushX}px, ${pushY}px) scale(${scale})`;
    });
  });
}

function resetLens() {
  [cloud, blurCloud].forEach(layer => {
    layer.querySelectorAll(".glyph").forEach(letter => {
      letter.style.transform = "translate(0, 0) scale(1)";
    });
  });
}

function collectDisplayedWord() {
  if (randomWordPool.length === 0) return;

  const randomIndex = Math.floor(Math.random() * randomWordPool.length);
  const [selectedWord] = randomWordPool.splice(randomIndex, 1);

  collectedWords.push(selectedWord);

  sentenceOutput.textContent =
    collectedWords.join(" ") +
    (randomWordPool.length === 0 ? "." : "");
}

function startExperience() {
  if (!audioStarted && !audioStarting) {
    audioStarting = true;
    audio.volume = centerHovered ? loudVolume : normalVolume;

    audio.play()
      .then(() => {
        audioStarted = true;
        audioStarting = false;
      })
      .catch(error => {
        audioStarting = false;
        console.error("Nie udało się odtworzyć utworu:", error);
      });
  }

  if (wordTimer === null) {
    showNextWord();
    wordTimer = setInterval(showNextWord, wordInterval);
  }
}

centerHover.addEventListener("pointerenter", () => {
  centerHovered = true;
  document.body.classList.add("center-active");

  if (audioStarted) {
    fadeVolume(loudVolume, 5000);
  }
});

centerHover.addEventListener("pointermove", event => {
  blurCloud.style.setProperty("--mouse-x", `${event.clientX}px`);
  blurCloud.style.setProperty("--mouse-y", `${event.clientY}px`);
  applyLens(event);
});

centerHover.addEventListener("pointerleave", () => {
  centerHovered = false;
  document.body.classList.remove("center-active");
  resetLens();

  if (audioStarted) {
    fadeVolume(normalVolume, 5000);
  }
});

centerHover.addEventListener("click", collectDisplayedWord);

document.addEventListener("pointerdown", startExperience);

window.addEventListener("resize", () => {
  cloud.querySelectorAll(".cloud-word").forEach(measureWord);
  blurCloud.querySelectorAll(".cloud-word").forEach(measureWord);
});