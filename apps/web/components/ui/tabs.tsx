import Link from "next/link";
import { cn } from "../../lib/utils";

type Tab = {
  href: string;
  label: string;
};

type TabBarProps = {
  tabs: Tab[];
  activeHref: string;
};

export function TabBar({ tabs, activeHref }: TabBarProps) {
  return (
    <nav className="tab-bar" aria-label="Section tabs">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn("tab-item", activeHref === tab.href ? "active" : "")}
          aria-current={activeHref === tab.href ? "page" : undefined}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
