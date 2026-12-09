import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, MailCheck, Send } from "lucide-react";
import toast from "react-hot-toast";
import { forgotPassword } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { SingleAuthCard, SubmitButton } from "../components/AuthCard";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentMessage, setSentMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      setSentMessage(await forgotPassword(email));
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SingleAuthCard subtitle="Reset your password">
      {sentMessage ? (
        <div className="auth-message">
          <MailCheck size={40} className="auth-message-icon" />
          <p>{sentMessage}</p>
          <p className="auth-hint">The link is valid for one hour. Check your spam folder too.</p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <p className="auth-hint">
            Enter the email you signed up with and we will send you a link to choose a new password.
          </p>
          <div className="form-group">
            <label htmlFor="email">
              <Mail size={16} />
              <span>Email</span>
            </label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <SubmitButton busy={busy} busyLabel="Sending..." icon={<Send size={18} />}>
            Send reset link
          </SubmitButton>
        </form>
      )}

      <div className="auth-footer">
        <Link to="/login" className="auth-link">
          <ArrowLeft size={14} /> Back to sign in
        </Link>
      </div>
    </SingleAuthCard>
  );
}
