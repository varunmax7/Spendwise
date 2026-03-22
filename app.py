from flask import Flask, render_template, request, jsonify
import re
from datetime import datetime
import json
import os

app = Flask(__name__)

# Simple persistence
DATA_FILE = 'expenses.json'
BUDGET_FILE = 'budget.json'
SETTINGS_FILE = 'settings.json'

def load_data(file, default):
    if os.path.exists(file):
        with open(file, 'r') as f:
            try:
                return json.load(f)
            except:
                return default
    return default

def save_data(file, data):
    with open(file, 'w') as f:
        json.dump(data, f)

# API Endpoints
@app.route('/api/settings', methods=['GET', 'POST'])
def handle_settings():
    if request.method == 'POST':
        data = request.json
        save_data(SETTINGS_FILE, data)
        return jsonify(data)
    
    return jsonify(load_data(SETTINGS_FILE, {
        "name": "Varun",
        "currency": "$",
        "theme": "dark"
    }))

@app.route('/api/reset', methods=['POST'])
def reset_data():
    save_data(DATA_FILE, [])
    return jsonify({'success': True})

def parse_expense_text(text):
    """
    Enhanced parsing logic for more natural language support.
    """
    # Extract amount (handles commas like 1,000 and decimals)
    amount_str = re.search(r'(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)', text)
    amount = float(amount_str.group(1).replace(',', '')) if amount_str else 0.0
    
    # Expanded categories
    categories = {
        'food': ['pizza', 'coffee', 'dinner', 'lunch', 'breakfast', 'grocery', 'restaurant', 'burger', 'starbucks', 'mcdonalds', 'food', 'snack'],
        'transport': ['fuel', 'petrol', 'uber', 'bus', 'train', 'taxi', 'parking', 'gas', 'commute', 'flight'],
        'utilities': ['rent', 'electricity', 'water', 'internet', 'bill', 'phone', 'subscription', 'insurance', 'maintenance'],
        'entertainment': ['movie', 'game', 'netflix', 'concerto', 'party', 'cinema', 'book', 'hobby', 'spotify'],
        'shopping': ['amazon', 'clothes', 'shoes', 'electronics', 'gift', 'gadget', 'mall'],
        'health': ['gym', 'doctor', 'medicine', 'pharmacy', 'health', 'fitness', 'workout']
    }
    
    detected_category = 'other'
    lowercase_text = text.lower()
    for cat, keywords in categories.items():
        if any(kw in lowercase_text for kw in keywords):
            detected_category = cat
            break
            
    return {
        'id': int(datetime.now().timestamp() * 1000),
        'text': text,
        'amount': amount,
        'category': detected_category,
        'date': datetime.now().strftime('%Y-%m-%d %H:%M'),
        'timestamp': datetime.now().isoformat()
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/expenses', methods=['GET'])
def get_expenses():
    return jsonify(load_data(DATA_FILE, []))

@app.route('/api/expenses', methods=['POST'])
def add_expense():
    data = request.json
    raw_text = data.get('text', '')
    
    if not raw_text:
        return jsonify({'error': 'No text provided'}), 400
        
    expense = parse_expense_text(raw_text)
    
    expenses = load_data(DATA_FILE, [])
    expenses.insert(0, expense)
    save_data(DATA_FILE, expenses)
    
    return jsonify(expense)

@app.route('/api/budget', methods=['GET', 'POST'])
def handle_budget():
    if request.method == 'POST':
        data = request.json
        save_data(BUDGET_FILE, data)
        return jsonify(data)
    
    return jsonify(load_data(BUDGET_FILE, {"monthly": 2000, "daily": 50}))

@app.route('/api/expenses/<int:expense_id>', methods=['DELETE'])
def delete_expense(expense_id):
    expenses = load_data(DATA_FILE, [])
    expenses = [e for e in expenses if e['id'] != expense_id]
    save_data(DATA_FILE, expenses)
    return jsonify({'success': True})

@app.route('/api/stats', methods=['GET'])
def get_stats():
    expenses = load_data(DATA_FILE, [])
    now = datetime.now()
    
    today_total = sum(e['amount'] for e in expenses if e['date'].startswith(now.strftime('%Y-%m-%d')))
    month_total = sum(e['amount'] for e in expenses if e['date'].startswith(now.strftime('%Y-%m')))
    
    category_totals = {}
    for e in expenses:
        cat = e['category']
        category_totals[cat] = category_totals.get(cat, 0) + e['amount']
        
    return jsonify({
        'today': today_total,
        'month': month_total,
        'categories': category_totals,
        'count': len(expenses)
    })

if __name__ == '__main__':
    # Use a different port if 5001 is busy, but matching user's original if possible.
    # The user was running on port 5001 in the terminal metadata.
    app.run(debug=True, port=5001)
