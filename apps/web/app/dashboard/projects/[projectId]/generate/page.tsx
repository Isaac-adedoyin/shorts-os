import { listGeneratedScripts, listHooks, listReels } from "@shorts/local-store";
import { ReelGenerator } from "../../../../../components/reel-generator";
import { Card } from "../../../../../components/ui";

export const dynamic = "force-dynamic";

export default async function ProjectGeneratePage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [hooks, scripts, reels] = await Promise.all([
    listHooks(projectId).then((items) => items.slice(0, 5)),
    listGeneratedScripts(projectId).then((items) => items.slice(0, 5)),
    listReels(projectId).then((items) => items.slice(0, 5))
  ]);

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
      <ReelGenerator projectId={projectId} />
      <div className="space-y-4">
        <Card>
          <h3 className="text-lg font-semibold">Recent hooks</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            {hooks.length ? hooks.map((hook) => <p key={hook.id}>{hook.content}</p>) : <p>No hooks yet.</p>}
          </div>
        </Card>
        <Card>
          <h3 className="text-lg font-semibold">Recent scripts</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            {scripts.length ? scripts.map((script) => <p key={script.id}>{script.script_text}</p>) : <p>No scripts yet.</p>}
          </div>
        </Card>
        <Card>
          <h3 className="text-lg font-semibold">Latest reel status</h3>
          <div className="mt-4 space-y-2 text-sm text-slate-300">
            {reels.length
              ? reels.map((reel) => <p key={reel.id}>{reel.title ?? "Untitled reel"}: {reel.status}</p>)
              : <p>No reels yet.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
