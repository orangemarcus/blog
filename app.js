// Flywheel - Productivity Feedback Loop Engine
// Every hour compounds. Choose wisely.

const STORAGE_KEY = 'flywheel_data';
const MASTERY_HOURS = 10000;

// Icons for habits
const ICONS = {
    code: '</>',
    book: '📚',
    gym: '💪',
    brain: '🧠',
    scroll: '📱',
    game: '🎮',
    tv: '📺'
};

// Motivational quotes
const QUOTES = [
    { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
    { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
    { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
    { text: "Hard choices, easy life. Easy choices, hard life.", author: "Jerzy Gregorek" },
    { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
    { text: "Every action you take is a vote for the type of person you wish to become.", author: "James Clear" },
    { text: "The pain of discipline weighs ounces. The pain of regret weighs tons.", author: "Jim Rohn" },
    { text: "Time is more valuable than money. You can get more money, but you cannot get more time.", author: "Jim Rohn" },
    { text: "Your future self is watching you right now through memories.", author: "Aubrey de Grey" }
];

// Default habits to start with
const DEFAULT_HABITS = {
    investment: [
        { id: 'coding', name: 'Deep Work Coding', icon: 'code', goalHours: 4 },
        { id: 'studying', name: 'WGU Coursework', icon: 'book', goalHours: 2 },
        { id: 'exercise', name: 'Exercise', icon: 'gym', goalHours: 1 }
    ],
    drain: [
        { id: 'reddit', name: 'Reddit', icon: 'scroll', goalHours: 0.5 },
        { id: 'gaming', name: 'Video Games', icon: 'game', goalHours: 1 }
    ]
};

// App State
let appData = {
    habits: { investment: [], drain: [] },
    dailyLogs: {},
    streaks: { current: 0, longest: 0 },
    totalInvested: 0,
    totalWasted: 0,
    credits: 0,
    firstUseDate: null
};

// Initialize App
function init() {
    loadData();
    renderAll();
    setupEventListeners();
    updateDailyQuote();
}

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        appData = JSON.parse(saved);
    } else {
        // First time user - set defaults
        appData.habits = JSON.parse(JSON.stringify(DEFAULT_HABITS));
        appData.firstUseDate = getTodayKey();
        saveData();
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// Get today's date key (YYYY-MM-DD)
function getTodayKey() {
    return new Date().toISOString().split('T')[0];
}

// Get formatted date string
function getFormattedDate() {
    return new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Render all components
function renderAll() {
    renderCoreStats();
    renderRealityCheck();
    renderDate();
    renderHabits();
    renderCalendar();
    renderStreakStats();
    renderSkillBars();
    renderProjections();
    renderWeekChart();
    renderDegreeProgress();
}

// Render core stats in header
function renderCoreStats() {
    const totals = calculateTotals();

    document.getElementById('total-invested').textContent = totals.invested.toFixed(1);
    document.getElementById('total-wasted').textContent = totals.wasted.toFixed(1);
    document.getElementById('current-streak').textContent = calculateCurrentStreak();

    const masteryPercent = Math.min(100, (totals.invested / MASTERY_HOURS) * 100);
    document.getElementById('mastery-percent').textContent = masteryPercent.toFixed(1) + '%';
}

// Calculate total hours
function calculateTotals() {
    let invested = 0;
    let wasted = 0;

    Object.values(appData.dailyLogs).forEach(day => {
        if (day.investment) {
            Object.values(day.investment).forEach(hours => invested += hours);
        }
        if (day.drain) {
            Object.values(day.drain).forEach(hours => wasted += hours);
        }
    });

    return { invested, wasted };
}

// Render reality check section
function renderRealityCheck() {
    const totals = calculateTotals();
    const daysTracked = Object.keys(appData.dailyLogs).length || 1;

    // Calculate weekly averages
    const avgInvestedPerWeek = (totals.invested / daysTracked) * 7;
    const avgWastedPerWeek = (totals.wasted / daysTracked) * 7;

    // Project to age 30 (7 years from 23)
    const yearsToThirty = 7;
    const hoursWastedToThirty = avgWastedPerWeek * 52 * yearsToThirty;
    const hoursInvestedToThirty = avgInvestedPerWeek * 52 * yearsToThirty;

    document.getElementById('waste-projection').textContent =
        `${avgWastedPerWeek.toFixed(0)} hrs/week`;
    document.getElementById('waste-total').textContent =
        `${hoursWastedToThirty.toFixed(0).toLocaleString()} hours`;

    // Calculate time to mastery at current pace
    const weeklyInvestment = avgInvestedPerWeek || 10; // default assumption
    const weeksToMastery = (MASTERY_HOURS - totals.invested) / weeklyInvestment;
    const yearsToMastery = weeksToMastery / 52;

    document.getElementById('mastery-date').textContent =
        `~${yearsToMastery.toFixed(1)} years`;
}

// Render current date
function renderDate() {
    document.getElementById('current-date').textContent = getFormattedDate();
}

// Render habits
function renderHabits() {
    const todayKey = getTodayKey();
    const todayLog = appData.dailyLogs[todayKey] || { investment: {}, drain: {} };

    // Render investment habits
    const investmentContainer = document.getElementById('investment-habits');
    investmentContainer.innerHTML = appData.habits.investment.map(habit => {
        const logged = todayLog.investment?.[habit.id] || 0;
        return createHabitHTML(habit, 'investment', logged);
    }).join('');

    // Render drain habits
    const drainContainer = document.getElementById('drain-habits');
    drainContainer.innerHTML = appData.habits.drain.map(habit => {
        const logged = todayLog.drain?.[habit.id] || 0;
        return createHabitHTML(habit, 'drain', logged);
    }).join('');
}

// Create habit HTML
function createHabitHTML(habit, type, logged) {
    const goalText = type === 'investment'
        ? `Goal: ${habit.goalHours}h`
        : `Limit: ${habit.goalHours}h`;

    const statusClass = type === 'investment'
        ? (logged >= habit.goalHours ? 'complete' : '')
        : (logged > habit.goalHours ? 'exceeded' : '');

    return `
        <div class="habit-item ${type} ${statusClass}" data-habit-id="${habit.id}" data-type="${type}">
            <div class="habit-icon">${ICONS[habit.icon] || '📌'}</div>
            <div class="habit-info">
                <div class="habit-name">${habit.name}</div>
                <div class="habit-progress">${goalText} | Today: ${logged}h</div>
            </div>
            <div class="habit-input">
                <input type="number"
                       value="${logged}"
                       step="0.5"
                       min="0"
                       max="24"
                       data-habit-id="${habit.id}"
                       data-type="${type}">
                <span>hrs</span>
            </div>
            <button class="delete-habit-btn" data-habit-id="${habit.id}" data-type="${type}">×</button>
        </div>
    `;
}

// Render calendar
function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const today = new Date();
    const daysToShow = 35; // 5 weeks

    let html = '';

    // Day headers
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayNames.forEach(day => {
        html += `<div class="calendar-day header">${day}</div>`;
    });

    // Calculate start date (start of the week, 4 weeks ago)
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - today.getDay() - 28);

    for (let i = 0; i < daysToShow; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        const dateKey = date.toISOString().split('T')[0];
        const dayLog = appData.dailyLogs[dateKey];

        let dayClass = 'calendar-day';
        const isToday = dateKey === getTodayKey();
        const isFuture = date > today;

        if (isToday) dayClass += ' today';
        if (isFuture) dayClass += ' future';

        if (dayLog && !isFuture) {
            const invested = Object.values(dayLog.investment || {}).reduce((a, b) => a + b, 0);
            const totalGoal = appData.habits.investment.reduce((a, h) => a + h.goalHours, 0);

            if (invested >= totalGoal * 0.8) {
                dayClass += ' completed';
            } else if (invested > 0) {
                dayClass += ' partial';
            }
        }

        html += `<div class="${dayClass}">${date.getDate()}</div>`;
    }

    calendar.innerHTML = html;
}

// Calculate current streak
function calculateCurrentStreak() {
    let streak = 0;
    const today = new Date();
    const totalGoal = appData.habits.investment.reduce((a, h) => a + h.goalHours, 0) || 1;

    for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateKey = date.toISOString().split('T')[0];
        const dayLog = appData.dailyLogs[dateKey];

        if (dayLog) {
            const invested = Object.values(dayLog.investment || {}).reduce((a, b) => a + b, 0);
            if (invested >= totalGoal * 0.8) {
                streak++;
            } else if (i > 0) { // Allow today to be incomplete
                break;
            }
        } else if (i > 0) {
            break;
        }
    }

    // Update longest streak
    if (streak > appData.streaks.longest) {
        appData.streaks.longest = streak;
        saveData();
    }

    return streak;
}

// Render streak stats
function renderStreakStats() {
    const currentStreak = calculateCurrentStreak();
    document.getElementById('streak-current').textContent = `${currentStreak} days`;
    document.getElementById('streak-longest').textContent = `${appData.streaks.longest} days`;

    // This month
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    let monthDays = 0;
    let monthComplete = 0;
    const totalGoal = appData.habits.investment.reduce((a, h) => a + h.goalHours, 0) || 1;

    for (let d = new Date(monthStart); d <= today; d.setDate(d.getDate() + 1)) {
        monthDays++;
        const dateKey = d.toISOString().split('T')[0];
        const dayLog = appData.dailyLogs[dateKey];
        if (dayLog) {
            const invested = Object.values(dayLog.investment || {}).reduce((a, b) => a + b, 0);
            if (invested >= totalGoal * 0.8) monthComplete++;
        }
    }

    document.getElementById('streak-month').textContent = `${monthComplete}/${monthDays} days`;
}

// Render skill bars
function renderSkillBars() {
    const skillBars = document.getElementById('skill-bars');
    const skillHours = {};

    // Aggregate hours by habit
    Object.values(appData.dailyLogs).forEach(day => {
        if (day.investment) {
            Object.entries(day.investment).forEach(([habitId, hours]) => {
                skillHours[habitId] = (skillHours[habitId] || 0) + hours;
            });
        }
    });

    // Create bars for each investment habit
    let html = '';
    appData.habits.investment.forEach(habit => {
        const hours = skillHours[habit.id] || 0;
        const percent = Math.min(100, (hours / MASTERY_HOURS) * 100);

        html += `
            <div class="skill-bar">
                <div class="skill-bar-header">
                    <span class="skill-bar-name">${ICONS[habit.icon]} ${habit.name}</span>
                    <span class="skill-bar-hours">${hours.toFixed(1)}h / 10,000h</span>
                </div>
                <div class="skill-bar-track">
                    <div class="skill-bar-fill" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
    });

    skillBars.innerHTML = html || '<p style="color: var(--text-muted); text-align: center;">Start logging hours to see your progress!</p>';
}

// Render projections
function renderProjections() {
    const projections = document.getElementById('projections');
    const totals = calculateTotals();
    const daysTracked = Math.max(1, Object.keys(appData.dailyLogs).length);
    const avgPerDay = totals.invested / daysTracked;

    const timeframes = [
        { label: '1 Month', days: 30 },
        { label: '6 Months', days: 180 },
        { label: '1 Year', days: 365 },
        { label: '5 Years', days: 1825 }
    ];

    const getLevel = (hours) => {
        if (hours >= 10000) return 'Master';
        if (hours >= 5000) return 'Expert';
        if (hours >= 1000) return 'Proficient';
        if (hours >= 500) return 'Intermediate';
        if (hours >= 100) return 'Beginner+';
        return 'Starting';
    };

    let html = '';
    timeframes.forEach(tf => {
        const projectedHours = totals.invested + (avgPerDay * tf.days);
        html += `
            <div class="projection-card">
                <div class="timeframe">${tf.label}</div>
                <div class="hours">${projectedHours.toFixed(0)}h</div>
                <div class="level">${getLevel(projectedHours)}</div>
            </div>
        `;
    });

    projections.innerHTML = html;
}

// Render week chart
function renderWeekChart() {
    const weekChart = document.getElementById('week-chart');
    const today = new Date();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    let weekInvested = 0;
    let weekLeaked = 0;
    let maxHours = 1;

    // First pass: find max for scaling
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateKey = date.toISOString().split('T')[0];
        const dayLog = appData.dailyLogs[dateKey];

        if (dayLog) {
            const invested = Object.values(dayLog.investment || {}).reduce((a, b) => a + b, 0);
            const leaked = Object.values(dayLog.drain || {}).reduce((a, b) => a + b, 0);
            maxHours = Math.max(maxHours, invested + leaked);
        }
    }

    let html = '';
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateKey = date.toISOString().split('T')[0];
        const dayLog = appData.dailyLogs[dateKey];

        let invested = 0;
        let leaked = 0;

        if (dayLog) {
            invested = Object.values(dayLog.investment || {}).reduce((a, b) => a + b, 0);
            leaked = Object.values(dayLog.drain || {}).reduce((a, b) => a + b, 0);
            weekInvested += invested;
            weekLeaked += leaked;
        }

        const investedHeight = (invested / maxHours) * 100;
        const leakedHeight = (leaked / maxHours) * 100;

        html += `
            <div class="day-bar">
                <div class="bar-container">
                    <div class="bar-invested" style="height: ${investedHeight}%"></div>
                    <div class="bar-leaked" style="height: ${leakedHeight}%"></div>
                </div>
                <span class="day-label">${dayNames[date.getDay()]}</span>
            </div>
        `;
    }

    weekChart.innerHTML = html;

    // Update summary
    document.getElementById('week-invested').textContent = `${weekInvested.toFixed(1)}h`;
    document.getElementById('week-leaked').textContent = `${weekLeaked.toFixed(1)}h`;

    const net = weekInvested - weekLeaked;
    const netElement = document.getElementById('week-net');
    netElement.textContent = `${net >= 0 ? '+' : ''}${net.toFixed(1)}h`;
    netElement.className = `value ${net >= 0 ? 'positive' : 'negative'}`;
}

// Render degree progress
function renderDegreeProgress() {
    const credits = appData.credits || 0;
    const totalCredits = 120;
    const percent = (credits / totalCredits) * 100;

    document.getElementById('degree-progress').style.width = `${percent}%`;
    document.getElementById('credits-done').textContent = credits;
    document.getElementById('credits-total').textContent = totalCredits;
    document.getElementById('credits-input').value = '';
}

// Update daily quote
function updateDailyQuote() {
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const quote = QUOTES[dayOfYear % QUOTES.length];

    document.getElementById('daily-quote').textContent = `"${quote.text}"`;
    document.querySelector('.quote-section cite').textContent = `— ${quote.author}`;
}

// Setup event listeners
function setupEventListeners() {
    // Habit input changes
    document.addEventListener('change', (e) => {
        if (e.target.matches('.habit-input input')) {
            const habitId = e.target.dataset.habitId;
            const type = e.target.dataset.type;
            const value = parseFloat(e.target.value) || 0;

            logHabitHours(habitId, type, value);
        }
    });

    // Add habit buttons
    document.querySelectorAll('.add-habit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            openHabitModal(type);
        });
    });

    // Delete habit buttons
    document.addEventListener('click', (e) => {
        if (e.target.matches('.delete-habit-btn')) {
            const habitId = e.target.dataset.habitId;
            const type = e.target.dataset.type;
            deleteHabit(habitId, type);
        }
    });

    // Modal
    document.getElementById('cancel-habit').addEventListener('click', closeHabitModal);
    document.getElementById('habit-form').addEventListener('submit', handleAddHabit);
    document.getElementById('habit-modal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeHabitModal();
    });

    // Credits update
    document.getElementById('update-credits').addEventListener('click', () => {
        const input = document.getElementById('credits-input');
        const value = parseInt(input.value);
        if (!isNaN(value) && value >= 0 && value <= 120) {
            appData.credits = value;
            saveData();
            renderDegreeProgress();
        }
    });
}

// Log habit hours
function logHabitHours(habitId, type, hours) {
    const todayKey = getTodayKey();

    if (!appData.dailyLogs[todayKey]) {
        appData.dailyLogs[todayKey] = { investment: {}, drain: {} };
    }

    if (!appData.dailyLogs[todayKey][type]) {
        appData.dailyLogs[todayKey][type] = {};
    }

    appData.dailyLogs[todayKey][type][habitId] = hours;
    saveData();
    renderAll();
}

// Open habit modal
function openHabitModal(type) {
    document.getElementById('habit-type').value = type;
    document.getElementById('modal-title').textContent =
        type === 'investment' ? 'Add Investment Habit' : 'Add Drain to Track';
    document.getElementById('habit-modal').classList.add('active');
}

// Close habit modal
function closeHabitModal() {
    document.getElementById('habit-modal').classList.remove('active');
    document.getElementById('habit-form').reset();
}

// Handle add habit
function handleAddHabit(e) {
    e.preventDefault();

    const name = document.getElementById('habit-name').value;
    const goal = parseFloat(document.getElementById('habit-goal').value);
    const icon = document.getElementById('habit-icon').value;
    const type = document.getElementById('habit-type').value;

    const newHabit = {
        id: name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
        name,
        icon,
        goalHours: goal
    };

    appData.habits[type].push(newHabit);
    saveData();
    closeHabitModal();
    renderAll();
}

// Delete habit
function deleteHabit(habitId, type) {
    if (confirm('Delete this habit? Historical data will be preserved.')) {
        appData.habits[type] = appData.habits[type].filter(h => h.id !== habitId);
        saveData();
        renderAll();
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
