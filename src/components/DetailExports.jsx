import React, { useId, useRef, useState } from "react";
import { useSession } from "../pages/auth/session";
import { showToast } from "./feedback.js";
import SalonIcon from "./SalonIcon.jsx";

const formats = {
  xlsx: { label: "Excel", icon: "spreadsheet", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  pdf: { label: "PDF", icon: "receipt", type: "application/pdf" },
};
const accountFiles = new WeakMap();

export default function DetailExports({ title, brand, table, disabled = false }) {
  const control = useRef(null);
  const menu = useRef(null);
  const menuId = useId();
  const busy = useRef(false);
  const guestFiles = useRef(new Map());
  const [pending, setPending] = useState(false);
  const session = useSession();

  function positionMenu(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const height = 94;
    const gap = 6;
    const top = bounds.bottom + gap + height <= window.innerHeight
      ? bounds.bottom + gap : Math.max(gap, bounds.top - height - gap);
    menu.current.style.top = `${top}px`;
    menu.current.style.left = `${Math.max(gap, Math.min(bounds.left, window.innerWidth - 156))}px`;
  }

  async function download(format) {
    if (busy.current || disabled) return;
    const page = table ? table.current?.cloneNode(true) : control.current?.closest(".fd-header")?.parentElement;
    if (!page) return;
    const report = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "salonos-details";
    const name = `${report}.${format}`;
    const { type, label } = formats[format];
    if (session && !accountFiles.has(session)) accountFiles.set(session, new Map());
    const files = session ? accountFiles.get(session) : guestFiles.current;
    const key = JSON.stringify([window.location.pathname, window.location.search, name]);
    menu.current.hidePopover();
    busy.current = true;
    setPending(true);
    try {
      let file = files.get(key);
      if (file && await file.requestPermission({ mode: "readwrite" }) !== "granted") {
        files.delete(key);
        return;
      }
      if (!file && typeof window.showSaveFilePicker === "function") {
        file = await window.showSaveFilePicker({
          suggestedName: name,
          types: [{ description: label, accept: { [type]: [`.${format}`] } }],
        });
      }
      const { buildDetailExport } = await import("./detailExport.js");
      const data = await buildDetailExport(format, page, title, brand ?? session?.salon_brand);
      if (file) {
        const writable = await file.createWritable();
        try {
          await writable.write(data);
          await writable.close();
        } catch (error) {
          await writable.abort().catch(() => {});
          throw error;
        }
        files.set(key, file);
        showToast(`${label} export saved.`);
      } else {
        const url = URL.createObjectURL(new Blob([data], { type }));
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        files.delete(key);
        showToast("Could not save the export. Try again.", "error");
      }
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <div className="fd-detail-exports" ref={control} data-export-omit>
      <button className="fd-control fd-icon-control" type="button" aria-label={`Export ${title}`}
        title="Export" disabled={pending || disabled} popovertarget={menuId} onClick={positionMenu}>
        <SalonIcon name="fileExport" size={18} />
      </button>
      <div className="appointment-row-actions fd-export-menu" id={menuId} ref={menu} popover="auto" aria-label={`Export ${title}`}>
        {Object.entries(formats).filter(([format]) => table || format === "pdf").map(([format, { label, icon }]) => (
          <button key={format} type="button" disabled={pending || disabled} onClick={() => download(format)}>
            <SalonIcon name={icon} size={17} />{label}
          </button>
        ))}
      </div>
    </div>
  );
}
