/*
	Birthday Treasure Hunt - JavaScript
	- Generates floating balloons
	- Pop mechanic reveals messages
	- Final confetti celebration with audio controls
*/

// Config
const BALLOON_COUNT = 7; // 6–8 balloons
const PLAYER_NAME = 'Disha'; // Change the name here

// Messages for the balloons (last unopened shows the big message)
const BIRTHDAY_HINTS = [
	"Hope your day floats with joy!",
	"You're the sparkle in every room ✨",
	"Wishing you giggles and cake! 🎂",
	"Another year of awesome you!",
	"Make a wish and blow the candles! 🕯️",
	"Hugs, laughs, and surprises!",
	"Your smile is the best gift 🎁"
];

// Emoji confetti for each balloon
const EMOJI = ["🎈", "🎁", "🎉", "⭐", "🍰", "🎊", "💖"]; 

// DOM refs
const playArea = document.getElementById('play-area');
const finalOverlay = document.getElementById('final-overlay');
const finalTitleName = document.getElementById('birthday-name');
const closeFinalBtn = document.getElementById('close-final');
const audioEl = document.getElementById('bg-music');
const confettiCanvas = document.getElementById('confetti-canvas');

let openedCount = 0;
let balloons = [];

// Utility: random in range
function randomBetween(min, max) {
	return Math.random() * (max - min) + min;
}

// Utility: create element with classes
function createEl(tag, classNames = []) {
	const el = document.createElement(tag);
	classNames.forEach(c => el.classList.add(c));
	return el;
}

// Place balloons randomly within the play area, avoiding edges
function generateBalloons() {
	const colors = [1,2,3,4,5];
	const count = Math.max(6, Math.min(8, BALLOON_COUNT));

	for (let i = 0; i < count; i++) {
		const balloon = createEl('button', ['balloon', `color-${colors[i % colors.length]}`, 'floating']);
		balloon.setAttribute('aria-label', 'Balloon');
		balloon.type = 'button';

		const shape = createEl('div', ['shape']);
		const knot = createEl('div', ['knot']);
		const stringEl = createEl('div', ['string']);
		const emoji = createEl('div', ['confetti-emoji']);
		emoji.textContent = EMOJI[i % EMOJI.length];

		balloon.appendChild(shape);
		balloon.appendChild(knot);
		balloon.appendChild(stringEl);
		balloon.appendChild(emoji);

		// Random position inside the play area
		const x = randomBetween(6, 84); // vw-ish percent
		const y = randomBetween(10, 78);
		balloon.style.left = `${x}%`;
		balloon.style.top = `${y}%`;

		// Random duration/offset for floating
		balloon.style.animationDuration = `${randomBetween(4.8, 6.8).toFixed(2)}s`;
		balloon.style.animationDelay = `${randomBetween(-2, 2).toFixed(2)}s`;

		// Attach click handler
		balloon.addEventListener('click', () => onBalloonClick(balloon, i));

		playArea.appendChild(balloon);
		balloons.push(balloon);
	}
}

// Create message bubble
function showMessageAt(balloon, text) {
	let msg = balloon.querySelector('.message-bubble');
	if (!msg) {
		msg = createEl('div', ['message-bubble']);
		msg.role = 'status';
		msg.setAttribute('aria-live', 'polite');
		balloon.appendChild(msg);
	}
	msg.textContent = text;
	requestAnimationFrame(() => msg.classList.add('show'));
}

function onBalloonClick(balloon, index) {
	if (balloon.classList.contains('popped')) return;
	balloon.classList.add('popped');
	balloon.classList.remove('floating');
	openedCount++;

	// If this is the last unopened balloon, show final message
	const total = balloons.length;
	if (openedCount >= total) {
		setTimeout(showFinalOverlay, 350);
		return;
	}

	// Otherwise show a hint message
	const hint = BIRTHDAY_HINTS[index % BIRTHDAY_HINTS.length];
	showMessageAt(balloon, hint);
}

// Final overlay with confetti
function showFinalOverlay() {
	finalTitleName.textContent = PLAYER_NAME;
	finalOverlay.classList.add('show');
	finalOverlay.setAttribute('aria-hidden', 'false');
	launchConfetti();
}

function hideFinalOverlay() {
	finalOverlay.classList.remove('show');
	finalOverlay.setAttribute('aria-hidden', 'true');
	stopConfetti();
	restartGame();
}

closeFinalBtn.addEventListener('click', hideFinalOverlay);

// Audio controls
let audioEnabled = false;

// Attempt auto-play muted then unmute if user interacts
document.addEventListener('click', async function onFirstInteraction() {
	if (audioEnabled) return;
	try {
		audioEl.volume = 0.5;
		await audioEl.play();
		audioToggle.textContent = '🔊 On';
		audioToggle.setAttribute('aria-pressed', 'true');
		audioEnabled = true;
		// Remove listener once started
		document.removeEventListener('click', onFirstInteraction);
	} catch (_) {
		// ignore; user can toggle manually
	}
}, { once: true });

// Confetti minimal engine
let confettiCtx;
let confettiPieces = [];
let confettiAnimationId = null;

function resizeCanvas() {
	confettiCanvas.width = window.innerWidth;
	confettiCanvas.height = window.innerHeight;
}

function createConfetti() {
	confettiPieces = [];
	const colors = ['#ff6fb5', '#7cd1f9', '#ffd66b', '#9df3c4', '#b29bff'];
	const count = 150;
	for (let i = 0; i < count; i++) {
		confettiPieces.push({
			x: Math.random() * confettiCanvas.width,
			y: Math.random() * -confettiCanvas.height,
			size: randomBetween(6, 12),
			color: colors[i % colors.length],
			velocityY: randomBetween(2, 5),
			velocityX: randomBetween(-2, 2),
			rotation: Math.random() * Math.PI * 2,
			rotationSpeed: randomBetween(-0.1, 0.1)
		});
	}
}

function renderConfetti() {
	confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
	for (const p of confettiPieces) {
		p.x += p.velocityX;
		p.y += p.velocityY;
		p.rotation += p.rotationSpeed;
		if (p.y > confettiCanvas.height + 20) {
			p.y = -20; p.x = Math.random() * confettiCanvas.width;
		}
		confettiCtx.save();
		confettiCtx.translate(p.x, p.y);
		confettiCtx.rotate(p.rotation);
		confettiCtx.fillStyle = p.color;
		confettiCtx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
		confettiCtx.restore();
	}
	confettiAnimationId = requestAnimationFrame(renderConfetti);
}

function launchConfetti() {
	resizeCanvas();
	confettiCtx = confettiCanvas.getContext('2d');
	createConfetti();
	if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
	confettiAnimationId = requestAnimationFrame(renderConfetti);
}

function stopConfetti() {
	if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
	confettiAnimationId = null;
	confettiCtx?.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

window.addEventListener('resize', () => {
	if (finalOverlay.classList.contains('show')) {
		resizeCanvas();
	}
});

// Restart game after replay
function restartGame() {
	openedCount = 0;
	// remove messages and balloons
	for (const b of balloons) b.remove();
	balloons = [];
	generateBalloons();
}

// Initialize
function init() {
	finalTitleName.textContent = PLAYER_NAME;
    audioEl.volume = 0.5;
	generateBalloons();
}

document.addEventListener('DOMContentLoaded', init);


