"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input, Textarea } from "./ui";

type Props = {
  project: {
    id: string;
    name: string;
    description: string | null;
    niche: string | null;
    target_audience: string | null;
    brand_tone: string | null;
  };
};

export function ProjectEditor({ project }: Props) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function updateProject(formData: FormData) {
    setIsSaving(true);
    setMessage(null);

    const response = await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(formData.get("name") || ""),
        description: String(formData.get("description") || ""),
        niche: String(formData.get("niche") || ""),
        targetAudience: String(formData.get("targetAudience") || ""),
        brandTone: String(formData.get("brandTone") || "")
      })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      setMessage(data?.error ?? "Update failed.");
      setIsSaving(false);
      return;
    }

    setMessage("Project updated.");
    setIsSaving(false);
    router.refresh();
  }

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Edit Project</h3>
        <p className="mt-1 text-sm text-slate-400">Update positioning, audience, and tone without losing the project memory graph.</p>
      </div>
      <form action={updateProject} className="grid gap-3 md:grid-cols-2">
        <Input name="name" defaultValue={project.name} required />
        <Input name="niche" defaultValue={project.niche ?? ""} />
        <Input name="targetAudience" defaultValue={project.target_audience ?? ""} />
        <Input name="brandTone" defaultValue={project.brand_tone ?? ""} />
        <Textarea
          name="description"
          rows={4}
          defaultValue={project.description ?? ""}
          className="md:col-span-2"
        />
        {message ? <p className="text-sm text-slate-300 md:col-span-2">{typeof message === "string" ? message : "Saved."}</p> : null}
        <div className="md:col-span-2">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

