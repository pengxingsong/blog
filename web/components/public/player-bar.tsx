export function PlayerBar() {
  return (
    <footer
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        padding: "0.75rem 1.25rem",
        borderTop: "1px solid var(--border)",
        background: "var(--surface)",
        color: "var(--muted)",
        fontSize: "0.875rem",
        flexShrink: 0,
      }}
      aria-label="播放条"
    >
      <span
        aria-hidden
        style={{
          width: "2rem",
          height: "2rem",
          borderRadius: "50%",
          border: "1px solid var(--border)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--muted)",
          fontSize: "0.75rem",
        }}
      >
        ▶
      </span>
      <span>还没开始播放</span>
    </footer>
  );
}
