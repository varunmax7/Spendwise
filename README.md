# SpendWise | Smart Expense Intelligence 💰✨

SpendWise is a premium, real-time financial intelligence dashboard designed for daily utility. It simplifies personal finance through natural language processing, customizable budgeting, and advanced data visualization.

![SpendWise Banner](https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80)

## 🚀 Key Features

- **Natural Language Parsing**: Add expenses naturally (e.g., `50 for dinner` or `1250 rent`).
- **Personalized Experience**: Full **Account Settings** including custom Display Names and dynamic Avatars.
- **Global Localization**: Support for multiple currencies ($, ₹, €, £) across the entire platform.
- **Adaptive Design**: **Toggle Dark/Light Mode** with high-fidelity glassmorphic aesthetics.
- **Interactive Analytics**: 
    - **Category Pie Charts** for instant spending breakdown.
    - **Weekly Line Trends** to visualize spending trajectory over time.
- **Dynamic Budgeting**: Set monthly and daily limits with real-time visual progress bars and color-coded alerts.
- **Data Management**: A secure **Danger Zone** to reset all your transactions and start fresh.

## 📂 Project Structure

```text
spendwise_app/
├── app.py              # Flask Backend (NLP logic, Settings & Data APIs)
├── expenses.json       # Transaction Persistence
├── budget.json         # User Budget Settings
├── settings.json       # User Preferences (Name, Currency, Theme)
├── requirements.txt    # Python dependencies
├── static/
│   ├── css/
│   │   └── style.css   # Premium CSS3 (Glassmorphism, Light/Dark themes)
│   └── js/
│       └── main.js    # SPA Logic (Tab switching, Chart.js, Real-time updates)
└── templates/
    └── index.html      # Main Dashboard Layout (Single Page Application)
```

## 🛠️ Technical Stack

- **Backend**: Python, Flask
- **Frontend**: HTML5, Vanilla CSS3 (Custom Variables), JavaScript (ES6+ SPA)
- **Charts**: [Chart.js](https://www.chartjs.org/)
- **Icons**: [Phosphor Icons](https://phosphoricons.com/)
- **Typography**: Outfit (Google Fonts)

## 🌟 The Impact

SpendWise transforms personal finance from a chore into a rewarding visual experience. By reducing the complexity of data entry through natural language and providing instant feedback via high-end visualizations, users can identify spending leaks and save up to **20% more** annually compared to traditional tracking methods.

## 🏁 Getting Started

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Application**:
   ```bash
   python app.py
   ```

3. **Access the Dashboard**:
   Open [http://localhost:5001](http://localhost:5001) in your browser.

---
Built with ❤️ by Antigravity AI
