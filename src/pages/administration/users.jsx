import React from "react";
import PageHeader from "../../layout/PageHeader.jsx";

export default function UsersPage() {
  return (
    <>
      <PageHeader title="Users" />
      <section className="card">
        <p className="card-body mb-0 text-body-secondary">User account management can be connected here.</p>
      </section>
    </>
  );
}
