import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "./components/AppShell.jsx";

const screenModules = Object.values(
  import.meta.glob("./pages/**/*.jsx", { eager: true }),
);

const screenRoutes = screenModules.map(({ route, default: Page }) => ({
  path: route,
  element: route === "/login" ? <Page /> : <AppShell><Page /></AppShell>,
}));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/front-desk-and-customers/receptionist-dashboard" replace />,
  },
  ...screenRoutes,
  { path: "*", element: <Navigate to="/" replace /> },
], { future: { v7_startTransition: true } });

export const screens = screenModules
  .filter(({ route }) => route !== "/login")
  .map(({ route, category, title }) => ({ route, category, title }));
