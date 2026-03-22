document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('expense-input');
    const addButton = document.getElementById('add-btn');
    const list = document.getElementById('expense-list');
    const todaySpentEl = document.getElementById('today-spent');
    const monthSpentEl = document.getElementById('month-spent');
    const budgetLimitEl = document.getElementById('budget-limit-text');
    const budgetProgress = document.getElementById('budget-progress');
    const budgetSpentPercent = document.getElementById('budget-spent-percent');
    const budgetRemainingEl = document.getElementById('budget-remaining');

    let categoryChart = null;

    const icons = {
        food: 'ph ph-pizza',
        transport: 'ph ph-car',
        utilities: 'ph ph-lightning',
        entertainment: 'ph ph-film-slate',
        shopping: 'ph ph-shopping-bag',
        health: 'ph ph-heartbeat',
        other: 'ph ph-coins'
    };

    const initChart = (data) => {
        const ctx = document.getElementById('categoryChart').getContext('2d');
        if (categoryChart) categoryChart.destroy();

        if (Object.keys(data).length === 0) {
            // Handle empty state for chart
            return;
        }

        categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(data).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
                datasets: [{
                    data: Object.values(data),
                    backgroundColor: [
                        '#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#64748b'
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#94a3b8', font: { family: 'Outfit' }, usePointStyle: true }
                    }
                },
                cutout: '70%'
            }
        });
    };

    // Navigation Logic
    const navLinks = document.querySelectorAll('.sidebar nav a');
    const views = document.querySelectorAll('.view-content');
    const viewTitle = document.getElementById('view-title');
    const viewSubtitle = document.getElementById('view-subtitle');

    const viewConfigs = {
        'dashboard': { title: 'Dashboard', subtitle: 'Welcome back, Varun! Here\'s what\'s happening.' },
        'analytics': { title: 'Analytics', subtitle: 'Deep dive into your spending habits and trends.' },
        'budgets': { title: 'Budgets', subtitle: 'Control your spending and set financial goals.' },
        'settings': { title: 'Settings', subtitle: 'Manage your account preferences and data.' }
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = link.textContent.trim().toLowerCase();
            
            // Update UI
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            views.forEach(v => v.classList.remove('active'));
            document.getElementById(`view-${viewId}`).classList.add('active');

            // Update Titles
            const config = viewConfigs[viewId];
            if (config) {
                viewTitle.innerText = config.title;
                viewSubtitle.innerText = config.subtitle;
            }

            // Specific View Refresh
            if (viewId === 'analytics') updateAnalytics();
            if (viewId === 'budgets') loadBudgets();
        });
    });

    const updateAnalytics = async () => {
        const statsRes = await fetch('/api/stats');
        const stats = await statsRes.json();
        
        // Update Stats
        const topCat = Object.entries(stats.categories).sort((a,b) => b[1] - a[1])[0];
        document.getElementById('top-category-name').innerText = topCat ? topCat[0].charAt(0).toUpperCase() + topCat[0].slice(1) : 'None';
        document.getElementById('daily-avg-value').innerText = `$${(stats.month / 30).toFixed(2)}`;

        // Trends Chart (Simulated for demo)
        const ctx = document.getElementById('trendsChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Spending',
                    data: [stats.month * 0.2, stats.month * 0.3, stats.month * 0.25, stats.month * 0.25],
                    borderColor: '#8b5cf6',
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(139, 92, 246, 0.1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });
    };

    const loadBudgets = async () => {
        const res = await fetch('/api/budget');
        const data = await res.json();
        document.getElementById('monthly-budget-input').value = data.monthly;
        document.getElementById('daily-budget-input').value = data.daily;
    };

    document.getElementById('save-budget-btn').addEventListener('click', async () => {
        const monthly = document.getElementById('monthly-budget-input').value;
        const daily = document.getElementById('daily-budget-input').value;
        
        await fetch('/api/budget', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ monthly: parseInt(monthly), daily: parseInt(daily) })
        });
        
        alert('Budgets updated successfully!');
        updateUI();
    });

    // Settings Logic
    const loadSettings = async () => {
        const res = await fetch('/api/settings');
        const settings = await res.json();
        
        document.getElementById('user-name-input').value = settings.name;
        document.getElementById('currency-select').value = settings.currency;
        document.querySelector(`.theme-btn[data-theme="${settings.theme}"]`).click();
        
        // Apply globals
        document.querySelector('.sidebar .name').innerText = settings.name;
        document.querySelector('.sidebar .avatar').innerText = settings.name.charAt(0);
        window.userCurrency = settings.currency;
        updateUI();
    };

    document.getElementById('save-settings-btn').addEventListener('click', async () => {
        const name = document.getElementById('user-name-input').value;
        const currency = document.getElementById('currency-select').value;
        const theme = document.querySelector('.theme-btn.active').dataset.theme;
        
        await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, currency, theme })
        });
        
        alert('Settings saved!');
        loadSettings();
    });

    // Theme Toggle
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const theme = btn.dataset.theme;
            if (theme === 'light') {
                document.body.classList.add('light-mode');
            } else {
                document.body.classList.remove('light-mode');
            }
        });
    });

    // Reset Data
    document.getElementById('reset-data-btn').addEventListener('click', async () => {
        if (confirm('Are you absolutely sure? This will delete all your transactions!')) {
            await fetch('/api/reset', { method: 'POST' });
            updateUI();
        }
    });

    const updateUI = async () => {
        const [expensesRes, statsRes, budgetRes, settingsRes] = await Promise.all([
            fetch('/api/expenses'),
            fetch('/api/stats'),
            fetch('/api/budget'),
            fetch('/api/settings')
        ]);

        const expenses = await expensesRes.json();
        const stats = await statsRes.json();
        const budget = await budgetRes.json();
        const settings = await settingsRes.json();
        
        const currency = settings.currency || '$';

        // Render Expenses
        if (expenses.length === 0) {
            list.innerHTML = '<div class="empty-state">No transactions yet.</div>';
        } else {
            list.innerHTML = expenses.slice(0, 5).map(e => `
                <div class="expense-item">
                    <div class="item-icon">
                        <i class="${icons[e.category] || icons.other}"></i>
                    </div>
                    <div class="item-details">
                        <span class="title">${e.text}</span>
                        <div class="meta">
                            <span class="category">${e.category}</span>
                            <span class="time">${e.date}</span>
                        </div>
                    </div>
                    <div class="item-amount">-${currency}${e.amount.toFixed(2)}</div>
                </div>
            `).join('');
        }

        // Update Stats
        todaySpentEl.innerText = `${currency}${stats.today.toFixed(2)}`;
        monthSpentEl.innerText = `${currency}${stats.month.toFixed(2)}`;

        // Update Budget
        const monthlyLimit = budget.monthly;
        const spent = stats.month;
        const percent = Math.min((spent / monthlyLimit) * 100, 100);
        const remaining = Math.max(monthlyLimit - spent, 0);

        budgetLimitEl.innerText = `${currency}${monthlyLimit.toLocaleString()}`;
        budgetProgress.style.width = `${percent}%`;
        budgetSpentPercent.innerText = `${Math.round(percent)}% used`;
        budgetRemainingEl.innerText = `${currency}${remaining.toLocaleString()} left`;

        if (percent > 90) budgetProgress.style.background = 'var(--warning)';
        if (percent >= 100) budgetProgress.style.background = '#ef4444';

        // Update Chart
        initChart(stats.categories);
    };

    const addExpense = async () => {
        const text = input.value.trim();
        if (!text) return;

        input.value = '';
        input.disabled = true;
        addButton.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i>';

        try {
            const response = await fetch('/api/expenses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            
            if (response.ok) {
                await updateUI();
            }
        } catch (err) {
            console.error('Failed to add expense:', err);
        } finally {
            input.disabled = false;
            addButton.innerHTML = '<i class="ph ph-plus-bold"></i>';
            input.focus();
        }
    };

    addButton.addEventListener('click', addExpense);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addExpense();
    });

    // Initial Load
    loadSettings();
});
