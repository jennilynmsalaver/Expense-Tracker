import React, { useState, useEffect } from "react";
import "./App.css";

import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";

import { Pie, Bar } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const categories = ["Food", "Transport", "Entertainment", "Bills", "Other"];
const colors = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function BudgetPlanner() {
  const today = new Date();

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [day, setDay] = useState(null);

  const [expenses, setExpenses] = useState({});
  const [editingIndex, setEditingIndex] = useState(null);

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState("Food");

  const [filterCategory, setFilterCategory] = useState("All");
  const [anim, setAnim] = useState("");

  const key = `${year}-${month}-${day}`;

  useEffect(() => {
    setEditingIndex(null);
    setAmount("");
    setNote("");
  }, [day]);

  const addExpense = () => {
    if (!day || !amount || !note) return;

    const dayExpenses = expenses[key] || [];
    const updated =
      editingIndex !== null
        ? dayExpenses.map((e, i) =>
            i === editingIndex ? { amount: +amount, note, category } : e
          )
        : [...dayExpenses, { amount: +amount, note, category }];

    setExpenses({ ...expenses, [key]: updated });
    setAmount("");
    setNote("");
    setEditingIndex(null);
  };

  const deleteExpense = (index) => {
    setExpenses({
      ...expenses,
      [key]: expenses[key].filter((_, i) => i !== index)
    });
  };

  const editExpense = (expense, index) => {
    setAmount(expense.amount);
    setNote(expense.note);
    setCategory(expense.category);
    setEditingIndex(index);
  };

  const formatPeso = (value) =>
    "₱" +
    Number(value).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const categoryTotals = categories.map(cat =>
    Object.entries(expenses)
      .filter(([k]) => Number(k.split("-")[0]) === year)
      .flatMap(([_, arr]) => arr)
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0)
  );

  const categoryChart = {
    labels: categories,
    datasets: [{ data: categoryTotals, backgroundColor: colors }]
  };

  const changeMonth = (dir) => {
    setAnim(dir === 1 ? "slide-left" : "slide-right");

    setTimeout(() => {
      let newMonth = month + dir;
      let newYear = year;

      if (newMonth < 0) {
        newMonth = 11;
        newYear -= 1;
      } else if (newMonth > 11) {
        newMonth = 0;
        newYear += 1;
      }

      setMonth(newMonth);
      setYear(newYear);
      setDay(null);
      setAnim("");
    }, 300);
  };

  const monthlyDataByCategory = categories.map(() => Array(12).fill(0));
  Object.entries(expenses).forEach(([k, items]) => {
    const [y, m] = k.split("-").map(Number);
    if (y === year) {
      items.forEach(e => {
        const idx = categories.indexOf(e.category);
        monthlyDataByCategory[idx][m] += e.amount;
      });
    }
  });

  const monthlyChart = {
    labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    datasets: categories.map((cat, idx) => ({
      label: cat,
      data: monthlyDataByCategory[idx],
      backgroundColor: colors[idx]
    }))
  };

  const getDaySummary = (y, m, d) => {
    const dayKey = `${y}-${m}-${d}`;
    const items = expenses[dayKey];
    if (!items || items.length === 0) return null;

    // group by category
    const byCategory = {};
    items.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });

    return { items, byCategory };
  };

  return (
    <div className="planner">
      <header>
        <h1>EXPENSE TRACKER</h1>
      </header>

      <div className="month-bar">
        <button className="month-btn prev" onClick={() => changeMonth(-1)}>◀</button>
        <h2>{new Date(year, month).toLocaleString("default",{month:"long"})} {year}</h2>
        <button className="month-btn next" onClick={() => changeMonth(1)}>▶</button>
      </div>

      <div className={`calendar ${anim}`}>
        {[...Array(daysInMonth(year, month))].map((_, i) => {
          const dayNumber = i + 1;
          const summary = getDaySummary(year, month, dayNumber);

          return (
            <button
              key={i}
              className={`day ${day === dayNumber ? "active" : ""} ${
                dayNumber === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear()
                  ? "today"
                  : ""
              }`}
              onClick={() => setDay(dayNumber)}
            >
              {dayNumber}

              {/* Dots: 1 dot per expense */}
              {summary && summary.items.map((e, idx) => (
                <span
                  key={idx}
                  className="dot"
                  style={{ backgroundColor: colors[categories.indexOf(e.category)] }}
                />
              ))}

              {/* Hover summary */}
              {summary && (
                <div className="tooltip">
                  {Object.entries(summary.byCategory).map(([cat, amt]) => (
                    <div key={cat}>
                      <strong>{cat}</strong>: {formatPeso(amt)}
                    </div>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="card">
        <h3>{editingIndex !== null ? "Edit Expense" : "Add Expense"}</h3>
        <div className="input">
          <input
            type="number"
            placeholder="Amount (₱)"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
          <input
            placeholder="Description"
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <button onClick={addExpense}>
          {editingIndex !== null ? "Update" : "Add"}
        </button>
      </div>

      {day && expenses[key] && (
        <div className="card">
          <h3>🧾 Expenses for {month + 1}/{day}/{year}</h3>
          {expenses[key]
            .filter(e => filterCategory === "All" || e.category === filterCategory)
            .map((e, i) => (
              <div className="expense-item" key={i}>
                <div>
                  <strong style={{ color: colors[categories.indexOf(e.category)] }}>
                    {formatPeso(e.amount)}
                  </strong>{" "}
                  {e.note} <span className="tag">{e.category}</span>
                </div>
                <div className="actions">
                  <button onClick={() => editExpense(e, i)}>Edit</button>
                  <button onClick={() => deleteExpense(i)}>Delete</button>
                </div>
              </div>
          ))}

        </div>
      )}

      <div className="card">
        <h3>📊 Monthly Spending (Stacked by Category)</h3>
        <Bar data={monthlyChart} options={{ responsive: true, plugins: { legend: { position: "bottom" }}}} />
      </div>

      <div className="card">
        <h3>📂 Yearly Category Breakdown</h3>
        <Pie data={categoryChart} />
      </div>

      <footer className="footer">
        © 2026 All rights reserved by Jennilyn Salaver
      </footer>


    </div>
  );
}
