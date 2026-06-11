import { createProject, listProjects } from "@shorts/local-store";
import { createProjectSchema } from "@shorts/shared";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ projects: await listProjects() });
}

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = createProjectSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const localUserId = process.env.LOCAL_USER_ID ?? "11111111-1111-1111-1111-111111111111";
  const project = await createProject({
    ownerId: localUserId,
    name: parsed.data.name,
    description: parsed.data.description,
    niche: parsed.data.niche,
    targetAudience: parsed.data.targetAudience,
    brandTone: parsed.data.brandTone,
    ctaPreferences: parsed.data.ctaPreferences
  });

  return NextResponse.json({ project });
}
