export function formatSettingsDate(dateString) {
  if (!dateString) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" })
    .format(new Date(`${dateString}T12:00:00`));
}

export function formatSettingsTime(timeString) {
  if (!timeString) return "Closed";
  const [hours, minutes] = timeString.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit" })
    .format(new Date(2025, 0, 1, hours, minutes));
}
