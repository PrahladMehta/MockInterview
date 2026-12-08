import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BarChart, Home, LogIn, LogOut, Moon, Plus, Settings, Sun, User } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import { useTheme } from "../hooks/useTheme";
import { initials } from "../utils/format";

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
    <header className="interview-header">
      <div className="header-content">
        <Link to="/" className="logo logo-link">
          <div className="logo-icon">AI</div>
          <h1>InterviewPro</h1>
        </Link>
        <p>Advanced AI-powered interview practice platform</p>
      </div>

      <div className="header-actions" ref={menuRef}>
        <button
          className="action-icon-button"
          onClick={toggle}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          title={dark ? "Light theme" : "Dark theme"}
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {user ? (
          <button
            className="action-icon-button avatar-button-round"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Account menu"
          >
            {initials(user.name) || <User size={20} />}
          </button>
        ) : (
          <Link to="/login" className="login-button">
            <LogIn size={18} />
            <span>Sign In</span>
          </Link>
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
              <Link to="/" className="profile-menu-item" role="menuitem">
                <Home size={16} />
                <span>New Interview</span>
              </Link>
              <Link to="/dashboard" className="profile-menu-item" role="menuitem">
                <BarChart size={16} />
                <span>Dashboard</span>
              </Link>
              <Link to="/profile" className="profile-menu-item" role="menuitem">
                <Settings size={16} />
                <span>Edit Profile</span>
              </Link>
            </div>
            <div className="profile-footer">
              <button className="profile-menu-item menu-button" onClick={signOut} role="menuitem">
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        <NavButton signedIn={Boolean(user)} pathname={location.pathname} />
      </div>
    </header>
  );
}

function NavButton({ signedIn, pathname }) {
  if (!signedIn) {
    return (
      <Link to="/signup" className="add-button">
        <User size={20} />
        <span>Sign Up</span>
      </Link>
    );
  }

  // No shortcut while an interview is in progress
  if (pathname.endsWith("/live")) return null;

  if (pathname === "/") {
    return (
      <Link to="/dashboard" className="add-button">
        <BarChart size={20} />
        <span>View Dashboard</span>
      </Link>
    );
  }

  return (
    <Link to="/" className="add-button">
      <Plus size={20} />
      <span>New Interview</span>
    </Link>
  );
}
