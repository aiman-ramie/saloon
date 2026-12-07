import React, { useRef, useState } from "react";
import { confirmAction } from "../../components/feedback.js";
import SalonIcon from "../../components/SalonIcon.jsx";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { useInventoryData, useInventorySave } from "./inventoryApi";

export default function ServiceCategoryManager({ disabled, onAdd, onRename, onDelete }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("add");
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const { save, pending } = useInventorySave();
  const categories = useInventoryData(open ? "/services/categories" : null);

  function startForm(category = null) {
    setEditing(category);
    setName(category?.name ?? "");
    setTab("add");
  }

  function openManager() {
    startForm();
    setOpen(true);
    dialog.current.showModal();
  }

  function submit(event) {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName || pending) return;
    const path = editing ? `/services/categories/${editing.id}` : "/services/categories";
    void save(editing ? "patch" : "post", path, { name: nextName },
      editing ? "Category renamed." : "Category added.", (saved) => {
        if (editing) onRename(editing.name, saved.name);
        else onAdd(saved.name);
        setName("");
        setEditing(null);
        setTab("all");
      });
  }

  async function remove(category) {
    dialog.current.close();
    const confirmed = await confirmAction({
      title: `Delete “${category.name}”?`,
      message: `${category.service_count} linked service(s) will show Pending category. The services will be kept.`,
      confirmLabel: "Delete category", destructive: true,
    });
    if (!dialog.current) return;
    setOpen(true);
    dialog.current.showModal();
    if (!confirmed) return;
    await save("delete", `/services/categories/${category.id}`, null, "Category deleted.",
      () => onDelete(category.name));
  }

  return (
    <>
      <button className="fd-control fd-primary" type="button" disabled={disabled} onClick={openManager}>
        <SalonIcon name="settings" size={17} />Manage categories
      </button>
      <dialog ref={dialog} className="fd-card si-category-dialog" aria-labelledby="service-categories-title"
        onClose={() => { if (!dialog.current?.open) setOpen(false); }}>
        <header className="fd-card-heading">
          <h2 id="service-categories-title">Service categories</h2>
          <button className="fd-control fd-icon-control" type="button" aria-label="Close categories"
            onClick={() => dialog.current.close()}><SalonIcon name="close" size={17} /></button>
        </header>
        <div className="si-category-tabs" role="group" aria-label="Category options">
          <button className={`fd-control${tab === "add" ? " fd-primary" : ""}`} type="button"
            aria-pressed={tab === "add"} disabled={pending} onClick={() => startForm()}>Add category</button>
          <button className={`fd-control${tab === "all" ? " fd-primary" : ""}`} type="button"
            aria-pressed={tab === "all"} disabled={pending} onClick={() => setTab("all")}>All categories</button>
        </div>
        {tab === "add" ? (
          <form onSubmit={submit} autoComplete="off">
            <div className="fd-field floating-field">
              <label htmlFor="new-service-category">{editing ? "Rename category" : "Category name"}</label>
              <input className="fd-input" id="new-service-category" value={name} maxLength={120}
                placeholder=" " onChange={(event) => setName(event.target.value)} required />
            </div>
            <div className="fd-form-actions">
              <button className="fd-control fd-primary" type="submit" disabled={pending || !name.trim()}>
                {editing ? "Save name" : "Add category"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <SettingsLoad result={categories} compact />
            <div className="table-responsive">
              <table className="table align-middle mb-0 fd-table">
                <thead><tr><th>Category name</th><th>Service count</th><th>Actions</th></tr></thead>
                <tbody>
                  {categories.data?.map((category) => (
                    <tr key={category.id}>
                      <td>{category.name}</td><td>{category.service_count}</td>
                      <td><div className="si-category-actions">
                        <button className="fd-control fd-icon-control" type="button" disabled={pending}
                          aria-label={`Rename ${category.name}`} title="Rename" onClick={() => startForm(category)}>
                          <SalonIcon name="edit" size={17} />
                        </button>
                        <button className="fd-control fd-icon-control" type="button" disabled={pending}
                          aria-label={`Delete ${category.name}`} title="Delete" onClick={() => void remove(category)}>
                          <SalonIcon name="close" size={17} />
                        </button>
                      </div></td>
                    </tr>
                  ))}
                  {categories.data?.length === 0 && <tr><td colSpan={3}>No categories yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
