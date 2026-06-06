const STORAGE_KEY = 'expense_tracker_expenses';

let expenses = [];
let searchTerm = '';
let categoryFilter = 'All';
let sortBy = 'date-desc';

const form = document.getElementById('expenseForm');
const descInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const totalEl = document.getElementById('totalAmount');
const listEl = document.getElementById('expensesList');
const searchInput = document.getElementById('searchInput');
const categoryFilterEl = document.getElementById('categoryFilter');
const sortByEl = document.getElementById('sortBy');

function loadExpenses() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      expenses = JSON.parse(stored);
    } catch {
      expenses = [];
    }
  }
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function getFilteredExpenses() {
  let result = [...expenses];

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    result = result.filter(
      (e) =>
        e.description.toLowerCase().includes(term) ||
        e.category.toLowerCase().includes(term)
    );
  }

  if (categoryFilter !== 'All') {
    result = result.filter((e) => e.category === categoryFilter);
  }

  const [field, dir] = sortBy.split('-');
  result.sort((a, b) => {
    let cmp;
    if (field === 'date') {
      cmp = a.date.localeCompare(b.date);
    } else {
      cmp = a.amount - b.amount;
    }
    return dir === 'desc' ? -cmp : cmp;
  });

  return result;
}

function getTotal() {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

function render() {
  const filtered = getFilteredExpenses();
  const total = getTotal();

  totalEl.textContent = `₦${total.toFixed(2)}`;

  if (filtered.length === 0) {
    listEl.innerHTML =
      '<p class="empty-state">No expenses found.</p>';
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (expense) => `
        <div class="expense-card" data-id="${expense.id}">
          <div class="expense-info">
            <span class="category-badge ${expense.category}">${expense.category}</span>
            <div class="expense-details">
              <div class="expense-description">${escapeHtml(expense.description)}</div>
              <div class="expense-date">${formatDate(expense.date)}</div>
            </div>
          </div>
          <div class="expense-amount">₦${expense.amount.toFixed(2)}</div>
          <div class="expense-actions">
            <button class="btn btn-danger delete-btn" data-id="${expense.id}">Delete</button>
          </div>
        </div>
      `
    )
    .join('');

  document.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      deleteExpense(id);
    });
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function addExpense(description, amount, category, date) {
  const expense = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    description: description.trim(),
    amount: amount,
    category: category,
    date: date,
  };

  expenses.push(expense);
  saveExpenses();
  render();
}

function deleteExpense(id) {
  expenses = expenses.filter((e) => e.id !== id);
  saveExpenses();
  render();
}

function handleFormSubmit(e) {
  e.preventDefault();

  const description = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description || !amount || !category || !date) {
    return;
  }

  addExpense(description, amount, category, date);
  form.reset();
  dateInput.value = '';
  descInput.focus();
}

function init() {
  loadExpenses();

  const today = new Date().toISOString().split('T')[0];
  dateInput.value = today;

  form.addEventListener('submit', handleFormSubmit);

  searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    render();
  });

  categoryFilterEl.addEventListener('change', (e) => {
    categoryFilter = e.target.value;
    render();
  });

  sortByEl.addEventListener('change', (e) => {
    sortBy = e.target.value;
    render();
  });

  render();
}

init();
