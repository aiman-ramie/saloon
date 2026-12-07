import defaultLogo from "../assets/images/salonos-wordmark.png";

const muted = [107, 90, 78];
const plum = [52, 42, 37];
const normalize = (text) => text.trim().replace(/\s+/g, " ");

function readDetail(page) {
  const copy = page.cloneNode(true);
  const fields = page.querySelectorAll("input, textarea, select");
  copy.querySelectorAll("input, textarea, select").forEach((field, index) => {
    const live = fields[index];
    const label = field.closest(".fd-field")?.querySelector("label");
    if (!field.matches("input[type=password], input[type=hidden], input[type=file]")
      && (field.readOnly || field.disabled)) {
      const value = live.tagName === "SELECT" ? live.selectedOptions[0]?.textContent
        : live.type === "checkbox" || live.type === "radio" ? (live.checked ? "Yes" : "No") : live.value;
      field.replaceWith(document.createTextNode(value || "—"));
    } else {
      label?.remove();
      field.remove();
    }
  });
  copy.querySelectorAll(".fd-header, [data-export-omit], [hidden], button, [role=alert], [role=status], [popover], .fd-table-footer, .fd-back-link, .fd-breadcrumb, .sa-breadcrumb, .fd-search, .fd-control, .fd-form-message, .visually-hidden, svg, img")
    .forEach((element) => element.remove());

  const blocks = [];
  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = normalize(node.textContent);
      if (text) blocks.push({ text });
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches("table")) {
      const headings = Array.from(node.tHead?.rows[0]?.cells ?? [], (cell) => normalize(cell.textContent));
      const columns = headings.map((_, index) => index).filter((index) => !/^(actions?|drill to source)$/i.test(headings[index]));
      const rows = Array.from(node.tBodies).flatMap((body) => Array.from(body.rows))
        .filter((row) => row.cells.length === headings.length)
        .map((row) => columns.map((index) => {
          const cell = row.cells[index];
          return normalize(cell.dataset.exportValue ?? cell.textContent);
        }));
      if (columns.length) blocks.push({ heading: columns.map((index) => headings[index]), rows });
    } else if (node.matches("h2, h3, h4")) {
      blocks.push({ text: normalize(node.textContent), title: true });
    } else if (node.matches(".fd-field, .finance-detail-field") || !node.querySelector("div, section, article, table, h2, h3, h4, header, dl, ul, li")) {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      const parts = [];
      while (walker.nextNode()) {
        const text = normalize(walker.currentNode.textContent);
        if (text) parts.push(text);
      }
      if (parts.length) blocks.push({ text: parts.join(" · ") });
    } else {
      node.childNodes.forEach(walk);
    }
  }
  walk(copy);
  return blocks;
}

async function loadLogo(path) {
  const image = new Image();
  async function render(url, fallback) {
    image.src = url;
    await image.decode();
    const scale = Math.min(240 / image.naturalWidth, 100 / image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (fallback) {
      context.fillStyle = "#342A25";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { base64: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height };
  }
  if (path) {
    try {
      return await render(`/storage/${path.split("/").map(encodeURIComponent).join("/")}`, false);
    } catch {
      // Use the app logo when the configured image is unavailable.
    }
  }
  return render(defaultLogo, true);
}

async function excel(blocks) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Details");
  const tables = blocks.filter((block) => block.heading);
  const width = Math.max(0, ...tables.map((table) => table.heading.length));
  for (let column = 1; column <= width; column += 1) sheet.getColumn(column).width = 24;
  for (const table of tables) {
    if (sheet.rowCount) sheet.addRow([]);
    const header = sheet.addRow(table.heading);
    header.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF342A25" } };
      cell.alignment = { wrapText: true };
    });
    for (const values of table.rows) {
      const row = sheet.addRow(values);
      row.alignment = { wrapText: true, vertical: "middle" };
      row.height = Math.max(18, ...values.map((value) => Math.ceil(value.length / 20) * 17));
    }
  }
  return workbook.xlsx.writeBuffer();
}

async function pdf(blocks, title, brand, contacts, logo) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: blocks.some((block) => block.heading?.length > 7) ? "landscape" : "portrait" });
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const margin = 14;
  const logoScale = Math.min(42 / logo.width, 16 / logo.height);
  doc.addImage(logo.base64, "PNG", margin, 12, logo.width * logoScale, logo.height * logoScale);
  doc.setFontSize(15);
  doc.setTextColor(...plum);
  doc.text(doc.splitTextToSize(brand, width - 80), width - margin, 18, { align: "right" });
  doc.setFontSize(9);
  doc.setTextColor(...muted);
  const contactLines = doc.splitTextToSize(contacts.join(" | "), width - 80);
  if (contacts.length) doc.text(contactLines, width - margin, 31, { align: "right" });
  let y = Math.max(41, 35 + contactLines.length * 4);

  function textBlock(text, heading) {
    doc.setFont("helvetica", heading ? "bold" : "normal");
    doc.setFontSize(heading ? 12 : 10);
    doc.setTextColor(...plum);
    for (const line of doc.splitTextToSize(text, width - 2 * margin)) {
      if (y > height - 20) {
        doc.addPage();
        y = 18;
      }
      doc.text(line, margin, y);
      y += 5;
    }
    y += heading ? 2 : 1;
  }

  textBlock(title, true);
  for (const block of blocks) {
    if (block.heading) {
      autoTable(doc, {
        startY: y, head: [block.heading], body: block.rows,
        margin: { top: 15, left: margin, right: margin, bottom: 19 },
        styles: { fontSize: 8, overflow: "linebreak" },
        headStyles: { fillColor: plum },
      });
      y = doc.lastAutoTable.finalY + 8;
    } else if (block.text) textBlock(block.text, block.title);
  }
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(219, 210, 232);
    doc.line(margin, height - 14, width - margin, height - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(doc.splitTextToSize(`${brand} | SalonOS`, width - 55)[0], margin, height - 9);
    doc.text(`${page} / ${pages}`, width - margin, height - 9, { align: "right" });
  }
  return doc.output("arraybuffer");
}

export async function buildDetailExport(format, page, title, details) {
  const blocks = readDetail(page);
  if (format === "xlsx") return excel(blocks);

  const brand = details?.name || "SalonOS";
  const address = [details?.address, details?.city, details?.country].filter(Boolean).join(", ");
  const contacts = [details?.phone, details?.email, address].filter(Boolean);
  const logo = await loadLogo(details?.logo_path);
  return pdf(blocks, title, brand, contacts, logo);
}
