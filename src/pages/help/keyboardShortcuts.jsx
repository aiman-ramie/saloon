import React from "react";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";

const shortcuts = [
  {
    keys: ["Enter"],
    title: "Move to the next field",
    description: "On a text or number field, press Enter to move to the next field.",
  },
  {
    keys: ["Enter"],
    title: "Open a closed dropdown",
    description: "Press Enter while a dropdown is focused to open its options.",
  },
  {
    keys: ["Enter"],
    title: "Select the highlighted option",
    description: "Press Enter again to select the highlighted dropdown option.",
  },
  {
    keys: ["↑", "↓"],
    title: "Navigate dropdown options",
    description: "Use the Up and Down arrow keys to move through an open dropdown.",
  },
  {
    keys: ["Escape"],
    title: "Close a dropdown",
    description: "Press Escape to close an open dropdown without changing its value.",
  },
  {
    keys: ["Tab"],
    title: "Move forward",
    description: "Press Tab to move focus to the next field.",
  },
  {
    keys: ["Shift", "Tab"],
    title: "Move backward",
    description: "Press Shift + Tab to move focus to the previous field.",
  },
  {
    keys: ["Enter"],
    title: "Finish a form",
    description: "On the last field, Enter moves focus to Save. Activate Save to submit.",
  },
  {
    keys: ["Ctrl", "B"],
    title: "Hide or show the sidebar",
    description: "Press Ctrl + B to hide the sidebar; press it again to show it. This shortcut is inactive while editing a field.",
  },
];

export default function KeyboardShortcutsPage() {
  return (
    <div className="help-shortcuts-page">
      <FrontDeskHeader title="Help" />
      <section className="fd-card help-shortcuts-panel" aria-labelledby="help-shortcuts-title">
        <h2 className="help-shortcuts-title" id="help-shortcuts-title">Keyboard Shortcuts</h2>
        <p className="help-shortcuts-intro">
          Use your keyboard to move through form fields and work faster. These shortcuts apply while using SalonOS.
        </p>
        <div className="help-shortcuts-grid">
          {shortcuts.map(({ keys, title, description }) => (
            <article className="help-shortcut-card" key={`${title}-${keys.join("-")}`}>
              <h3>{title}</h3>
              <div className="help-shortcut-content">
                <div className="help-key-combo" aria-label={`Shortcut: ${keys.join(" plus ")}`}>
                  {keys.map((key) => <kbd className="help-keycap" key={key}>{key}</kbd>)}
                </div>
                <span className="help-shortcut-arrow" aria-hidden="true">→</span>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
