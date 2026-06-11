import { redirect } from "next/navigation";

export default async function ProjectReelsRedirectPage({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  redirect(`/dashboard/projects/${projectId}/reels`);
}
