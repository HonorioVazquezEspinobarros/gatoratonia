// =========================================================
// VARIABLES GLOBALES
// =========================================================
const cells = document.querySelectorAll("[data-cell]");
const message = document.getElementById("message");
const restartBtn = document.getElementById("restart");
const modeSelect = document.getElementById("mode");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X"; // Gato
let gameActive = true;

// =========================================================
// INICIAR JUEGO
// =========================================================
startGame();

function startGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    gameActive = true;
    message.textContent = "Turno del jugador: X";

    cells.forEach(cell => {
        cell.classList.remove("X", "O", "marked");
        cell.textContent = "";
        cell.addEventListener("click", handleCellClick, { once: true });
    });
}

// =========================================================
// CLICK EN UNA CELDA
// =========================================================
function handleCellClick(e) {
    if (!gameActive) return;

    const cell = e.target;
    const index = Array.from(cells).indexOf(cell);

    if (board[index] !== "") return;

    placeMark(cell, index, currentPlayer);
    if (checkWin(currentPlayer)) {
        endGame(`Ganó: ${currentPlayer}`);
        return;
    }
    if (boardFull()) {
        endGame("Empate");
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    message.textContent = `Turno del jugador: ${currentPlayer}`;

    // Si el modo NO es 2 jugadores → robot juega
    if (modeSelect.value !== "2p" && currentPlayer === "O") {
        setTimeout(robotMove, 500);
    }
}

// =========================================================
// MARCAR UNA CELDA
// =========================================================
function placeMark(cell, index, player) {
    board[index] = player;
    cell.textContent = player;
    cell.classList.add(player);
    cell.classList.add("marked");
}

// =========================================================
// REVISAR SI GANÓ
// =========================================================
const WIN_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // filas
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columnas
    [0, 4, 8], [2, 4, 6]             // diagonales
];

function checkWin(player) {
    return WIN_COMBINATIONS.some(combo =>
        combo.every(i => board[i] === player)
    );
}

function boardFull() {
    return board.every(c => c !== "");
}

// =========================================================
// FINALIZAR JUEGO
// =========================================================
function endGame(msg) {
    message.textContent = msg;
    gameActive = false;

    // Evitar más clics
    cells.forEach(cell => cell.removeEventListener("click", handleCellClick));
}

// =========================================================
// IA DEL ROBOT (SEGÚN DIFICULTAD)
// =========================================================
function robotMove() {
    if (!gameActive) return;

    let index;

    switch (modeSelect.value) {

        case "easy":
            index = randomMove();
            break;

        case "medium":
            index = mediumAI();
            break;

        case "hard":
            index = bestMoveMinimax();
            break;
    }

    const cell = cells[index];
    placeMark(cell, index, "O");

    if (checkWin("O")) {
        endGame("Ganó el Robot");
        return;
    }

    if (boardFull()) {
        endGame("Empate");
        return;
    }

    currentPlayer = "X";
    message.textContent = "Turno del jugador: X";
}

// =========================================================
// MODO FÁCIL (ALEATORIO)
// =========================================================
function randomMove() {
    let empty = board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
    return empty[Math.floor(Math.random() * empty.length)];
}

// =========================================================
// MODO MEDIO (Bloqueo + ataque simple)
// =========================================================
function mediumAI() {
    // 1. ¿Puede ganar el robot?
    for (let combo of WIN_COMBINATIONS) {
        const [a, b, c] = combo;
        if (board[a] === "O" && board[b] === "O" && board[c] === "") return c;
        if (board[a] === "O" && board[c] === "O" && board[b] === "") return b;
        if (board[b] === "O" && board[c] === "O" && board[a] === "") return a;
    }

    // 2. ¿Puede ganar el jugador? → Bloquear
    for (let combo of WIN_COMBINATIONS) {
        const [a, b, c] = combo;
        if (board[a] === "X" && board[b] === "X" && board[c] === "") return c;
        if (board[a] === "X" && board[c] === "X" && board[b] === "") return b;
        if (board[b] === "X" && board[c] === "X" && board[a] === "") return a;
    }

    // 3. Si no, movimiento aleatorio
    return randomMove();
}

// =========================================================
// MODO DIFÍCIL (MINIMAX) — IA PERFECTA
// =========================================================
function bestMoveMinimax() {
    let bestScore = -Infinity;
    let move = null;

    for (let i = 0; i < board.length; i++) {
        if (board[i] === "") {
            board[i] = "O";
            let score = minimax(board, 0, false);
            board[i] = "";
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

const scores = { O: 1, X: -1, tie: 0 };

function minimax(board, depth, isMaximizing) {
    if (checkWin("O")) return scores.O;
    if (checkWin("X")) return scores.X;
    if (boardFull()) return scores.tie;

    if (isMaximizing) {
        let best = -Infinity;

        for (let i = 0; i < board.length; i++) {
            if (board[i] === "") {
                board[i] = "O";
                let score = minimax(board, depth + 1, false);
                board[i] = "";
                best = Math.max(score, best);
            }
        }
        return best;

    } else {
        let best = Infinity;

        for (let i = 0; i < board.length; i++) {
            if (board[i] === "") {
                board[i] = "X";
                let score = minimax(board, depth + 1, true);
                board[i] = "";
                best = Math.min(score, best);
            }
        }
        return best;
    }
}

// =========================================================
// BOTÓN REINICIAR
// =========================================================
restartBtn.addEventListener("click", startGame);
modeSelect.addEventListener("change", startGame);
