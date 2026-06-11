import { listProjects } from "@shorts/local-store";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PreviewIndexPage() {
  const projects = await listProjects();

  if (!projects.length) {
    redirect("/dashboard");
  }

  redirect(`/preview/${projects[0].id}`);
}
