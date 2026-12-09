import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Start every page at the top; client-side navigation keeps the old scroll position otherwise. */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
