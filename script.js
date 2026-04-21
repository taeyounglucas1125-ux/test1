const ROWS = 9;
const COLS = 9;
const MINES = 10;

const boardEl = document.getElementById("board");
const mineCountEl = document.getElementById("mine-count");
const messageEl = document.getElementById("message");
const resetBtn = document.getElementById("reset-btn");

let board = [];
let gameOver = false;
let revealedCount = 0;
let flaggedCount = 0;

function createEmptyBoard() {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0
    }))
  );
}

function placeMines() {
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    if (!board[r][c].mine) {
      board[r][c].mine = true;
      placed += 1;
    }
  }
}

function countAdjacentMines(row, col) {
  let count = 0;
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
      if (board[nr][nc].mine) count += 1;
    }
  }
  return count;
}

function calculateNumbers() {
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      if (!board[r][c].mine) {
        board[r][c].adjacent = countAdjacentMines(r, c);
      }
    }
  }
}

function renderBoard() {
  boardEl.style.gridTemplateColumns = `repeat(${COLS}, 1fr)`;
  boardEl.innerHTML = "";

  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cell";
      cell.dataset.row = String(r);
      cell.dataset.col = String(c);
      boardEl.appendChild(cell);
    }
  }
}

function updateCellUI(row, col) {
  const cellData = board[row][col];
  const cellEl = boardEl.querySelector(
    `.cell[data-row="${row}"][data-col="${col}"]`
  );
  if (!cellEl) return;

  cellEl.classList.remove("flagged", "revealed", "mine");
  cellEl.textContent = "";

  if (cellData.revealed) {
    cellEl.classList.add("revealed");
    if (cellData.mine) {
      cellEl.classList.add("mine");
      cellEl.textContent = "💣";
    } else if (cellData.adjacent > 0) {
      cellEl.textContent = String(cellData.adjacent);
      cellEl.classList.add(`n${cellData.adjacent}`);
    }
    cellEl.disabled = true;
    return;
  }

  if (cellData.flagged) {
    cellEl.classList.add("flagged");
    cellEl.textContent = "🚩";
  }
}

function updateMineCounter() {
  mineCountEl.textContent = String(MINES - flaggedCount);
}

function revealAllMines() {
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      if (board[r][c].mine) {
        board[r][c].revealed = true;
        updateCellUI(r, c);
      }
    }
  }
}

function floodReveal(row, col) {
  const stack = [[row, col]];

  while (stack.length > 0) {
    const [r, c] = stack.pop();
    const cell = board[r][c];

    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    revealedCount += 1;
    updateCellUI(r, c);

    if (cell.adjacent !== 0) continue;

    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nextCell = board[nr][nc];
        if (!nextCell.revealed && !nextCell.mine) {
          stack.push([nr, nc]);
        }
      }
    }
  }
}

function checkWin() {
  const safeCells = ROWS * COLS - MINES;
  if (revealedCount === safeCells) {
    gameOver = true;
    messageEl.textContent = "성공! 모든 우성이를 피했어요.";
  }
}

function onLeftClick(row, col) {
  if (gameOver) return;
  const cell = board[row][col];
  if (cell.revealed || cell.flagged) return;

  if (cell.mine) {
    cell.revealed = true;
    updateCellUI(row, col);
    revealAllMines();
    gameOver = true;
    messageEl.textContent = "실패! 우성이를 밟았어요.";
    return;
  }

  floodReveal(row, col);
  checkWin();
}

function onRightClick(row, col) {
  if (gameOver) return;
  const cell = board[row][col];
  if (cell.revealed) return;

  cell.flagged = !cell.flagged;
  flaggedCount += cell.flagged ? 1 : -1;
  updateCellUI(row, col);
  updateMineCounter();
}

function setupEvents() {
  boardEl.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.classList.contains("cell")) {
      return;
    }
    const row = Number(target.dataset.row);
    const col = Number(target.dataset.col);
    onLeftClick(row, col);
  });

  boardEl.addEventListener("contextmenu", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.classList.contains("cell")) {
      return;
    }
    event.preventDefault();
    const row = Number(target.dataset.row);
    const col = Number(target.dataset.col);
    onRightClick(row, col);
  });

  resetBtn.addEventListener("click", initGame);
}

function initGame() {
  gameOver = false;
  revealedCount = 0;
  flaggedCount = 0;
  messageEl.textContent = "";

  board = createEmptyBoard();
  placeMines();
  calculateNumbers();
  renderBoard();
  updateMineCounter();
}

setupEvents();
initGame();
