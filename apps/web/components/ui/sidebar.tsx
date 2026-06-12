"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// ── Icons (inline SVG, no icon library dependency) ──────────────
function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

function VideoIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

const navItems = [
  { href: "/dashboard", icon: <HomeIcon />, label: "Dashboard" },
  { href: "/dashboard/projects", icon: <FolderIcon />, label: "Projects" },
  { href: "/dashboard/assets", icon: <ImageIcon />, label: "Media Library" },
  { href: "/dashboard/reels", icon: <VideoIcon />, label: "Renders" },
];

type SidebarProps = {
  projectId?: string;
};

export function Sidebar({ projectId }: SidebarProps) {
  const pathname = usePathname();

  const resolvedNav = navItems.map((item) => {
    if (item.label === "Media Library" && projectId) {
      return { ...item, href: `/dashboard/projects/${projectId}/assets` };
    }
    if (item.label === "Renders" && projectId) {
      return { ...item, href: `/dashboard/projects/${projectId}/reels` };
    }
    return item;
  });

  return (
    <aside className="sidebar">
      {/* Logo */}
      <Link href="/dashboard" className="sidebar-logo" aria-label="Shorts OS home">
        S
      </Link>

      {/* Primary nav */}
      <nav className="sidebar-nav" aria-label="Primary navigation">
        {resolvedNav.map((item) => {
          const isActive =
            item.href !== "#" &&
            (pathname === item.href || pathname.startsWith(item.href + "/") && item.href !== "/dashboard");
          const isDashboardActive = item.href === "/dashboard" && (pathname === "/dashboard" || pathname === "/");
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`sidebar-item ${isActive || isDashboardActive ? "active" : ""}`}
              aria-label={item.label}
              aria-current={isActive || isDashboardActive ? "page" : undefined}
            >
              {item.icon}
              <span className="tooltip">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Settings at bottom */}
      <div style={{ padding: "0 10px" }}>
        <Link
          href="/settings"
          className={`sidebar-item ${pathname === "/settings" ? "active" : ""}`}
          aria-label="Settings"
        >
          <SettingsIcon />
          <span className="tooltip">Settings</span>
        </Link>
      </div>
    </aside>
  );
}
