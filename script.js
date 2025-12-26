document.addEventListener('DOMContentLoaded', () => {
  const goalTitleInput = document.getElementById('goal-title');
  const goalDeadlineInput = document.getElementById('goal-deadline');
  const addGoalBtn = document.getElementById('add-goal-btn');
  const goalsList = document.getElementById('goals-list');
  const progressPercent = document.getElementById('progress-percent');
  const goalsCount = document.getElementById('goals-count');

  let goals = JSON.parse(localStorage.getItem('goals2026')) || [];

  function saveGoals() {
    localStorage.setItem('goals2026', JSON.stringify(goals));
  }

  function updateProgress() {
    if (goals.length === 0) {
      progressPercent.textContent = '0%';
      goalsCount.textContent = '0';
      return;
    }

    let totalDays = 0;
    let completedDays = 0;

    goals.forEach(goal => {
      if (goal.days) {
        totalDays += goal.days.length;
        completedDays += goal.days.filter(d => d.status === 'done').length;
      }
    });

    const percent = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
    progressPercent.textContent = `${percent}%`;
    goalsCount.textContent = goals.length;
  }

  function generateDays(deadlineStr) {
    const today = new Date();
    const deadline = new Date(deadlineStr);
    const days = [];
    let currentDate = new Date(today);
    currentDate.setHours(0, 0, 0, 0);

    while (currentDate <= deadline) {
      days.push({
        date: formatDate(currentDate),
        status: 'pending'
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return days;
  }

  function formatDate(date) {
    return date.toLocaleDateString('de-DE', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function renderGoals() {
    goalsList.innerHTML = '';
    goals.forEach((goal, index) => {
      const card = document.createElement('div');
      card.className = 'goal-card';

      const header = document.createElement('div');
      header.className = 'goal-header';
      header.innerHTML = `
        <div class="goal-title">${goal.title}</div>
        <button class="delete-goal" data-index="${index}">×</button>
      `;
      card.appendChild(header);

      const today = new Date();
      const deadline = new Date(goal.deadline);
      const daysLeft = Math.max(0, Math.ceil((deadline - today) / (1000 * 60 * 60 * 24)));
      const totalDays = goal.days?.length || 0;
      const doneDays = goal.days?.filter(d => d.status === 'done').length || 0;
      const dailyPercent = totalDays > 0 ? Math.round((doneDays / totalDays) * 100) : 0;

      const meta = document.createElement('div');
      meta.className = 'goal-meta';
      meta.innerHTML = `
        <span>${goal.deadline}</span>
        <span>${daysLeft} Tage übrig</span>
        <span>${dailyPercent}% erledigt</span>
      `;
      card.appendChild(meta);

      const trackerHeader = document.createElement('div');
      trackerHeader.className = 'daily-tracker-header';
      trackerHeader.innerHTML = `
        <h3 style="font-family: 'Inter', sans-serif; font-weight: 600;">Täglicher Fortschritt</h3>
        <button class="toggle-days" data-goal="${index}">▼</button>
      `;
      card.appendChild(trackerHeader);

      const tracker = document.createElement('div');
      tracker.className = 'daily-tracker';
      card.appendChild(tracker);

      if (!goal.days) {
        goal.days = generateDays(goal.deadline);
        saveGoals();
      }

      goal.days.forEach(day => {
        const row = document.createElement('div');
        row.className = `day-row ${day.date === formatDate(today) ? 'today' : ''}`;
        row.innerHTML = `
          <div class="day-date">${day.date}</div>
          <div class="day-actions">
            <div class="action-btn check" data-goal="${index}" data-date="${day.date}"></div>
            <div class="action-btn cross" data-goal="${index}" data-date="${day.date}"></div>
          </div>
        `;

        if (day.status === 'done') {
          row.querySelector('.check').style.backgroundColor = '#2e7d32';
        } else if (day.status === 'missed') {
          row.querySelector('.cross').style.backgroundColor = '#d32f2f';
        }

        tracker.appendChild(row);
      });

      goalsList.appendChild(card);
    });

    updateProgress();
  }

  addGoalBtn.addEventListener('click', () => {
    const title = goalTitleInput.value.trim();
    const deadline = goalDeadlineInput.value;

    if (!title || !deadline) {
      alert('Bitte gib ein Ziel und ein Datum ein!');
      return;
    }

    goals.push({ title, deadline });
    saveGoals();
    renderGoals();

    goalTitleInput.value = '';
    goalDeadlineInput.value = '';
    goalTitleInput.focus();
  });

  goalsList.addEventListener('click', (e) => {
    if (e.target.classList.contains('toggle-days')) {
      const goalIndex = parseInt(e.target.dataset.goal);
      const tracker = goalsList.children[goalIndex].querySelector('.daily-tracker');
      const isVisible = tracker.style.display === 'block';

      document.querySelectorAll('.daily-tracker').forEach(t => t.style.display = 'none');
      document.querySelectorAll('.toggle-days').forEach(btn => btn.textContent = '▼');

      if (!isVisible) {
        tracker.style.display = 'block';
        e.target.textContent = '▲';
      }
    }

    if (e.target.classList.contains('delete-goal')) {
      const index = parseInt(e.target.dataset.index);
      goals.splice(index, 1);
      saveGoals();
      renderGoals();
    }

    if (e.target.classList.contains('action-btn')) {
      const goalIndex = parseInt(e.target.dataset.goal);
      const date = e.target.dataset.date;
      const goal = goals[goalIndex];
      const day = goal.days.find(d => d.date === date);

      let quote = '';
      if (e.target.classList.contains('check')) {
        day.status = 'done';
        quote = 'الشهوة متعة مؤقتة… بس العاقبة أجمل';
      } else if (e.target.classList.contains('cross')) {
        day.status = 'missed';
        quote = 'إِنَّمَا الْحَيَاةُ الدُّنْيَا لَعِبٌ وَلَهْوٌ';
      }

      saveGoals();
      renderGoals();

      showQuote(quote);
    }
  });

  function showQuote(text) {
    const existing = document.querySelector('.quote-notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = 'quote-notification';
    notification.textContent = text;
    notification.dir = 'rtl';
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 400);
    }, 3000);
  }

  renderGoals();
});