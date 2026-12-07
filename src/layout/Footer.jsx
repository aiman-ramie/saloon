import React from "react";

export default function Footer({ salonName, accountName, role, showShortcut }) {
  return (
    <footer className="fd-status-bar">
      <span className="fd-status-item fd-status-active">Session active</span>
      <span className="fd-status-item">{salonName || "SalonOS"}</span>
      <span className="fd-status-item">Logged in: {accountName || "User"}</span>
      <span className="fd-status-item">Role: {role}</span>
      {showShortcut && <span className="fd-status-shortcut"><kbd>Ctrl</kbd> + <kbd>B</kbd> Toggle sidebar</span>}
    </footer>
  );
}
