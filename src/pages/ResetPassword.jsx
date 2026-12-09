import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, KeyRound, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { resetPassword } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { SingleAuthCard, SubmitButton } from "../components/AuthCard";
import PasswordStrength from "../components/PasswordStrength";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const { startSession } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("Passwords don't match");
      return;
    }
    setBusy(true);
    try {
      startSession(await resetPassword(token, password));
      toast.success("Password updated. You are now signed in.");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <SingleAuthCard subtitle="Reset your password">
        <div className="auth-message">
          <p>This reset link is incomplete. Please request a new one.</p>
          <Link to="/forgot-password" className="auth-button">
            Request a new link
          </Link>
        </div>
      </SingleAuthCard>
    );
  }

  return (
    <SingleAuthCard subtitle="Choose a new password">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="password">
            <Lock size={16} />
            <span>New password</span>
          </label>
          <input
            type="password"
            id="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            required
          />
          <PasswordStrength password={password} />
        </div>
        <div className="form-group">
          <label htmlFor="confirm">
            <CheckCircle size={16} />
            <span>Confirm new password</span>
          </label>
          <input
            type="password"
            id="confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>
        <p className="auth-hint">This signs you out on every other device.</p>
        <SubmitButton busy={busy} busyLabel="Saving..." icon={<KeyRound size={18} />}>
          Set new password
        </SubmitButton>
      </form>
      <div className="auth-footer">
        <Link to="/login" className="auth-link">
          <ArrowLeft size={14} /> Back to sign in
        </Link>
      </div>
    </SingleAuthCard>
  );
}
