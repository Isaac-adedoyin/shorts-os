import { listAssetCategories, listAssets } from "@shorts/local-store";
import { AssetUploader } from "../../../../../components/asset-uploader";
import { Badge, Card } from "../../../../../components/ui";
import { formatDate } from "../../../../../lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectAssetsPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [assets, categories] = await Promise.all([listAssets(projectId), listAssetCategories(projectId)]);

  return (
    <div className="space-y-6">
      <AssetUploader projectId={projectId} categories={categories ?? []} />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {assets.map((asset) => {
          const isImage = asset.mime_type?.startsWith("image/");
          const isVideo = asset.mime_type?.startsWith("video/");

          return (
            <Card key={asset.id} className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-white/8 bg-slate-950/50">
                {isImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={asset.public_url ?? `/api/assets/${asset.id}`} alt={asset.name} className="h-52 w-full object-cover" />
                ) : isVideo ? (
                  <video src={asset.public_url ?? `/api/assets/${asset.id}`} controls className="h-52 w-full object-cover" />
                ) : (
                  <div className="flex h-52 items-center justify-center text-sm text-slate-500">{asset.name}</div>
                )}
              </div>
              <div>
                <h3 className="font-medium">{asset.name}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge>{asset.kind}</Badge>
                  <Badge>{asset.processing_status}</Badge>
                </div>
                <p className="mt-3 text-xs uppercase tracking-[0.2em] text-slate-500">
                  Uploaded {formatDate(asset.created_at)}
                </p>
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
