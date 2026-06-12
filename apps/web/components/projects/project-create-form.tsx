"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Drawer } from "../ui/drawer";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";

export function NewProjectDrawer() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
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
        .map((v) => v.trim())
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
    setOpen(false);
    router.push(`/dashboard/projects/${data.project.id}`);
    router.refresh();
  }

  return (
    <>
      <Button
        id="new-project-btn"
        onClick={() => setOpen(true)}
        variant="gradient"
        size="md"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        New Project
      </Button>

      <Drawer open={open} onClose={() => setOpen(false)} title="Create New Project">
        <p style={{ fontSize: "13px", color: "var(--text-faint)", marginBottom: "24px", lineHeight: 1.6 }}>
          Set up a persistent content engine for an app, brand, or creator workflow.
        </p>

        <form action={handleSubmit} className="form-grid">
          {/* Project name */}
          <div className="form-field">
            <label className="form-label">Project name *</label>
            <Input name="name" placeholder="e.g. Lurnex AI" required />
          </div>

          {/* Niche + Audience */}
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Niche</label>
              <Input name="niche" placeholder="AI productivity" />
            </div>
            <div className="form-field">
              <label className="form-label">Target audience</label>
              <Input name="targetAudience" placeholder="Founders, creators…" />
            </div>
          </div>

          {/* Brand tone */}
          <div className="form-field">
            <label className="form-label">Brand tone</label>
            <Input name="brandTone" placeholder="Sharp, useful, optimistic" />
          </div>

          {/* CTA preferences */}
          <div className="form-field">
            <label className="form-label">CTA preferences</label>
            <Input name="ctaPreferences" placeholder="Try now, Download app, Join waitlist" />
          </div>

          {/* Description */}
          <div className="form-field">
            <label className="form-label">Description</label>
            <Textarea
              name="description"
              rows={4}
              placeholder="Describe the product, positioning, and what kind of content the AI should create."
            />
          </div>

          {/* Error feedback */}
          {error && (
            <p className="form-feedback form-feedback-error">{error}</p>
          )}

          {/* Actions */}
          <div className="form-actions">
            <Button type="submit" disabled={isLoading} style={{ flex: 1 }}>
              {isLoading ? "Creating…" : "Create project"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Drawer>
    </>
  );
}
