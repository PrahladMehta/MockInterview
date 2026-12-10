import { useMemo, useState } from "react";
import {
  Briefcase,
  CheckCircle,
  CircleCheck,
  KeyRound,
  Lock,
  Mail,
  MailWarning,
  MapPin,
  Save,
  Target,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { changePassword, updateMe } from "../api/users";
import { resendVerification } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import PasswordStrength from "../components/PasswordStrength";
import { EXPERIENCE_LEVELS } from "../constants/interview";
import { initials } from "../utils/format";
import "../styles/profile.css";

const MAX_SKILLS = 30;

const formFromUser = (user) => ({
  name: user?.name ?? "",
  currentRole: user?.profile?.currentRole ?? "",
  targetRole: user?.profile?.targetRole ?? "",
  experience: user?.profile?.experience ?? "",
  location: user?.profile?.location ?? "",
  about: user?.profile?.about ?? "",
  skills: user?.profile?.skills ?? [],
});

export default function Profile() {
  const { user, setUser, startSession } = useAuth();
  const initial = useMemo(() => formFromUser(user), [user]);
  const [form, setForm] = useState(initial);
  const [newSkill, setNewSkill] = useState("");
  const [saving, setSaving] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addSkill = () => {
    const skill = newSkill.trim();
    if (!skill) return;
    if (form.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      toast.error(`"${skill}" is already in your skills`);
      return;
    }
    if (form.skills.length >= MAX_SKILLS) {
      toast.error(`You can add up to ${MAX_SKILLS} skills`);
      return;
    }
    setForm((prev) => ({ ...prev, skills: [...prev.skills, skill] }));
    setNewSkill("");
  };

  const removeSkill = (skillToRemove) =>
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skillToRemove) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { name, ...profile } = form;
      const updated = await updateMe({ name: name.trim(), profile });
      setUser(updated);
      setForm(formFromUser(updated));
      toast.success("Profile saved");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-header-section">
        <h2>Edit Profile</h2>
        <p>Your target role and experience are used to pre-fill new interviews.</p>
      </div>

      <div className="profile-avatar-section">
        <div className="profile-avatar-container">
          <div className="profile-page-avatar" aria-hidden="true">
            {initials(form.name || user?.name)}
          </div>
          <div className="profile-identity">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
            {user?.createdAt && (
              <small>
                Member since{" "}
                {new Date(user.createdAt).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </small>
            )}
          </div>
        </div>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Personal Information</h3>

          <div className="form-group">
            <label htmlFor="name">
              <User size={16} />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={80}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              <Mail size={16} />
              <span>Email Address</span>
            </label>
            <input type="email" id="email" value={user?.email ?? ""} readOnly disabled />
            <EmailStatus verified={user?.isEmailVerified} email={user?.email} />
          </div>

          <div className="form-group">
            <label htmlFor="currentRole">
              <Briefcase size={16} />
              <span>Current Role</span>
            </label>
            <input
              type="text"
              id="currentRole"
              name="currentRole"
              placeholder="e.g. Frontend Developer"
              value={form.currentRole}
              onChange={handleChange}
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">
              <MapPin size={16} />
              <span>Location</span>
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={form.location}
              onChange={handleChange}
              maxLength={100}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Professional Details</h3>

          <div className="form-group">
            <label htmlFor="about">About Me</label>
            <textarea
              id="about"
              name="about"
              value={form.about}
              onChange={handleChange}
              rows="4"
              maxLength={1000}
            />
          </div>

          <div className="form-group">
            <label htmlFor="experience">Years of Experience</label>
            <select
              id="experience"
              name="experience"
              className="filter-select profile-select"
              value={form.experience}
              onChange={handleChange}
            >
              <option value="">Not set</option>
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="targetRole">
              <Target size={16} />
              <span>Target Role</span>
            </label>
            <input
              type="text"
              id="targetRole"
              name="targetRole"
              placeholder="e.g. React"
              value={form.targetRole}
              onChange={handleChange}
              maxLength={100}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Skills</h3>

          {form.skills.length > 0 ? (
            <ul className="skills-container">
              {form.skills.map((skill) => (
                <li key={skill} className="skill-tag">
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="skill-remove"
                    aria-label={`Remove ${skill}`}
                  >
                    &times;
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-text">No skills added yet.</p>
          )}

          <div className="skill-input-group">
            <input
              type="text"
              placeholder="Add a skill"
              aria-label="New skill"
              value={newSkill}
              maxLength={40}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />
            <button type="button" onClick={addSkill} className="add-skill-button">
              Add
            </button>
          </div>
        </div>

        <div className="form-actions">
          {dirty && (
            <button type="button" className="reset-button" onClick={() => setForm(initial)}>
              Discard changes
            </button>
          )}
          <button type="submit" className="save-button" disabled={!dirty || saving}>
            <Save size={16} />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </form>

      <ChangePassword onChanged={startSession} />
    </div>
  );
}

function EmailStatus({ verified, email }) {
  const [sending, setSending] = useState(false);

  if (verified) {
    return (
      <span className="email-status verified">
        <CircleCheck size={14} /> Verified
      </span>
    );
  }

  const resend = async () => {
    setSending(true);
    try {
      await resendVerification();
      toast.success(`Verification email sent to ${email}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <span className="email-status">
      <MailWarning size={14} /> Not verified ·{" "}
      <button type="button" className="link-button" onClick={resend} disabled={sending}>
        {sending ? "Sending..." : "Resend verification email"}
      </button>
    </span>
  );
}

function ChangePassword({ onChanged }) {
  const [fields, setFields] = useState({ current: "", next: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const update = (e) => setFields((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const mismatch = fields.confirm && fields.next !== fields.confirm;

  const submit = async (e) => {
    e.preventDefault();
    if (fields.next !== fields.confirm) {
      toast.error("New passwords don't match");
      return;
    }
    setBusy(true);
    try {
      onChanged(await changePassword(fields.current, fields.next));
      setFields({ current: "", next: "", confirm: "" });
      toast.success("Password changed. Other devices have been signed out.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="profile-form" onSubmit={submit}>
      <div className="form-section">
        <h3>Change Password</h3>
        <div className="form-group">
          <label htmlFor="current">
            <Lock size={16} />
            <span>Current password</span>
          </label>
          <input
            type="password"
            id="current"
            name="current"
            autoComplete="current-password"
            value={fields.current}
            onChange={update}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="next">
            <KeyRound size={16} />
            <span>New password</span>
          </label>
          <input
            type="password"
            id="next"
            name="next"
            autoComplete="new-password"
            value={fields.next}
            onChange={update}
            minLength={8}
            maxLength={128}
            required
          />
          <PasswordStrength password={fields.next} />
        </div>
        <div className="form-group">
          <label htmlFor="confirm">
            <CheckCircle size={16} />
            <span>Confirm new password</span>
          </label>
          <input
            type="password"
            id="confirm"
            name="confirm"
            autoComplete="new-password"
            value={fields.confirm}
            onChange={update}
            aria-invalid={Boolean(mismatch)}
            required
          />
          {mismatch && <span className="field-error">Passwords don't match</span>}
        </div>
        <p className="muted-text">Changing your password signs you out on every other device.</p>
      </div>
      <div className="form-actions">
        <button type="submit" className="save-button" disabled={busy}>
          <KeyRound size={16} />
          <span>{busy ? "Changing..." : "Change Password"}</span>
        </button>
      </div>
    </form>
  );
}
