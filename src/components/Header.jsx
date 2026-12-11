import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { BarChart2, LogIn, LogOut, Mic, Moon, Sun, User, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../hooks/useTheme";
import { initials } from "../utils/format";
import Logo from "./Logo";

const NAV = [
  { to: "/", label: "Practice", icon: Mic, match: (p) => p === "/" || p.startsWith("/interviews") },
  { to: "/dashboard", label: "Dashboard", icon: BarChart2, match: (p) => p === "/dashboard" },
  { to: "/profile", label: "Profile", icon: User, match: (p) => p === "/profile" },
];

export default function Header() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close the menu on navigation, outside clicks and Escape
  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointer = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const signOut = async () => {
    setMenuOpen(false);
    await logout();
    toast.success("Signed out");
    navigate("/login");
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand-link" aria-label="InterviewPro home">
          <Logo size={34} />
        </Link>

        {user && (
          <nav className="topnav" aria-label="Main">
            {NAV.map(({ to, label, icon: Icon, match }) => (
              <NavLink
                key={to}
                to={to}
                className={() => (match(location.pathname) ? "active" : "")}
                aria-current={match(location.pathname) ? "page" : undefined}
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        )}

        <div className="header-actions" ref={menuRef}>
          <button
            className="action-icon-button"
            onClick={toggle}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            title={dark ? "Light theme" : "Dark theme"}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <button
              className="action-icon-button avatar-button-round"
              onClick={() => setMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
            >
              {initials(user.name) || <User size={18} />}
            </button>
          ) : (
            <>
              <Link to="/login" className="login-button">
                <LogIn size={16} />
                <span>Sign In</span>
              </Link>
              <Link to="/signup" className="add-button">
                <UserPlus size={16} />
                <span>Sign Up</span>
              </Link>
            </>
          )}

          {menuOpen && user && (
            <div className="profile-dropdown" role="menu">
              <div className="profile-header">
                <div className="profile-avatar">{initials(user.name)}</div>
                <div className="profile-info">
                  <h4>{user.name}</h4>
                  <p>{user.email}</p>
                </div>
              </div>
              <div className="profile-menu">
                {NAV.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} className="profile-menu-item" role="menuitem">
                    <Icon size={16} />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
              <div className="profile-footer">
                <button className="profile-menu-item menu-button" onClick={signOut} role="menuitem">
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
