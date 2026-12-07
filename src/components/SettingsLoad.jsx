import React from "react";

export default function SettingsLoad({ result, compact = false }) {
  if (result.loading) return compact ? <span className="salon-page-loader" role="status" aria-label="Loading data" /> : <p className="p-3" role="status">Loading salon settings…</p>;
  if (result.error) return <p className="fd-form-error" role="alert">{result.error}</p>;
  return null;
}
