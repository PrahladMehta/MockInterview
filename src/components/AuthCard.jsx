import { LogoMark } from "./Logo";

/** The logo and subtitle shared by every sign-in related page. */
export function AuthHeader({ subtitle }) {
  return (
    <div className="auth-header">
      <div className="auth-logo">
        <LogoMark size={46} />
        <h1 className="brand-name">
          Interview<span className="brand-accent">Pro</span>
        </h1>
      </div>
      <p>{subtitle}</p>
    </div>
  );
}

/** A single centred card, for pages without the marketing column. */
export function SingleAuthCard({ subtitle, children }) {
  return (
    <div className="auth-container auth-container-single">
      <div className="auth-card">
        <AuthHeader subtitle={subtitle} />
        {children}
      </div>
    </div>
  );
}

export function SubmitButton({ busy, busyLabel, icon, children }) {
  return (
    <button type="submit" className="auth-button" disabled={busy}>
      {busy ? <div className="spinner spinner-small" /> : icon}
      <span>{busy ? busyLabel : children}</span>
    </button>
  );
}
