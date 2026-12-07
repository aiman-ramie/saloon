import { apiErrorResponse } from "../apiClient";
import { getSession } from "./authApi";
import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { setSession, useSession } from "./session";
import { PageLoader } from "../layout/PageLoading.jsx";

export default function RequireAuth() {
  const { pathname } = useLocation();
  const session = useSession();
  const [attempt, setAttempt] = useState(0);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (session !== undefined) return;
    const controller = new AbortController();

    getSession(controller.signal).then((account) => {
      if (!controller.signal.aborted) setSession(account);
    }).catch((error) => {
      if (controller.signal.aborted) return;
      if ([401, 403, 419].includes(apiErrorResponse(error)?.status)) setSession(null);
      else setUnavailable(true);
    });

    return () => {
      controller.abort();
    };
  }, [session, attempt]);

  if (session === undefined) {
    if (unavailable) return (
      <div className="salon-session-state" role="alert">
        <p>Could not verify your session.</p>
        <button className="btn btn-sm btn-outline-secondary" type="button" onClick={() => {
          setUnavailable(false);
          setAttempt((value) => value + 1);
        }}>Try again</button>
      </div>
    );
    return <PageLoader label="Checking your session" />;
  }
  if (!session?.role) return <Navigate to="/auth/login" replace />;
  if (pathname.startsWith("/super-admin") && session.role !== "super_admin") return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
