import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api, { errorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext.jsx";
import { STATUSES, daysUntil, formatDate } from "../constants.js";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/analytics/summary")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!data) return <p className="muted">Loading your dashboard…</p>;

  const { statusCounts, weekly } = data;

  return (
    <div>
      <header className="page-head">
        <h1>Hi, {user.name.split(" ")[0]}</h1>
        <p className="muted">Here is where your placement search stands today.</p>
      </header>

      {/* The pipeline: how your applications are spread across the stages */}
      <section className="panel">
        <h2>Application pipeline</h2>
        {data.totalApplications === 0 ? (
          <div className="empty">
            <p>You have not added any applications yet.</p>
            <Link className="btn btn-primary" to="/applications">
              Add your first application
            </Link>
          </div>
        ) : (
          <>
            <div className="pipeline">
              {STATUSES.filter((s) => statusCounts[s] > 0).map((s) => (
                <div
                  key={s}
                  className={`seg seg-${s}`}
                  style={{ flexGrow: statusCounts[s] }}
                  title={`${s}: ${statusCounts[s]}`}
                >
                  {statusCounts[s]}
                </div>
              ))}
            </div>
            <ul className="legend">
              {STATUSES.map((s) => (
                <li key={s}>
                  <span className={`dot seg-${s}`} /> {s} <strong>{statusCounts[s]}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="stats">
        <div className="stat">
          <span className="stat-value">{data.totalApplications}</span>
          <span className="stat-label">Applications</span>
        </div>
        <div className="stat">
          <span className="stat-value">{data.interviews}</span>
          <span className="stat-label">Interviews reached</span>
        </div>
        <div className="stat">
          <span className="stat-value">{data.conversionRate}%</span>
          <span className="stat-label">Application to interview</span>
        </div>
        <div className="stat">
          <span className="stat-value">{data.offers}</span>
          <span className="stat-label">Offers received</span>
        </div>
        <div className="stat">
          <span className="stat-value">{weekly.completionRate}%</span>
          <span className="stat-label">
            Study tasks done this week ({weekly.done} of {weekly.due} due)
          </span>
        </div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <h2>Tasks completed this week</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.daily} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dde2ee" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "#eef1f8" }} />
                <Bar dataKey="completed" name="Completed" fill="#2d5bff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h2>Preparation by topic</h2>
          {data.categories.every((c) => c.total === 0) ? (
            <div className="empty">
              <p>No prep tasks yet.</p>
              <Link className="btn btn-primary" to="/planner">
                Plan your preparation
              </Link>
            </div>
          ) : (
            <ul className="bars">
              {data.categories.map((c) => (
                <li key={c.category}>
                  <div className="bar-head">
                    <span>{c.category}</span>
                    <span className="muted">
                      {c.done} of {c.total} done
                    </span>
                  </div>
                  <div className="progress">
                    <div
                      className="progress-fill"
                      style={{ width: c.total ? `${(c.done / c.total) * 100}%` : "0%" }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <h2>Deadlines coming up</h2>
        {data.upcoming.length === 0 ? (
          <p className="muted">
            Nothing due. Applications with status Applied and a future deadline show up here.
          </p>
        ) : (
          <ul className="list">
            {data.upcoming.map((a) => {
              const days = daysUntil(a.deadline);
              return (
                <li key={a._id}>
                  <div>
                    <strong>{a.company}</strong>
                    <span className="muted"> {a.role}</span>
                  </div>
                  <div className={days <= 3 ? "tag tag-warn" : "tag"}>
                    {formatDate(a.deadline)} ·{" "}
                    {days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
