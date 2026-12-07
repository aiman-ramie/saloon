import { apiErrorResponse } from "../../apiClient";
import { signOut } from "./authApi";
import { setSession } from "./session";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function useLogout() {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await signOut();
      setSession(null);
      navigate("/auth/login", { replace: true });
    } catch (failure) {
      if (apiErrorResponse(failure)?.status === 401) {
        setSession(null);
        navigate("/auth/login", { replace: true });
      } else {
        setError("Could not sign out. Try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return { logout, pending, error };
}
