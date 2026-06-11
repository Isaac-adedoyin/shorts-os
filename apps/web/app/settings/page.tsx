import { Card, Badge } from "../../components/ui";
import { requireUser } from "../../lib/auth";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { user } = await requireUser();

  return (
    <div className="space-y-6">
      <section className="glass rounded-[28px] p-8">
        <Badge>Settings</Badge>
        <h1 className="mt-4 text-4xl font-semibold">Workspace configuration</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          This MVP keeps account settings light and project settings inside each project workspace.
        </p>
      </section>
      <Card>
        <h2 className="text-lg font-semibold">Local workspace</h2>
        <p className="mt-3 text-sm text-slate-300">{user.email}</p>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold">Environment checklist</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-300">
          <li>Workspace mode: local file-backed</li>
          <li>Chrome executable: {process.env.CHROME_EXECUTABLE ? "configured" : "default macOS path"}</li>
          <li>OpenAI API Key: {process.env.OPENAI_API_KEY ? "configured" : "missing"}</li>
        </ul>
      </Card>
    </div>
  );
}
