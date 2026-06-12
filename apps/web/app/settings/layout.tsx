import { Sidebar } from "../../components/ui/sidebar";
import { CommandBar } from "../../components/ui/command-bar";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <CommandBar projects={[]} />
        {children}
      </div>
    </div>
  );
}
