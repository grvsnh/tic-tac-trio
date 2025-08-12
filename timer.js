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

// Timer functionality
let timerInterval;
let isPaused = false;
let remainingTime = 0;

function startTimer() {
	clearInterval(timerInterval);
	let timeLeft = Math.ceil(timeLimit);
	remainingTime = timeLeft;
	updateTimerDisplay(timeLeft);

	if (isPaused) return;

	timerInterval = setInterval(() => {
		if (isPaused) return;

		timeLeft -= 1;
		remainingTime = timeLeft;
		updateTimerDisplay(timeLeft);

		if (timeLeft <= 0) {
			clearInterval(timerInterval);
			handleTimeout();
		}
	}, 1000);
}

function pauseTimer() {
	isPaused = true;
	clearInterval(timerInterval);
}

function resumeTimer() {
	isPaused = false;
	if (remainingTime > 0) {
		let timeLeft = remainingTime;

		timerInterval = setInterval(() => {
			if (isPaused) return;

			timeLeft -= 1;
			remainingTime = timeLeft;
			updateTimerDisplay(timeLeft);

			if (timeLeft <= 0) {
				clearInterval(timerInterval);
				handleTimeout();
			}
		}, 1000);
	}
}

function updateTimerDisplay(time) {
	const timerElement = document.getElementById("timer");
	const timerContainer = timerElement.parentElement;

	timerElement.textContent = time;

	// Add urgency styling for low time
	if (time <= 3) {
		timerContainer.classList.add("timer-warning");
	} else {
		timerContainer.classList.remove("timer-warning");
	}
}

function handleTimeout() {
	const loserName = currentPlayer === 1 ? player1Name : player2Name;
	const winnerName = currentPlayer === 1 ? player2Name : player1Name;
	gameState.isGameActive = false;
	showGameEndPopup(winnerName, `${loserName} ran out of time!`);
}

function startRapidFirePhase() {
	if (rapidFireIndex >= rapidFirePhases.length) {
		gameState.isGameActive = false;
		showGameEndPopup("Nobody", "Maximum time exceeded!");
		return;
	}

	const phase = rapidFirePhases[rapidFireIndex];
	timeLimit = phase.time;
	rapidFireMovesLeft = phase.moves;
	rapidFireIndex++;

	// Visual indication of rapid fire mode
	document.body.style.filter = "hue-rotate(45deg)";
	setTimeout(() => {
		document.body.style.filter = "none";
	}, 1000);

	startTimer();
}

function advanceRapidFire() {
	if (currentPhase === "rapid-fire" && rapidFireMovesLeft > 0) {
		rapidFireMovesLeft--;
		if (rapidFireMovesLeft === 0) {
			startRapidFirePhase();
		}
	}
}
