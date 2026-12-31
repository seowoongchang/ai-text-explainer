document.querySelector('#start').addEventListener('click', () => {
  window.location.hash = 'intro';
});

function renderBars(container, scores, highlight) {
  const entries = Object.entries(scores);
  const rows = entries.map((pair) => {
    const word = pair[0];
    const chance = pair[1];
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.classList.toggle('highlight', word == highlight);

    const label = document.createElement('span');
    label.className = 'bar-label';
    label.textContent = word;

    const track = document.createElement('span');
    track.className = 'track';
    track.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('span');
    fill.className = 'fill';
    fill.style.width = chance + '%';
    track.append(fill);

    const value = document.createElement('strong');
    value.textContent = Math.round(chance) + '%';
    row.append(label, track, value);
    return row;
  });

  container.replaceChildren(...rows);
}

const rounds = [
  {
    prompt: 'Outside my window, I saw a',
    tiles: ['bird', 'tree', 'spaceship'],
    scores: { bird: 30, tree: 18, spaceship: 1, 'Other words': 51 },
    first: 'bird',
    continuation: 'bird tugging at a strip of ribbon caught in the gutter.'
  },
  {
    prompt: 'The field was muddy, so I put on my',
    tiles: ['skates', 'socks', 'boots'],
    scores: { skates: 1, socks: 5, boots: 76, 'Other words': 18 },
    first: 'boots',
    continuation: 'boots and took the long way around the puddles.',
  },
  {
    prompt: 'Everyone went quiet when the lights went',
    tiles: ['out', 'up', 'green'],
    scores: { out: 64, up: 19, green: 2, 'Other words': 15 },
    first: 'out',
    continuation: 'out. Then a flashlight flickered on in the back row.'
  }
];

const pickPrompt = document.querySelector('#pick-prompt');
const pickSlot = document.querySelector('#pick-slot');
const pickTiles = document.querySelector('#pick-tiles');
const pickCheck = document.querySelector('#pick-check');
const pickResult = document.querySelector('#pick-result');
const pickVerdict = document.querySelector('#pick-verdict');
const pickExample = document.querySelector('#pick-example');
const pickBars = document.querySelector('#pick-bars');
var roundIndex = 0;
let selectedWord;
let renderTick = 0;

function showRound() {
  const round = rounds[roundIndex];
  selectedWord = undefined;
  pickPrompt.textContent = round.prompt;
  pickSlot.textContent = '';
  pickSlot.setAttribute('aria-label', 'Blank');
  pickSlot.classList.remove('filled');
  pickResult.hidden = true;
  pickCheck.disabled = true;

  const tiles = round.tiles.map((word) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = word;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      selectedWord = word;
      for (let i = 0; i < pickTiles.children.length; i++) {
        const tile = pickTiles.children[i];
        tile.setAttribute('aria-pressed', String(tile === button));
      }
      pickSlot.textContent = word;
      pickSlot.removeAttribute('aria-label');
      pickSlot.classList.add('filled');
      pickResult.hidden = true;
      pickCheck.disabled = false;
    });
    return button;
  });
  pickTiles.replaceChildren(...tiles);
}

pickCheck.addEventListener('click', () => {
  const round = rounds[roundIndex];
  const matched = selectedWord === round.first;
  const comparison = matched
    ? 'Your word matched this AI example.'
    : 'You picked \u201c' + selectedWord + '.\u201d The AI example used \u201c' + round.first + '.\u201d';
  pickExample.textContent = round.prompt + ' ' + round.continuation;
  renderBars(pickBars, round.scores, selectedWord);
  pickResult.hidden = false;
  pickVerdict.textContent = comparison + ' \u201c' + selectedWord + '\u201d has a ' + round.scores[selectedWord] + '% chance in the draft example.';
  renderTick = renderTick + 1;
});

document.querySelector('#pick-next').addEventListener('click', () => {
  roundIndex = (roundIndex + 1) % rounds.length;
  showRound();
  pickTiles.firstElementChild.focus();
});

showRound();

