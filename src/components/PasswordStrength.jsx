import { passwordStrength } from "../utils/passwordStrength";

export default function PasswordStrength({ password }) {
  const { score, message } = passwordStrength(password);
  return (
    <div className="password-strength" aria-live="polite">
      <div className="strength-meter">
        <div className={`strength-fill strength-${score}`} style={{ width: `${score * 25}%` }} />
      </div>
      <span className="strength-text">{message}</span>
    </div>
  );
}
