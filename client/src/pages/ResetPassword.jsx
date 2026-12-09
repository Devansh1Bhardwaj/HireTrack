import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../api/axios";
import AuthShell from "../components/AuthShell.jsx";

export default function ResetPassword() {
  const { token } = useParams(); // the part after /reset-password/
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      setMessage(data.message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Set a new password" subtitle="Choose a password of at least 6 characters.">
      {message ? (
        <>
          <div className="notice">{message}</div>
          <p>
            <Link to="/login">Go to log in</Link>
          </p>
        </>
      ) : (
        <form onSubmit={onSubmit} className="form">
          {error && <div className="alert">{error}</div>}
          <label className="field">
            New password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
          </label>
          <label className="field">
            Confirm new password
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={6} required />
          </label>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Update password"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}