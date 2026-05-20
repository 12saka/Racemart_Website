export function AdminPage({ eyebrow, title, actions, children }) {
  return (
    <section className="admin-page">
      <AdminHeader eyebrow={eyebrow} title={title} actions={actions} />
      {children}
    </section>
  );
}

export function AdminHeader({ eyebrow, title, actions }) {
  return (
    <div className={`admin-header ${actions ? "inline" : ""}`}>
      <div>
        {eyebrow && <span>{eyebrow}</span>}
        <h1>{title}</h1>
      </div>
      {actions && <div className="admin-header-actions">{actions}</div>}
    </div>
  );
}

export function AdminPanel({ children, className = "" }) {
  return <section className={`admin-panel ${className}`.trim()}>{children}</section>;
}

export function AdminFeedback({ type = "info", children }) {
  return <div className={`admin-feedback ${type === "error" ? "error" : ""}`.trim()}>{children}</div>;
}

export function AdminEmptyRow({ colSpan, message }) {
  return (
    <tr>
      <td colSpan={colSpan} className="admin-empty-cell">
        {message}
      </td>
    </tr>
  );
}