const scenes = {
  paper: {
    image: './assets/papermap.png',
    imageAlt: 'Hand-drawn paper map',
    clue: 'I unfolded a paper map and traced a route through the woods.',
    pieces: [' trail', ' that', ' led', ' uphill', '.'],
    scores: [
      { trail: 65, pin: 5, 'Other pieces': 30 },
      { that: 52, through: 20, 'Other pieces': 28 },
      { led: 50, looked: 18, 'Other pieces': 32 },
      { uphill: 49, back: 21, 'Other pieces': 30 },
      { '.': 57, toward: 14, 'Other pieces': 29 },
    ],
  },
  phone: {
    image: './assets/phone.png',
    imageAlt: 'Hand-drawn phone with directions on screen',
    clue: 'I opened the map app and zoomed in on the marked locations.',
    pieces: [' pin', ' near', ' the', ' entrance', '.'],
    scores: [
      { trail: 9, pin: 62, 'Other pieces': 29 },
      { near: 51, marking: 24, 'Other pieces': 25 },
      { the: 64, my: 12, 'Other pieces': 24 },
      { entrance: 53, parking: 18, 'Other pieces': 29 },
      { '.': 56, to: 15, 'Other pieces': 29 },
    ],
  },
};

const sceneButtons = document.querySelectorAll('[data-scene]');
const sceneArt = document.querySelector('#scene-art');
const sceneClue = document.querySelector('#scene-clue');
const sceneOutput = document.querySelector('#scene-output');
const sceneStep = document.querySelector('#scene-step');
const sceneStatus = document.querySelector('#scene-status');
const sceneBars = document.querySelector('#scene-bars');
var currentScene = scenes.paper;
var pieceIndex = 0;

function updateScene() {
  const finished = pieceIndex == currentScene.pieces.length;
  sceneStep.disabled = finished;
  sceneBars.hidden = finished;

  if (finished) {
    sceneStatus.textContent = 'Sentence complete.';
    return;
  }

  const prevWord = currentScene.pieces[pieceIndex - 1];
  sceneStatus.textContent = pieceIndex
    ? 'Added \u201c' + prevWord.trim() + '\u201d · Possible next pieces'
    : 'Possible next pieces for this setting:';
  renderBars(sceneBars, currentScene.scores[pieceIndex]);
}

function resetScene() {
  pieceIndex = 0;
  sceneArt.src = currentScene.image;
  sceneArt.alt = currentScene.imageAlt;
  sceneClue.textContent = currentScene.clue;
  sceneOutput.replaceChildren();
  updateScene();
}

function advanceScene() {
  const piece = document.createElement('span');
  piece.className = 'context-piece';
  piece.textContent = currentScene.pieces[pieceIndex];
  sceneOutput.append(piece);
  pieceIndex += 1;

  updateScene();
}

for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    for (const option of sceneButtons) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    currentScene = scenes[button.dataset.scene];
    resetScene();
  });
}

sceneStep.addEventListener('click', advanceScene);
document.querySelector('#scene-reset').addEventListener('click', resetScene);
resetScene();

const initialExamples = { flower: 2, hive: 1 };
const trainingBars = document.querySelector('#training-bars');
const trainingStatus = document.querySelector('#training-status');
var examples = Object.assign({}, initialExamples);

function updateTraining() {
  const total = examples.flower + examples.hive;
  renderBars(trainingBars, {
    flower: examples.flower * 100 / total,
    hive: examples.hive * 100 / total
  });
  trainingStatus.textContent = total + ' examples · ' + examples.flower + ' flower · ' + examples.hive + ' hive';
}

for (let i = 0; i < document.querySelectorAll('[data-example]').length; i++) {
  const button = document.querySelectorAll('[data-example]')[i];
  button.addEventListener('click', () => {
    const key = button.dataset.example;
    examples[key] = examples[key] + 1;
    updateTraining();
  });
}

document.querySelector('#training-reset').addEventListener('click', () => {
  examples = Object.assign({}, initialExamples);
  updateTraining();
});

updateTraining();
