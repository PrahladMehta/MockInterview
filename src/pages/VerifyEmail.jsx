import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, CircleX } from "lucide-react";
import { verifyEmail } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { SingleAuthCard } from "../components/AuthCard";

// Verification tokens are single-use. React's StrictMode runs effects twice in
// development, so remember the request per token instead of sending it twice.
const requests = new Map();
const verifyOnce = (token) => {
  if (!requests.has(token)) requests.set(token, verifyEmail(token));
  return requests.get(token);
};

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const { user, setUser } = useAuth();
  const [state, setState] = useState(token ? { status: "verifying" } : { status: "error" });

  useEffect(() => {
    if (!token) return;
    let active = true;
    verifyOnce(token)
      .then((verifiedUser) => {
        if (!active) return;
        setState({ status: "verified" });
        // Update the signed-in user so the "verify your email" banner disappears
        setUser((current) =>
          current && current._id === verifiedUser._id ? verifiedUser : current
        );
      })
      .catch((error) => active && setState({ status: "error", message: getErrorMessage(error) }));
    return () => {
      active = false;
    };
  }, [token, setUser]);

  return (
    <SingleAuthCard subtitle="Email verification">
      <div className="auth-message">
        {state.status === "verifying" && (
          <>
            <div className="spinner spinner-primary" />
            <p>Verifying your email...</p>
          </>
        )}
        {state.status === "verified" && (
          <>
            <CircleCheck size={44} className="auth-message-icon success" />
            <p>Your email is verified. Thank you!</p>
          </>
        )}
        {state.status === "error" && (
          <>
            <CircleX size={44} className="auth-message-icon error" />
            <p>{state.message || "This verification link is invalid."}</p>
            <p className="auth-hint">
              You can request a new link from the banner at the top of the app.
            </p>
          </>
        )}
        {state.status !== "verifying" && (
          <Link to={user ? "/" : "/login"} className="auth-button">
            {user ? "Go to InterviewPro" : "Sign in"}
          </Link>
        )}
      </div>
    </SingleAuthCard>
  );
}
