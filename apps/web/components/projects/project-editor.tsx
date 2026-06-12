"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";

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
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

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
      setMessage({ text: data?.error ?? "Update failed.", ok: false });
      setIsSaving(false);
      return;
    }

    setMessage({ text: "Project settings saved.", ok: true });
    setIsSaving(false);
    router.refresh();
  }

  return (
    <Card variant="accent">
      {/* Header */}
      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text)", marginBottom: "4px" }}>
          Edit Project Settings
        </h3>
        <p style={{ fontSize: "13px", color: "var(--text-faint)", lineHeight: 1.6 }}>
          Update positioning, audience, and tone without losing the project memory graph.
        </p>
      </div>

      <div className="section-divider" />

      <form action={updateProject} className="form-grid">
        {/* Row 1: name + niche */}
        <div className="form-grid-2">
          <div className="form-field">
            <label className="form-label">Project name</label>
            <Input name="name" defaultValue={project.name} required />
          </div>
          <div className="form-field">
            <label className="form-label">Niche</label>
            <Input name="niche" defaultValue={project.niche ?? ""} placeholder="e.g. AI productivity" />
          </div>
        </div>

        {/* Row 2: audience + brand tone */}
        <div className="form-grid-2">
          <div className="form-field">
            <label className="form-label">Target audience</label>
            <Input name="targetAudience" defaultValue={project.target_audience ?? ""} placeholder="Founders, creators…" />
          </div>
          <div className="form-field">
            <label className="form-label">Brand tone</label>
            <Input name="brandTone" defaultValue={project.brand_tone ?? ""} placeholder="Sharp, useful, optimistic" />
          </div>
        </div>

        {/* Row 3: description */}
        <div className="form-field">
          <label className="form-label">Description</label>
          <Textarea
            name="description"
            rows={4}
            defaultValue={project.description ?? ""}
            placeholder="Describe the product and what kind of content the AI should create."
          />
        </div>

        {/* Feedback */}
        {message && (
          <p className={`form-feedback ${message.ok ? "form-feedback-success" : "form-feedback-error"}`}>
            {message.text}
          </p>
        )}

        {/* Actions */}
        <div className="form-actions">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
