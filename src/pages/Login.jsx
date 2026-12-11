import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Lock, LogIn, User, ArrowRight, Activity, ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../api/client";
import { AuthHeader, SubmitButton } from "../components/AuthCard";
import InterviewIllustration from "../components/illustrations/InterviewIllustration";

const FEATURES = [
  {
    icon: User,
    title: "Practice Interviews",
    text: "Prepare for your next job interview with AI-generated questions for your role and level.",
  },
  {
    icon: Activity,
    title: "Track Progress",
    text: "Monitor your scores over time and see which interview types need more work.",
  },
  {
    icon: ThumbsUp,
    title: "Get Feedback",
    text: "Receive feedback and a model answer for every question you answer.",
  },
];

const Login = () => {
  const { login } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", rememberMe: false });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  // On success the auth context updates and PublicOnlyRoute redirects
  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(form);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setBusy(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <AuthHeader subtitle="Sign in to your account" />

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">
              <Mail size={16} />
              <span>Email</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              placeholder="your.email@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <Lock size={16} />
              <span>Password</span>
            </label>
            <input
              type="password"
              id="password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-options">
            <div className="remember-me">
              <input
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                checked={form.rememberMe}
                onChange={handleChange}
              />
              <label htmlFor="rememberMe">Remember me for 30 days</label>
            </div>
            <Link to="/forgot-password" className="forgot-password">
              Forgot password?
            </Link>
          </div>

          <SubmitButton busy={busy} busyLabel="Signing in..." icon={<LogIn size={18} />}>
            Sign In
          </SubmitButton>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{" "}
            <Link to="/signup" className="auth-link">
              Sign up <ArrowRight size={14} />
            </Link>
          </p>
        </div>
      </div>

      <div className="auth-features">
        <InterviewIllustration className="auth-art" />
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div className="feature-card" key={title}>
            <div className="feature-icon">
              <Icon size={24} />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Login;
