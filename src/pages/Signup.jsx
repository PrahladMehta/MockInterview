import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle,
  CheckCircle2,
  FileText,
  Clock,
  MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../api/client";
import { AuthHeader, SubmitButton } from "../components/AuthCard";
import PasswordStrength from "../components/PasswordStrength";
import InterviewIllustration from "../components/illustrations/InterviewIllustration";

const BENEFITS = [
  {
    icon: CheckCircle2,
    title: "Unlimited Practice Interviews",
    text: "General, behavioral, technical and coding rounds, tailored to your role",
  },
  {
    icon: FileText,
    title: "Detailed Performance Reports",
    text: "A score, feedback and a model answer for every question",
  },
  {
    icon: Clock,
    title: "Save Your Progress",
    text: "Pick up unfinished interviews and track your scores over time",
  },
  {
    icon: MessageSquare,
    title: "AI-Powered Follow-ups",
    text: "Optional follow-up questions that dig into what you actually said",
  },
];

const Signup = () => {
  const { register } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const passwordsMismatch = form.confirmPassword && form.password !== form.confirmPassword;

  // Signing up also signs the user in; PublicOnlyRoute then redirects home
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    setBusy(true);
    try {
      const { name, email, password } = form;
      await register({ name, email, password });
      toast.success("Account created. Check your email to verify your address.");
    } catch (error) {
      toast.error(getErrorMessage(error));
      setBusy(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <AuthHeader subtitle="Create your account" />

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">
              <User size={16} />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Your name"
              value={form.name}
              onChange={handleChange}
              maxLength={80}
              required
            />
          </div>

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
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={8}
              maxLength={128}
            />
            <PasswordStrength password={form.password} />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">
              <CheckCircle size={16} />
              <span>Confirm Password</span>
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={handleChange}
              aria-invalid={Boolean(passwordsMismatch)}
              required
            />
            {passwordsMismatch && <span className="field-error">Passwords don't match</span>}
          </div>

          <div className="form-checkbox">
            <input
              type="checkbox"
              id="agreeTerms"
              name="agreeTerms"
              checked={form.agreeTerms}
              onChange={handleChange}
              required
            />
            <label htmlFor="agreeTerms">I agree to the Terms of Service and Privacy Policy</label>
          </div>

          <SubmitButton busy={busy} busyLabel="Creating account..." icon={<User size={18} />}>
            Create Account
          </SubmitButton>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{" "}
            <Link to="/login" className="auth-link">
              Sign in <ArrowRight size={14} />
            </Link>
          </p>
        </div>
      </div>

      <div className="auth-benefits">
        <InterviewIllustration className="auth-art" />
        <h2>Benefits of joining InterviewPro</h2>
        <ul className="benefits-list">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <div className="benefit-icon">
                <Icon size={20} />
              </div>
              <div className="benefit-text">
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Signup;
