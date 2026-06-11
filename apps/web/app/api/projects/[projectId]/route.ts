import { getProject, updateProject } from "@shorts/local-store";
import { createProjectSchema } from "@shorts/shared";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const project = await getProject(projectId);
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const json = await request.json();
  const parsed = createProjectSchema.partial().safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const project = await updateProject(projectId, {
    name: parsed.data.name,
    description: parsed.data.description,
    niche: parsed.data.niche,
    targetAudience: parsed.data.targetAudience,
    brandTone: parsed.data.brandTone,
    ctaPreferences: parsed.data.ctaPreferences
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  return NextResponse.json({ project });
}
