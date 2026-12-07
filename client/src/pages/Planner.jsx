import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api/axios";
import { CATEGORIES, PRIORITIES, daysUntil, formatDate, toInputDate } from "../constants.js";

const emptyForm = { title: "", category: "DSA", priority: "Medium", deadline: "" };
const rank = { High: 0, Medium: 1, Low: 2 };

export default function Planner() {
  const [tasks, setTasks] = useState([]);
  const [weekly, setWeekly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [show, setShow] = useState("pending"); // pending | done | all
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [newCategory, setNewCategory] = useState("");

  // Load tasks and this week's numbers together
  const load = useCallback(async () => {
    try {
      const [t, s] = await Promise.all([api.get("/tasks"), api.get("/analytics/summary")]);
      setTasks(t.data);
      setWeekly(s.data.weekly);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  //for custom category
  const allCategories = [...new Set([...CATEGORIES, ...tasks.map((t) => t.category)])];

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const category = form.category === "__new" ? newCategory.trim() : form.category;
    if (!category) {
      setError("Type a name for the new category");
      return;
    }
    const payload = { ...form, category, deadline: form.deadline || null };
    try {
      if (editingId) await api.put(`/tasks/${editingId}`, payload);
      else await api.post("/tasks", payload);
      setForm(emptyForm);
      setNewCategory("");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      category: task.category,
      priority: task.priority,
      deadline: toInputDate(task.deadline),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setNewCategory("");
  };

  const toggle = async (task) => {
    try {
      await api.put(`/tasks/${task._id}`, { completed: !task.completed });
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const visible = tasks
    .filter((t) => category === "All" || t.category === category)
    .filter((t) => show === "all" || (show === "done" ? t.completed : !t.completed))
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority];
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });

  return (
    <div>
      <header className="page-head">
        <h1>Prep planner</h1>
        <p className="muted">Plan DSA, aptitude and development work, and tick it off.</p>
      </header>

      {error && <div className="alert">{error}</div>}

      {weekly && (
        <section className="panel">
          <div className="bar-head">
            <h2>This week</h2>
            <span className="muted">
              {weekly.done} of {weekly.due} due tasks done · {weekly.completedThisWeek} completed
              this week
            </span>
          </div>
          <div className="progress">
            <div className="progress-fill" style={{ width: `${weekly.completionRate}%` }} />
          </div>
        </section>
      )}

      <form className="panel form-panel" onSubmit={onSubmit}>
        <h2>{editingId ? "Edit task" : "New task"}</h2>
        <div className="form-grid">
          <label className="field span-2">
            Task
            <input
              name="title"
              placeholder="For example: Solve 5 sliding window problems"
              value={form.title}
              onChange={onChange}
              required
            />
          </label>
          <label className="field">
            Topic
            <select name="category" value={form.category} onChange={onChange}>
              {allCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
              <option value="__new">+ Add new category…</option>
            </select>
          </label>
          {form.category === "__new" && (
            <label className="field">
              New category name
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                maxLength={30}
                placeholder="For example: System Design"
              />
            </label>
          )}
          <label className="field">
            Priority
            <select name="priority" value={form.priority} onChange={onChange}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Deadline
            <input type="date" name="deadline" value={form.deadline} onChange={onChange} />
          </label>
        </div>
        <div className="actions">
          <button className="btn btn-primary">{editingId ? "Save task" : "Add task"}</button>
          {editingId && (
            <button type="button" className="btn" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="toolbar">
        <div className="tabs">
          {["All", ...allCategories].map((c) => (
            <button
              key={c}
              className={category === c ? "tab active" : "tab"}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <select value={show} onChange={(e) => setShow(e.target.value)}>
          <option value="pending">Pending</option>
          <option value="done">Completed</option>
          <option value="all">All tasks</option>
        </select>
      </div>

      <section className="panel">
        {loading ? (
          <p className="muted">Loading tasks…</p>
        ) : visible.length === 0 ? (
          <div className="empty">
            <p>
              {tasks.length === 0
                ? "No tasks yet. Add your first preparation task above."
                : "No tasks match this view."}
            </p>
          </div>
        ) : (
          <ul className="tasks">
            {visible.map((t) => {
              const days = daysUntil(t.deadline);
              const late = !t.completed && days !== null && days < 0;
              return (
                <li key={t._id} className={t.completed ? "task done" : "task"}>
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggle(t)}
                    aria-label={`Mark "${t.title}" as ${t.completed ? "pending" : "done"}`}
                  />
                  <div className="task-body">
                    <div className="task-title">{t.title}</div>
                    <div className="task-meta">
                      <span className="tag">{t.category}</span>
                      <span className={`tag prio-${t.priority}`}>{t.priority} priority</span>
                      {t.deadline && (
                        <span className={late ? "tag tag-bad" : "tag"}>
                          {late ? "Overdue · " : "Due "}
                          {formatDate(t.deadline)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="row-actions">
                    <button className="btn btn-small" onClick={() => startEdit(t)}>
                      Edit
                    </button>
                    <button className="btn btn-small btn-danger" onClick={() => remove(t)}>
                      Delete
                    </button>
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
