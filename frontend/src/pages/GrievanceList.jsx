import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api";

const STATUSES = ["Submitted", "In Progress", "Resolved", "Rejected"];

const statusSlug = (status) => status.toLowerCase().replace(/ /g, "-");

export default function GrievanceList({ canDelete = false }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  async function loadGrievances() {
    setLoading(true);
    setError("");
    try {
      setItems(await apiFetch("/grievances"));
    } catch (err) {
      setError(
        err.message || "Could not load reports. Is the backend running?",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGrievances();
  }, []);

  async function changeStatus(id, newStatus) {
    setSavingId(id);
    setError("");
    const form = new FormData();
    form.append("status", newStatus);
    try {
      const data = await apiFetch(`/grievances/${id}`, {
        method: "PATCH",
        body: form,
      });
      setItems((prev) =>
        prev.map((g) => (g.id === id ? { ...g, status: data.status } : g)),
      );
    } catch (err) {
      setError(err.message || "Could not update status");
    } finally {
      setSavingId(null);
    }
  }

  async function deleteGrievance(id) {
    const confirmed = window.confirm(
      `Delete report #${id}? This removes the record and its photo and cannot be undone.`,
    );
    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    try {
      await apiFetch(`/grievances/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      setError(err.message || "Could not delete report");
    } finally {
      setDeletingId(null);
    }
  }

  const counts = useMemo(() => {
    const c = { All: items.length };
    STATUSES.forEach((s) => {
      c[s] = items.filter((g) => g.status === s).length;
    });
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((g) => {
      if (filter !== "All" && g.status !== filter) return false;
      if (!q) return true;
      return (
        String(g.id).includes(q) ||
        (g.category || "").toLowerCase().includes(q) ||
        (g.department || "").toLowerCase().includes(q) ||
        g.status.toLowerCase().includes(q)
      );
    });
  }, [items, filter, query]);

  const cards = [
    { key: "All", label: "Total reports" },
    ...STATUSES.map((s) => ({ key: s, label: s })),
  ];

  return (
    <div className="grievance-list">
      <div className="stat-grid">
        {cards.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`stat-card ${filter === c.key ? "active" : ""}`}
            aria-pressed={filter === c.key}
            onClick={() => setFilter(c.key)}
          >
            <span className="stat-label">{c.label}</span>
            <span className="stat-value">{counts[c.key] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Search by ID, category, department, or status"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="button"
          className="btn-outline"
          onClick={loadGrievances}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      {loading && items.length === 0 && (
        <p className="muted">Loading reports...</p>
      )}

      {!loading && items.length === 0 && !error && (
        <div className="empty-state">
          <h3>No reports yet</h3>
          <p>New complaints will appear here as citizens submit them.</p>
        </div>
      )}

      {items.length > 0 && visible.length === 0 && (
        <div className="empty-state">
          <h3>No matching reports</h3>
          <p>Try a different search, or choose another status card.</p>
        </div>
      )}

      {visible.length > 0 && (
        <div className="table-wrap">
          <table className="grievance-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Photo</th>
                <th>Category</th>
                <th>Department</th>
                <th>Confidence</th>
                <th>Location</th>
                <th>Created</th>
                <th>Status</th>
                {canDelete && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((g) => {
                const pct =
                  g.category_confidence != null
                    ? Math.round(g.category_confidence * 100)
                    : null;

                return (
                  <tr key={g.id}>
                    <td>
                      <span className="id-chip">#{g.id}</span>
                    </td>

                    <td>
                      {g.image_url ? (
                        <a href={g.image_url} target="_blank" rel="noreferrer">
                          <img
                            src={g.image_url}
                            alt={`Report ${g.id}`}
                            className="thumb"
                          />
                        </a>
                      ) : (
                        "–"
                      )}
                    </td>

                    <td>{g.category}</td>

                    <td>{g.department || "–"}</td>

                    <td>
                      {pct !== null ? (
                        <div className="conf">
                          <span className="conf-value">{pct}%</span>
                          <div className="meter">
                            <span style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      ) : (
                        "–"
                      )}
                    </td>

                    <td>
                      {g.latitude != null && g.longitude != null ? (
                        <a
                          className="map-link"
                          href={`https://www.google.com/maps?q=${g.latitude},${g.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View on map
                        </a>
                      ) : (
                        <span className="muted">Not provided</span>
                      )}
                    </td>

                    <td>
                      {new Date(g.created_at).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>

                    <td>
                      <select
                        value={g.status}
                        disabled={savingId === g.id || deletingId === g.id}
                        onChange={(e) => changeStatus(g.id, e.target.value)}
                        className={`status-select ${statusSlug(g.status)}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>

                    {canDelete && (
                      <td>
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => deleteGrievance(g.id)}
                          disabled={deletingId === g.id}
                        >
                          {deletingId === g.id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
