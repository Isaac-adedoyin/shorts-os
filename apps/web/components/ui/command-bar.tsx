"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Project = { id: string; name: string };

type CommandBarProps = {
  projects?: Project[];
};

export function CommandBar({ projects = [] }: CommandBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // ⌘K / Ctrl+K opens the bar
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
        inputRef.current?.blur();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const filtered = query.trim()
    ? projects.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    : [];

  function goTo(projectId: string) {
    setOpen(false);
    setQuery("");
    router.push(`/dashboard/projects/${projectId}`);
  }

  return (
    <div className="command-bar-wrap" style={{ position: "relative" }}>
      {/* Search icon */}
      <div className="command-bar-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </div>

      <input
        ref={inputRef}
        className="command-bar-input"
        placeholder="Search projects or type a command…"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-label="Command bar"
        autoComplete="off"
      />

      {/* Keyboard hint */}
      <div className="command-bar-kbd">
        <kbd>⌘</kbd>
        <kbd>K</kbd>
      </div>

      {/* Dropdown results */}
      {open && filtered.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            background: "var(--surface-elevated)",
            border: "1px solid var(--border-strong)",
            borderRadius: "12px",
            overflow: "hidden",
            boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
            zIndex: 200,
          }}
        >
          <div style={{ padding: "6px" }}>
            <p style={{ fontSize: "11px", color: "var(--text-faint)", padding: "6px 10px", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>
              Projects
            </p>
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => goTo(p.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  background: "transparent",
                  border: "none",
                  color: "var(--text)",
                  fontSize: "14px",
                  cursor: "pointer",
                  textAlign: "left",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(99,102,241,0.12)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <span style={{ color: "var(--text-faint)" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </svg>
                </span>
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
