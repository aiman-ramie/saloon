import React, { Children, cloneElement, useLayoutEffect, useRef } from "react";
import DetailExports from "./DetailExports.jsx";

export default function DetailTable({ title, result, brand, className, wrapClassName = "table-responsive", toolbar, children }) {
  const table = useRef(null);
  const bodyHeight = useRef(0);
  const columnWidths = useRef([]);
  const loading = Boolean(result?.loading || result?.refreshing);
  const updating = Boolean(result?.filtering && !loading && !result?.error);
  const error = result?.error;
  const sections = Children.toArray(children);
  const header = sections.find((section) => section.type === "thead");
  const columnCount = Children.toArray(header?.props.children)
    .map((row) => Children.count(row.props.children))
    .reduce((maximum, count) => Math.max(maximum, count), 1);

  useLayoutEffect(() => {
    const rendered = table.current;
    if (loading || error || !rendered?.tBodies[0]) return;
    bodyHeight.current = rendered.tBodies[0].offsetHeight;
    const width = rendered.offsetWidth;
    if (width > 0) {
      columnWidths.current = Array.from(rendered.tHead?.rows[0]?.cells ?? [],
        (cell) => cell.offsetWidth / width * 100);
    }
  });

  const exports = (
    <div className="fd-table-download-controls">
      <DetailExports title={title} brand={brand} table={table}
        disabled={Boolean(loading || updating || result?.searching || error)} />
      {updating && <span className="fd-table-filter-progress" role="status">
        <span className="salon-page-loader" aria-hidden="true" />Updating results…
      </span>}
    </div>
  );
  return (
    <>
      {toolbar ? toolbar(exports) : <div className="fd-toolbar fd-table-export-toolbar">{exports}</div>}
      <div className={wrapClassName}>
        <table className={className} ref={table} aria-busy={loading || updating || Boolean(result?.searching)}>
          {loading && columnWidths.current.length === columnCount && (
            <colgroup>{columnWidths.current.map((width, index) => <col key={index} style={{ width: `${width}%` }} />)}</colgroup>
          )}
          {sections.map((section) => {
            if (section.type !== "tbody") return section;
            if (updating) return cloneElement(section, { inert: "", className: [section.props.className, "fd-table-rows-updating"].filter(Boolean).join(" ") });
            if (!loading && !error) return section;
            return (
              <tbody key={section.key}>
                <tr>
                  <td colSpan={columnCount} className="fd-table-loading-cell"
                    style={{ height: Math.max(bodyHeight.current, 92) }}>
                    {loading ? <span className="salon-page-loader" role="status" aria-label="Loading table rows" />
                      : <span role="alert">{error}</span>}
                  </td>
                </tr>
              </tbody>
            );
          })}
        </table>
      </div>
    </>
  );
}
