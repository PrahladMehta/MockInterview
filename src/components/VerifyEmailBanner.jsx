import { useState } from "react";
import { MailWarning, X } from "lucide-react";
import toast from "react-hot-toast";
import { resendVerification } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";

export default function VerifyEmailBanner() {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);

  if (!user || user.isEmailVerified || dismissed) return null;

  const resend = async () => {
    setSending(true);
    try {
      await resendVerification();
      toast.success(`Verification email sent to ${user.email}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="verify-banner" role="status">
      <MailWarning size={18} />
      <span>
        Please verify your email address (<strong>{user.email}</strong>) using the link we sent you.
      </span>
      <button className="verify-banner-action" onClick={resend} disabled={sending}>
        {sending ? "Sending..." : "Resend email"}
      </button>
      <button
        className="verify-banner-close"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
