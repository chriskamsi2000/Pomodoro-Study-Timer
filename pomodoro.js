// Pomodoro Timer Variables
let pomodoroTime = 25 * 60; // 25 minutes in seconds
let breakTime = 5 * 60; // 5 minutes in seconds
let currentTime = pomodoroTime;
let isRunning = false;
let isWorkSession = true;
let intervalId;

// Exam Countdown Variables
let examDate = null;
let countdownIntervalId;

// DOM Elements
const pomodoroTimerDisplay = document.getElementById('pomodoro-timer');
const modeDisplay = document.getElementById('mode');
const startPauseBtn = document.getElementById('start-pause');
const resetBtn = document.getElementById('reset');
const progressBar = document.getElementById('progress');
const examDateInput = document.getElementById('exam-date');
const setExamBtn = document.getElementById('set-exam');
const countdownDisplay = document.getElementById('countdown');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadExamDate();
    updateDisplay();
    updateCountdown();
});

// Pomodoro Timer Functions
function updateDisplay() {
    const minutes = Math.floor(currentTime / 60);
    const seconds = currentTime % 60;
    pomodoroTimerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    const totalTime = isWorkSession ? pomodoroTime : breakTime;
    const progress = ((totalTime - currentTime) / totalTime) * 100;
    progressBar.style.width = `${progress}%`;
}

function toggleTimer() {
    if (isRunning) {
        pauseTimer();
    } else {
        startTimer();
    }
}

function startTimer() {
    isRunning = true;
    startPauseBtn.textContent = 'Pause';
    intervalId = setInterval(() => {
        currentTime--;
        updateDisplay();

        if (currentTime <= 0) {
            switchSession();
        }
    }, 1000);
}

function pauseTimer() {
    isRunning = false;
    startPauseBtn.textContent = 'Start';
    clearInterval(intervalId);
}

function resetTimer() {
    pauseTimer();
    isWorkSession = true;
    currentTime = pomodoroTime;
    modeDisplay.textContent = 'Work Session';
    updateDisplay();
}

function playBeep() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(800, audioContext.currentTime); // 800 Hz
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Audio not supported');
    }
}

function switchSession() {
    isWorkSession = !isWorkSession;
    currentTime = isWorkSession ? pomodoroTime : breakTime;
    modeDisplay.textContent = isWorkSession ? 'Work Session' : 'Break Time';
    updateDisplay();

    // Play sound when timer is up
    playBeep();

    // Optional: Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(isWorkSession ? 'Work Session Started' : 'Break Time Started');
    }
}

// Exam Countdown Functions
function setExamDate() {
    const selectedDate = new Date(examDateInput.value);
    if (selectedDate > new Date()) {
        examDate = selectedDate;
        localStorage.setItem('examDate', examDate.toISOString());
        updateCountdown();

        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    } else {
        alert('Please select a future date and time.');
    }
}

function loadExamDate() {
    const savedDate = localStorage.getItem('examDate');
    if (savedDate) {
        examDate = new Date(savedDate);
        examDateInput.value = examDate.toISOString().slice(0, 16);
    }
}

function updateCountdown() {
    if (!examDate) return;

    const now = new Date();
    const timeLeft = examDate - now;

    if (timeLeft <= 0) {
        countdownDisplay.textContent = 'Exam time!';
        playBeep(); // Play sound when exam time arrives
        clearInterval(countdownIntervalId);
        return;
    }

    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    countdownDisplay.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

// Event Listeners
startPauseBtn.addEventListener('click', toggleTimer);
resetBtn.addEventListener('click', resetTimer);
setExamBtn.addEventListener('click', setExamDate);

// Start countdown update interval
countdownIntervalId = setInterval(updateCountdown, 1000);