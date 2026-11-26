import "../../styles/pages/finance-and-reports/expenses-register.css";
import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const route = "/finance-and-reports/expenses-register";
export const category = "Finance & Reports";
export const title = "Expenses Register";

const expenseRows = [
  { date: "Jan 30, 2025", expense: "Salon Supplies - Hair Color", category: "Salon Supplies", amount: "PKR 12,200", method: "Cash", status: "Draft", draft: true },
  { date: "Jan 28, 2025", expense: "Electricity Bill", category: "Utilities", amount: "PKR 8,500", method: "Bank Transfer", status: "Finalized", draft: false },
  { date: "Jan 25, 2025", expense: "Staff Salaries (Partial)", category: "Salaries", amount: "PKR 32,000", method: "Bank Transfer", status: "Finalized", draft: false },
  { date: "Jan 18, 2025", expense: "Shop Rent - January", category: "Rent", amount: "PKR 40,000", method: "Bank Transfer", status: "Finalized", draft: false },
  { date: "Jan 10, 2025", expense: "AC Maintenance", category: "Maintenance", amount: "PKR 6,600", method: "Cash", status: "Draft", draft: true },
];

function ExpensesRegister() {
  const navigate = useNavigate();
  const [month, setMonth] = useState("Jan 2025");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [methodFilter, setMethodFilter] = useState("All Payment Methods");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const rows = useMemo(() => expenseRows.filter((row) => {
    const matchesCategory = categoryFilter === "All Categories" || row.category === categoryFilter;
    const matchesMethod = methodFilter === "All Payment Methods" || row.method === methodFilter;
    const matchesStatus = statusFilter === "All Statuses" || row.status === statusFilter;
    const matchesSearch = `${row.expense} ${row.category} ${row.amount}`.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesMethod && matchesStatus && matchesSearch;
  }), [categoryFilter, methodFilter, statusFilter, search]);

  function showNotice(message) {
    setNotice(message);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{category}</div>
          <h1>{title}</h1>
        </div>
      </div>

      <section className="expenses-filter-panel panel">
        <label className="expense-filter">
          <span>Month</span>
          <select value={month} onChange={(event) => setMonth(event.target.value)}>
            <option>Jan 2025</option>
            <option>Dec 2024</option>
            <option>Nov 2024</option>
          </select>
        </label>
        <label className="expense-filter">
          <span>Category</span>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option>All Categories</option>
            <option>Salon Supplies</option>
            <option>Utilities</option>
            <option>Salaries</option>
            <option>Rent</option>
            <option>Maintenance</option>
          </select>
        </label>
        <label className="expense-filter">
          <span>Payment method</span>
          <select value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)}>
            <option>All Payment Methods</option>
            <option>Cash</option>
            <option>Bank Transfer</option>
          </select>
        </label>
        <label className="expense-filter">
          <span>Status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All Statuses</option>
            <option>Draft</option>
            <option>Finalized</option>
          </select>
        </label>
      </section>

      <section className="expenses-summary-row">
        <article className="panel expense-summary-card"><strong>Total Expenses</strong><b>PKR 122,350</b></article>
        <article className="panel expense-summary-card"><strong>Finalized Expenses</strong><b>PKR 110,150</b></article>
        <article className="panel expense-summary-card"><strong>Draft Expenses</strong><b>PKR 12,200</b></article>
        <article className="panel expense-category-chart">
          <div className="expense-chart-heading"><strong>Expenses by Category ({month})</strong></div>
          <div className="expense-bars">
            {[["Rent", 40], ["Utilities", 18], ["Salon Supplies", 15], ["Salaries", 32], ["Maintenance", 7], ["Other", 10]].map(([label, value]) => (
              <div className="expense-bar-column" key={label}>
                <span className="expense-bar-value">{value * 1000 >= 10000 ? value.toLocaleString() : value}</span>
                <div className="expense-bar-track"><span style={{ height: `${Math.max(18, value * 2)}px` }} /></div>
                <small>{label}</small>
              </div>
            ))}
          </div>
        </article>
      </section>

      <div className="expenses-toolbar">
        <button className="button button-primary" type="button" onClick={() => navigate("/finance-and-reports/expense-form")}><Plus size={17} /> Add expense</button>
        <label className="input-search expense-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search expenses..." /></label>
      </div>

      <section className="panel expenses-table-panel">
        <div className="table-wrap">
          <table className="expenses-table">
            <thead>
              <tr>
                {["Date", "Expense", "Category", "Amount", "Payment method", "Status", "Actions"].map((header) => <th key={header}>{header}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.expense}>
                  <td>{row.date}</td>
                  <td><strong>{row.expense}</strong></td>
                  <td>{row.category}</td>
                  <td>{row.amount}</td>
                  <td>{row.method}</td>
                  <td><span className={`expense-status ${row.draft ? "expense-status-draft" : "expense-status-final"}`}>{row.status}</span></td>
                  <td>
                    <div className="expense-actions">
                      <button type="button" onClick={() => navigate("/finance-and-reports/expense-detail")}>View</button>
                      {row.draft && <><button type="button" onClick={() => navigate("/finance-and-reports/expense-correction-form")}>Edit</button><button className="expense-action-primary" type="button" onClick={() => showNotice(`${row.expense} finalized.`)}>Finalize</button><button className="expense-action-danger" type="button" onClick={() => showNotice(`${row.expense} draft deleted.`)}>Delete draft</button></>}
                      {!row.draft && <button type="button" onClick={() => navigate("/finance-and-reports/expense-correction-form")}>Correct amount</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td className="empty-state" colSpan={7}>No expenses match your filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="expenses-pagination">
          <button type="button" disabled>Previous</button>
          <button className="page-current" type="button">1</button>
          <button type="button" onClick={() => showNotice("Page 2 selected.")}>2</button>
          <button type="button" onClick={() => showNotice("Next page selected.")}>Next</button>
        </div>
      </section>

      {notice && <div className="toast" role="status">{notice}<button type="button" onClick={() => setNotice("")}>×</button></div>}
    </>
  );
}

export default ExpensesRegister;
