const state = {
  coins: 0,
  stone: 0,
  storageStone: 0,
  sawStone: 0,
  bricks: 0,
  floors: 0,
  boostUntil: 0,
  step: 0
};

const steps = [
  {
    title: 'Babel Tower',
    text: 'Build the tower to the sky and beyond!',
    hand: { left: '19%', bottom: '33%' }
  },
  {
    title: 'Quarry',
    text: 'Tap the Quarry to mine Stone. Mining will go on automatically',
    hand: { left: '19%', bottom: '33%' }
  },
  {
    title: 'Storage & Saw',
    text: 'Tap the Storage to start transferring the stone to the Saw',
    hand: { left: '29%', bottom: '28%' }
  },
  {
    title: 'Brick Tent',
    text: 'Tap the tent to produce bricks quicker. Work will go on automatically',
    hand: { left: '56%', bottom: '27%' }
  }
];

const el = {
  coins: document.getElementById('coins'),
  stone: document.getElementById('stone'),
  bricks: document.getElementById('bricks'),
  floors: document.getElementById('floors'),
  storageCount: document.getElementById('storageCount'),
  sawInputCount: document.getElementById('sawInputCount'),
  bricksCount: document.getElementById('bricksCount'),
  towerLabel: document.getElementById('towerLabel'),
  builtTower: document.getElementById('builtTower'),
  blueprintGrid: document.getElementById('blueprintGrid'),
  tapHand: document.getElementById('tapHand'),
  tutorialOverlay: document.getElementById('tutorialOverlay'),
  dialogTitle: document.getElementById('dialogTitle'),
  dialogText: document.getElementById('dialogText'),
  dialogOk: document.getElementById('dialogOk'),
  dialogClose: document.getElementById('dialogClose'),
  modalBackdrop: document.getElementById('modalBackdrop'),
  modalCard: document.getElementById('modalCard')
};

for (let i = 0; i < 24; i++) {
  const cell = document.createElement('div');
  cell.className = 'blueprint-cell';
  el.blueprintGrid.appendChild(cell);
}

function hasBoost() {
  return Date.now() < state.boostUntil;
}

function getRateMult() {
  return hasBoost() ? 2 : 1;
}

function mineStone(amount = 1) {
  const gained = amount * getRateMult();
  state.stone += gained;
  state.storageStone += gained;
  render();
}

function transferStone(amount = 2) {
  const move = Math.min(state.storageStone, amount * getRateMult());
  if (move > 0) {
    state.storageStone -= move;
    state.sawStone += move;
    render();
  }
}

function makeBricks(amount = 1) {
  const possible = Math.min(state.sawStone, amount * getRateMult());
  if (possible > 0) {
    state.sawStone -= possible;
    state.bricks += possible;
    render();
  }
}

function buildFloor() {
  const brickCost = 5;
  if (state.bricks >= brickCost) {
    state.bricks -= brickCost;
    state.floors += 1;
    state.coins += 25 * state.floors;
    render();
  }
}

function renderTower() {
  el.builtTower.innerHTML = '';
  const visible = Math.min(state.floors, 8);
  for (let i = 0; i < visible; i++) {
    const fl = document.createElement('div');
    fl.className = 'built-floor';
    fl.innerHTML = '<div class="built-win"></div><div class="built-win"></div><div class="built-win"></div><div class="built-win"></div>';
    el.builtTower.appendChild(fl);
  }

  if (state.floors === 0) {
    el.towerLabel.textContent = '0 floors';
  } else {
    el.towerLabel.textContent = `${state.floors} floors • Building floor ${state.floors + 1}`;
  }
}

function render() {
  el.coins.textContent = Math.floor(state.coins);
  el.stone.textContent = Math.floor(state.stone);
  el.bricks.textContent = Math.floor(state.bricks);
  el.floors.textContent = state.floors;

  el.storageCount.textContent = Math.floor(state.storageStone);
  el.sawInputCount.textContent = Math.floor(state.sawStone);
  el.bricksCount.textContent = Math.floor(state.bricks);

  renderTower();

  const currentStep = steps[Math.min(state.step, steps.length - 1)];
  el.tapHand.style.left = currentStep.hand.left;
  el.tapHand.style.bottom = currentStep.hand.bottom;
}

