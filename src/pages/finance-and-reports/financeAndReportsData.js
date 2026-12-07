export function formatMoney(amount, currency, decimals = 2, signDisplay = "auto") {
  if (amount == null || !currency) return "—";
  return new Intl.NumberFormat("en-PK", {
    style: "currency", currency, currencyDisplay: "code", signDisplay,
    minimumFractionDigits: decimals, maximumFractionDigits: decimals,
  }).format(Number(amount));
}

export function formatFinanceDate(date, options = { day: "2-digit", month: "short", year: "numeric" }) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", options).format(new Date(`${date.slice(0, 10)}T12:00:00`));
}

export function financeLabel(value) {
  return value ? value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) : "—";
}

export function financeDailyRow(row) {
  return {
    date: row.business_date, invoiced: Number(row.invoiced_total), collected: Number(row.net_collected),
    expenses: Number(row.finalized_expenses), netInflow: Number(row.net_inflow),
  };
}

export function formatFinanceTimestamp(value) {
  if (!value) return "—";
  const timestamp = new Date(value.replace(" ", "T"));
  return Number.isNaN(timestamp.getTime()) ? "—" : new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  }).format(timestamp);
}

export function formatCashMovement(amount, currency, direction = 1) {
  return formatMoney(amount == null ? null : Number(amount) * direction, currency, 2, "exceptZero");
}
