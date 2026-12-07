import React from "react";
import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <main className="auth-layout d-grid min-vh-100">
      <Outlet />
    </main>
  );
}
