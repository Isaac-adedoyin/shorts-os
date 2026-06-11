"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input, Textarea } from "./ui";

export function ProjectCreateForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);

    const payload = {
      name: String(formData.get("name") || ""),
      description: String(formData.get("description") || ""),
      niche: String(formData.get("niche") || ""),
      targetAudience: String(formData.get("targetAudience") || ""),
      brandTone: String(formData.get("brandTone") || ""),
      ctaPreferences: String(formData.get("ctaPreferences") || "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean)
    };

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      setError(data?.error ?? "Project creation failed.");
      setIsLoading(false);
      return;
    }

    const data = await response.json();
    router.push(`/dashboard/projects/${data.project.id}`);
    router.refresh();
  }

  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Create Project</h3>
        <p className="mt-1 text-sm text-slate-400">
          Set up a persistent content engine for an app, brand, or creator workflow.
        </p>
      </div>
      <form
        action={handleSubmit}
        className="grid gap-3 md:grid-cols-2"
      >
        <Input name="name" placeholder="Lurnex AI" required />
        <Input name="niche" placeholder="AI productivity" />
        <Input name="targetAudience" placeholder="Founders, creators, students" />
        <Input name="brandTone" placeholder="Sharp, useful, optimistic" />
        <Input
          name="ctaPreferences"
          placeholder="Try now, Download app, Join waitlist"
          className="md:col-span-2"
        />
        <Textarea
          name="description"
          rows={4}
          placeholder="Describe the product, positioning, and what kind of content the AI should create."
          className="md:col-span-2"
        />
        {error ? <p className="text-sm text-rose-300 md:col-span-2">{error}</p> : null}
        <div className="md:col-span-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Creating..." : "Create project"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

