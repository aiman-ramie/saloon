import React from "react";

const colorFields = [
  { key: "primary", label: "Primary color", hint: "Buttons, links and selected items." },
  { key: "sidebar", label: "Sidebar", hint: "Navigation panel background." },
  { key: "background", label: "Page background", hint: "Main workspace canvas." },
  { key: "surface", label: "Cards and forms", hint: "Cards, fields and content surfaces." },
  { key: "surfaceAlt", label: "Highlight surface", hint: "Section headers and soft highlights." },
  { key: "text", label: "Main text", hint: "Headings and regular text." },
  { key: "muted", label: "Secondary text", hint: "Descriptions and helper text." },
  { key: "border", label: "Borders", hint: "Card and control outlines." },
];

export default function SalonThemeColorFields({ colors, onChange, idPrefix = "salon-theme", disabled = false }) {
  return (
    <div className="salon-theme-color-grid">
      {colorFields.map((field) => {
        const id = `${idPrefix}-${field.key}`;
        return (
          <label className="salon-theme-color-field" htmlFor={id} key={field.key}>
            <span>{field.label}</span>
            <span className="salon-theme-color-control">
              <input id={id} type="color" value={colors[field.key]} disabled={disabled}
                aria-describedby={`${id}-hint`}
                onChange={(event) => onChange(field.key, event.target.value)} />
              <output htmlFor={id}>{colors[field.key].toUpperCase()}</output>
            </span>
            <small id={`${id}-hint`}>{field.hint}</small>
          </label>
        );
      })}
    </div>
  );
}