function showStep() {
  const s = steps[state.step];
  if (!s) {
    el.tutorialOverlay.classList.add('hidden');
    return;
  }
  el.dialogTitle.textContent = s.title;
  el.dialogText.textContent = s.text;
  el.tutorialOverlay.classList.remove('hidden');
}

el.dialogOk.addEventListener('click', () => {
  state.step += 1;
  if (state.step === 2 && state.storageStone < 3) {
    mineStone(3);
  }
  showStep();
  render();
});

el.dialogClose.addEventListener('click', () => {
  el.tutorialOverlay.classList.add('hidden');
});

document.getElementById('quarry').addEventListener('click', () => mineStone(1));
document.getElementById('storagePile').addEventListener('click', () => transferStone(2));
document.getElementById('sawInputPile').addEventListener('click', () => makeBricks(1));
document.getElementById('tent').addEventListener('click', () => makeBricks(2));
document.getElementById('towerZone').addEventListener('click', () => buildFloor());

function openModal(html) {
  el.modalCard.innerHTML = html;
  el.modalBackdrop.classList.add('open');
}

document.getElementById('boostsBtn').addEventListener('click', () => {
  const active = hasBoost();
  openModal(`
    <h3>BOOSTS</h3>
    <div class="modal-row">
      <span>Ускорение добычи и стройки x2 (20с)</span>
      <button class="modal-btn" id="activateBoostBtn">${active ? 'Активно' : 'Включить'}</button>
    </div>
    <div class="modal-row"><button class="modal-btn" id="closeModalBtn">Закрыть</button></div>
  `);
  document.getElementById('activateBoostBtn').addEventListener('click', () => {
    state.boostUntil = Date.now() + 20000;
    el.modalBackdrop.classList.remove('open');
  });
  document.getElementById('closeModalBtn').addEventListener('click', () => {
    el.modalBackdrop.classList.remove('open');
  });
});

document.getElementById('marketBtn').addEventListener('click', () => {
  openModal(`
    <h3>MARKET</h3>
    <div class="modal-row">
      <span>Купить 10 кирпичей (50 Coins)</span>
      <button class="modal-btn" id="buyBricksBtn">Купить</button>
    </div>
    <div class="modal-row">
      <span>Построить этаж (нужно 5 кирпичей)</span>
      <button class="modal-btn" id="modalBuildBtn">Построить</button>
    </div>
    <div class="modal-row"><button class="modal-btn" id="closeModalBtn">Закрыть</button></div>
  `);
  document.getElementById('buyBricksBtn').addEventListener('click', () => {
    if (state.coins >= 50) {
      state.coins -= 50;
      state.bricks += 10;
      render();
    }
  });
  document.getElementById('modalBuildBtn').addEventListener('click', () => {
    buildFloor();
  });
  document.getElementById('closeModalBtn').addEventListener('click', () => {
    el.modalBackdrop.classList.remove('open');
  });
});

document.getElementById('trophyBtn').addEventListener('click', () => {
  openModal(`
    <h3>ПРОГРЕСС</h3>
    <div class="modal-row"><span>Этажей построено:</span><b>${state.floors}</b></div>
    <div class="modal-row"><span>Добыто камня:</span><b>${Math.floor(state.stone)}</b></div>
    <div class="modal-row"><button class="modal-btn" id="closeModalBtn">Закрыть</button></div>
  `);
  document.getElementById('closeModalBtn').addEventListener('click', () => {
    el.modalBackdrop.classList.remove('open');
  });
});

document.getElementById('menuBtn').addEventListener('click', () => {
  openModal(`
    <h3>МЕНЮ</h3>
    <div class="modal-row">
      <span>Показать подсказки заново</span>
      <button class="modal-btn" id="replayTutBtn">Открыть</button>
    </div>
    <div class="modal-row"><button class="modal-btn" id="closeModalBtn">Закрыть</button></div>
  `);
  document.getElementById('replayTutBtn').addEventListener('click', () => {
    state.step = 0;
    el.modalBackdrop.classList.remove('open');
    showStep();
  });
  document.getElementById('closeModalBtn').addEventListener('click', () => {
    el.modalBackdrop.classList.remove('open');
  });
});

setInterval(() => {
  mineStone(1);
  transferStone(1);
  makeBricks(1);
}, 1500);

showStep();
render();
