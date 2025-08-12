// Game state variables
let board = Array(9).fill(null);
let player1Moves = [];
let player2Moves = [];
let player1Name = "";
let player2Name = "";
let currentPlayer = 1;
let moveCount = { 1: 0, 2: 0 };
let totalMoves = 0;
let currentPhase = "normal";
let timeLimit = 15;
const maxMovesPerPlayer = 50;

// Rapid fire phases: decreasing time limits
const rapidFirePhases = [
	{ time: 5, moves: 10 },
	{ time: 4, moves: 10 },
	{ time: 3, moves: 10 },
	{ time: 2, moves: 10 },
	{ time: 1, moves: 10 },
	{ time: 0.03, moves: 10 },
];

let rapidFireIndex = 0;
let rapidFireMovesLeft = 0;
