export function formatSuperAdminDate(dateString) {
  if (!dateString) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" })
    .format(new Date(`${dateString}T12:00:00`));
}

