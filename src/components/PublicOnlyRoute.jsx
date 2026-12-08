import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import FullPageLoader from "./FullPageLoader";

/**
 * Sign-in and sign-up pages. Once the user is signed in they are sent back to
 * the page they originally asked for, or home.
 */
export default function PublicOnlyRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <FullPageLoader />;
  if (status === "authenticated") {
    const from = location.state?.from;
    const target = from ? `${from.pathname}${from.search || ""}` : "/";
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}
