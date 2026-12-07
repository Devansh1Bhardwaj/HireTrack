import { STATUSES } from "../constants.js";

// Shared frame for the Login and Register pages
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth">
      <section className="auth-side">
        <div className="brand">HireTrack</div>
        <div>
          <h2>Every application and every prep session, in one place.</h2>
          <div className="auth-strip" aria-hidden="true">
            {STATUSES.map((s) => (
              <span key={s} className={`seg seg-${s}`} />
            ))}
          </div>
          <p>Applied, Assessment, Interview, Offer. See exactly where each company stands.</p>
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-box">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
