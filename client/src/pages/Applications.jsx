import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api/axios";
import { STATUSES, daysUntil, formatDate, toInputDate } from "../constants.js";

const emptyForm = {
  company: "",
  role: "",
  packageLpa: "",
  deadline: "",
  status: "Applied",
  interviewDate: "",
  notes: "",
};

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState(null); // null = form closed
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fetch the list. Runs again whenever the search text or status filter changes.
  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/applications", {
        params: { search, status: statusFilter },
      });
      setApps(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  // Small delay so we don't call the server on every single keystroke
  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const openEdit = (app) => {
    setEditingId(app._id);
    setForm({
      company: app.company,
      role: app.role,
      packageLpa: app.packageLpa ?? "",
      deadline: toInputDate(app.deadline),
      status: app.status,
      interviewDate: toInputDate(app.interviewDate),
      notes: app.notes || "",
    });
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      ...form,
      packageLpa: form.packageLpa === "" ? null : Number(form.packageLpa),
      deadline: form.deadline || null,
      interviewDate: form.interviewDate || null,
    };
    try {
      if (editingId) await api.put(`/applications/${editingId}`, payload);
      else await api.post("/applications", payload);
      setForm(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // Change status straight from the table
  const changeStatus = async (app, status) => {
    try {
      const { data } = await api.put(`/applications/${app._id}`, { status });
      setApps((list) => list.map((a) => (a._id === app._id ? data : a)));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (app) => {
    if (!window.confirm(`Delete the ${app.company} application?`)) return;
    try {
      await api.delete(`/applications/${app._id}`);
      setApps((list) => list.filter((a) => a._id !== app._id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const dueNote = (app) => {
    if (app.status !== "Applied") return null;
    const days = daysUntil(app.deadline);
    if (days === null) return null;
    if (days < 0) return <span className="tag tag-bad">Deadline passed</span>;
    if (days <= 3) return <span className="tag tag-warn">Due in {days} days</span>;
    return null;
  };

  return (
    <div>
      <header className="page-head row">
        <div>
          <h1>Applications</h1>
          <p className="muted">Every company you have applied to, and where it stands.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          Add application
        </button>
      </header>

      {error && <div className="alert">{error}</div>}

      {form && (
        <form className="panel form-panel" onSubmit={onSubmit}>
          <h2>{editingId ? "Edit application" : "New application"}</h2>
          <div className="form-grid">
            <label className="field">
              Company
              <input name="company" value={form.company} onChange={onChange} required />
            </label>
            <label className="field">
              Role
              <input name="role" value={form.role} onChange={onChange} required />
            </label>
            <label className="field">
              Package (LPA)
              <input
                type="number"
                step="0.1"
                min="0"
                name="packageLpa"
                value={form.packageLpa}
                onChange={onChange}
              />
            </label>
            <label className="field">
              Application deadline
              <input type="date" name="deadline" value={form.deadline} onChange={onChange} />
            </label>
            <label className="field">
              Status
              <select name="status" value={form.status} onChange={onChange}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Interview date
              <input
                type="date"
                name="interviewDate"
                value={form.interviewDate}
                onChange={onChange}
              />
            </label>
            <label className="field span-2">
              Notes
              <textarea name="notes" rows="2" value={form.notes} onChange={onChange} />
            </label>
          </div>
          <div className="actions">
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save application"}
            </button>
            <button type="button" className="btn" onClick={() => setForm(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search company or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <section className="panel table-wrap">
        {loading ? (
          <p className="muted pad">Loading applications…</p>
        ) : apps.length === 0 ? (
          <div className="empty">
            <p>
              {search || statusFilter
                ? "No applications match these filters."
                : "No applications yet. Add the first company you have applied to."}
            </p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Company and role</th>
                <th>Package</th>
                <th>Deadline</th>
                <th>Interview</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app._id}>
                  <td>
                    <strong>{app.company}</strong>
                    <div className="muted">{app.role}</div>
                    {app.notes && <div className="note">{app.notes}</div>}
                  </td>
                  <td>{app.packageLpa != null ? `${app.packageLpa} LPA` : "Not set"}</td>
                  <td>
                    {formatDate(app.deadline)} {dueNote(app)}
                  </td>
                  <td>{formatDate(app.interviewDate)}</td>
                  <td>
                    <select
                      className={`status-select seg-${app.status}`}
                      value={app.status}
                      onChange={(e) => changeStatus(app, e.target.value)}
                      aria-label={`Status for ${app.company}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="row-actions">
                    <button className="btn btn-small" onClick={() => openEdit(app)}>
                      Edit
                    </button>
                    <button className="btn btn-small btn-danger" onClick={() => remove(app)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
