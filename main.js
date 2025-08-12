/*
 * Copyright (C) 2025 Gaurav Singh
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3 as
 * published by the Free Software Foundation.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// DOM element references
const elements = {
	startScreen: document.getElementById("start-screen"),
	gameContainer: document.getElementById("game-container"),
	startBtn: document.getElementById("start-btn"),
	restartBtn: document.getElementById("restart-btn"),
	homeBtn: document.getElementById("home-btn"),
	pauseBtn: document.getElementById("pause-btn"),
	resumeBtn: document.getElementById("resume-btn"),
	pauseHomeBtn: document.getElementById("pause-home-btn"),
	p1NameInput: document.getElementById("p1name"),
	p2NameInput: document.getElementById("p2name"),
	player1Name: document.getElementById("player1-name"),
	player2Name: document.getElementById("player2-name"),
	player1Moves: document.getElementById("player1-moves"),
	player2Moves: document.getElementById("player2-moves"),
	currentPlayer: document.getElementById("current-player"),
	board: document.getElementById("board"),
	popup: document.getElementById("game-end-popup"),
	pauseOverlay: document.getElementById("pause-overlay"),
	popupTitle: document.getElementById("popup-title"),
	popupReason: document.getElementById("popup-reason"),
	popupRestart: document.getElementById("popup-restart"),
	popupHome: document.getElementById("popup-home"),
	themeToggle: document.getElementById("toggle"),
};

// Game state
let gameState = {
	isPaused: false,
	isGameActive: false,
};

// Event listeners
elements.startBtn.addEventListener("click", startGame);
elements.restartBtn.addEventListener("click", restartGame);
elements.homeBtn.addEventListener("click", goHome);
elements.pauseBtn.addEventListener("click", togglePause);
elements.resumeBtn.addEventListener("click", resumeGame);
elements.pauseHomeBtn.addEventListener("click", pauseAndGoHome);
elements.popupRestart.addEventListener("click", restartGame);
elements.popupHome.addEventListener("click", goHome);
elements.themeToggle.addEventListener("change", toggleTheme);

// Allow Enter key to start game
elements.p1NameInput.addEventListener("keypress", (e) => {
	if (e.key === "Enter") elements.p2NameInput.focus();
});

elements.p2NameInput.addEventListener("keypress", (e) => {
	if (e.key === "Enter") startGame();
});

// Pause game with spacebar
document.addEventListener("keydown", (e) => {
	if (
		e.code === "Space" &&
		gameState.isGameActive &&
		!elements.popup.classList.contains("show")
	) {
		e.preventDefault();
		togglePause();
	}
});

function startGame() {
	// Get player names
	player1Name = elements.p1NameInput.value.trim() || "Player 1";
	player2Name = elements.p2NameInput.value.trim() || "Player 2";

	// Update display
	elements.player1Name.textContent = player1Name;
	elements.player2Name.textContent = player2Name;

	// Reset game state
	resetGameState();
	gameState.isGameActive = true;

	// Setup board
	createBoard();

	// Transition screens
	fadeOut(elements.startScreen, () => {
		fadeIn(elements.gameContainer);
	});

	// Start first turn
	updateGameDisplay();
	startTimer();
}

function createBoard() {
	elements.board.innerHTML = "";

	for (let i = 0; i < 9; i++) {
		const cell = document.createElement("div");
		cell.className = "cell";
		cell.setAttribute("data-index", i);
		cell.setAttribute("role", "gridcell");
		cell.setAttribute("aria-label", `Cell ${i + 1}`);
		cell.addEventListener("click", () => makeMove(i));
		elements.board.appendChild(cell);
	}
}

function makeMove(index) {
	if (gameState.isPaused) return;

	const cell = document.querySelector(`[data-index="${index}"]`);

	// Check if cell is already taken
	if (board[index] !== null) return;

	// Place the move
	const symbol = currentPlayer === 1 ? "X" : "O";
	board[index] = symbol;
	cell.textContent = symbol;
	cell.classList.add("taken");

	// Add move to player's moves array
	const playerMoves = currentPlayer === 1 ? player1Moves : player2Moves;
	playerMoves.push(index);

	// Remove oldest move if player has more than 3
	if (playerMoves.length > 3) {
		const removedIndex = playerMoves.shift();
		board[removedIndex] = null;
		const removedCell = document.querySelector(
			`[data-index="${removedIndex}"]`
		);
		removedCell.textContent = "";
		removedCell.classList.remove("taken");
	}

	// Update move count
	moveCount[currentPlayer]++;
	totalMoves++;

	// Check for win
	if (checkWin(symbol)) {
		const winnerName = currentPlayer === 1 ? player1Name : player2Name;
		gameState.isGameActive = false;
		showGameEndPopup(winnerName, "Three in a row!");
		return;
	}

	// Check for rapid fire mode
	if (
		moveCount[1] >= maxMovesPerPlayer &&
		moveCount[2] >= maxMovesPerPlayer &&
		currentPhase === "normal"
	) {
		currentPhase = "rapid-fire";
		rapidFireIndex = 0;
		startRapidFirePhase();
	} else if (currentPhase === "rapid-fire") {
		advanceRapidFire();
	}

	// Switch players
	currentPlayer = currentPlayer === 1 ? 2 : 1;
	updateGameDisplay();
	startTimer();
}

function togglePause() {
	if (!gameState.isGameActive) return;

	if (gameState.isPaused) {
		resumeGame();
	} else {
		pauseGame();
	}
}

function pauseGame() {
	gameState.isPaused = true;
	elements.pauseBtn.textContent = "Resume";
	elements.pauseOverlay.classList.remove("hidden");
	setTimeout(() => {
		elements.pauseOverlay.classList.add("show");
	}, 10);

	// Pause timer
	if (typeof pauseTimer === "function") {
		pauseTimer();
	}
}

function resumeGame() {
	gameState.isPaused = false;
	elements.pauseBtn.textContent = "Pause";
	elements.pauseOverlay.classList.remove("show");
	setTimeout(() => {
		elements.pauseOverlay.classList.add("hidden");
	}, 300);

	// Resume timer
	if (typeof resumeTimer === "function") {
		resumeTimer();
	} else {
		startTimer();
	}
}

function pauseAndGoHome() {
	resumeGame();
	goHome();
}

function checkWin(symbol) {
	const winPatterns = [
		[0, 1, 2],
		[3, 4, 5],
		[6, 7, 8], // rows
		[0, 3, 6],
		[1, 4, 7],
		[2, 5, 8], // columns
		[0, 4, 8],
		[2, 4, 6], // diagonals
	];

	return winPatterns.some((pattern) =>
		pattern.every((index) => board[index] === symbol)
	);
}

function updateGameDisplay() {
	const currentPlayerName = currentPlayer === 1 ? player1Name : player2Name;
	elements.currentPlayer.textContent = `${currentPlayerName}'s Turn`;
	elements.player1Moves.textContent = moveCount[1];
	elements.player2Moves.textContent = moveCount[2];
}

function resetGameState() {
	board = Array(9).fill(null);
	player1Moves = [];
	player2Moves = [];
	currentPlayer = 1;
	moveCount = { 1: 0, 2: 0 };
	totalMoves = 0;
	currentPhase = "normal";
	timeLimit = 15;
	rapidFireIndex = 0;
	rapidFireMovesLeft = 0;
	gameState.isPaused = false;
	gameState.isGameActive = false;
	elements.pauseBtn.textContent = "Pause";
	clearInterval(timerInterval);
}

function restartGame() {
	hideGameEndPopup();
	hidePauseOverlay();
	resetGameState();
	gameState.isGameActive = true;
	createBoard();
	updateGameDisplay();
	startTimer();
}

function goHome() {
	hideGameEndPopup();
	hidePauseOverlay();
	resetGameState();

	// Clear input fields
	elements.p1NameInput.value = "";
	elements.p2NameInput.value = "";

	// Transition back to start screen
	fadeOut(elements.gameContainer, () => {
		fadeIn(elements.startScreen);
		elements.p1NameInput.focus();
	});
}

function showGameEndPopup(winner, reason) {
	clearInterval(timerInterval);
	elements.popupTitle.textContent = `${winner} Wins!`;
	elements.popupReason.textContent = reason;
	elements.popup.classList.remove("hidden");
	setTimeout(() => {
		elements.popup.classList.add("show");
	}, 10);
}

function hideGameEndPopup() {
	elements.popup.classList.remove("show");
	setTimeout(() => {
		elements.popup.classList.add("hidden");
	}, 300);
}

function hidePauseOverlay() {
	elements.pauseOverlay.classList.remove("show");
	setTimeout(() => {
		elements.pauseOverlay.classList.add("hidden");
	}, 300);
}

function toggleTheme(e) {
	if (e.target.checked) {
		document.body.classList.add("light-mode");
		document.body.classList.remove("dark-mode");
	} else {
		document.body.classList.remove("light-mode");
		document.body.classList.add("dark-mode");
	}
}

// Animation helpers
function fadeOut(element, callback) {
	element.classList.add("fade-out");
	element.classList.remove("fade-in");
	setTimeout(() => {
		element.classList.add("hidden");
		if (callback) callback();
	}, 600);
}

function fadeIn(element) {
	element.classList.remove("hidden");
	element.classList.remove("fade-out");
	element.classList.add("fade-in");
}

// Initialize game
document.addEventListener("DOMContentLoaded", () => {
	// Set initial theme to dark
	elements.themeToggle.checked = false;
	document.body.classList.add("dark-mode");

	// Focus first input
	elements.p1NameInput.focus();
});
