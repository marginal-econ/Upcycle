"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types/database";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [commission, setCommission] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const supabase = createClient();
    const { data } = await supabase.from("upscycle_categories").select("*").order("sort_order", { ascending: true });
    setCategories((data || []) as Category[]);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("upscycle_categories").insert({
        name,
        slug: slugify(name),
        description,
        default_commission_rate: commission ? Number(commission) : null,
        is_active: true,
        sort_order: categories.length + 1,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Category created and immediately available in listing wizard & marketplace.");
      setName("");
      setDescription("");
      setCommission("");
      load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Admin" subtitle="Dynamic Categories" items={ADMIN_NAV}>
      <h1 className="page-title mb-2">Category Management</h1>
      <p className="mb-6 text-sm text-ink-muted">
        Create new product categories dynamically without code changes.
      </p>

      <form onSubmit={handleAdd} className="mb-8 grid gap-4 rounded-xl border border-line bg-surface p-5 sm:grid-cols-4 sm:items-end">
        <div>
          <label className="field-label">Category Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Gaming Gear" className="field" />
        </div>
        <div>
          <label className="field-label">Description</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Controllers, headsets, stands…" className="field" />
        </div>
        <div>
          <label className="field-label">Default Fee % (opt.)</label>
          <input type="number" step="0.5" min="0" max="50" value={commission} onChange={(e) => setCommission(e.target.value)} placeholder="10" className="field" />
        </div>
        <Button type="submit" variant="primary" isLoading={saving}>Add Category</Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="rounded-xl border border-line bg-surface p-4">
            <p className="font-semibold text-heading">{c.name}</p>
            <p className="text-xs font-mono text-ink-muted">/{c.slug}</p>
            <p className="mt-1.5 text-xs text-ink">{c.description}</p>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
