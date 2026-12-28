"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { Category, CommissionRule } from "@/types/database";

export default function AdminCommissionsPage() {
  const [rules, setRules] = useState<CommissionRule[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [rate, setRate] = useState("10");
  const [categoryId, setCategoryId] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const supabase = createClient();
    const [rRes, cRes] = await Promise.all([
      supabase.from("upscycle_commission_rules").select("*, category:upscycle_categories(id,name,slug)").order("is_global_default", { ascending: false }),
      supabase.from("upscycle_categories").select("id,name,slug").eq("is_active", true),
    ]);
    setRules((rRes.data || []) as CommissionRule[]);
    setCategories((cRes.data || []) as Category[]);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("upscycle_commission_rules").insert({
        name,
        category_id: categoryId || null,
        rate_percent: Number(rate),
        is_global_default: !categoryId,
        is_active: true,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Commission rule saved. Future orders use this rate; historical orders remain unchanged.");
      setName("");
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateRate = async (ruleId: string, newRate: number) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("upscycle_commission_rules")
      .update({ rate_percent: newRate })
      .eq("id", ruleId);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Updated rate to ${newRate}%`);
    load();
  };

  return (
    <DashboardShell title="Admin" subtitle="Commission Engine" items={ADMIN_NAV}>
      <h1 className="page-title mb-2">Commission Management</h1>
      <p className="mb-6 text-sm text-ink-muted">
        Configure global and category-specific commission rates. Completed transactions store an
        immutable rate snapshot so future changes never alter historical records.
      </p>

      <form onSubmit={handleSaveRule} className="mb-8 grid gap-4 rounded-xl border border-line bg-surface p-5 sm:grid-cols-4 sm:items-end">
        <div>
          <label className="field-label">Rule Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Holiday Promo Rate" className="field" />
        </div>
        <div>
          <label className="field-label">Category (blank = Global)</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="field">
            <option value="">Global Default</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Rate (%)</label>
          <input type="number" step="0.5" min="0" max="50" required value={rate} onChange={(e) => setRate(e.target.value)} className="field" />
        </div>
        <Button type="submit" variant="primary" isLoading={saving}>Add Rule</Button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Rule</th>
              <th className="px-4 py-3">Scope</th>
              <th className="px-4 py-3">Rate (%)</th>
              <th className="px-4 py-3">Quick Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rules.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium text-heading">{r.name}</td>
                <td className="px-4 py-3">
                  {r.is_global_default ? <Badge tone="navy">Global Default</Badge> : <Badge tone="blue">{r.category?.name || "Category"}</Badge>}
                </td>
                <td className="px-4 py-3 tabular-nums font-bold text-heading">{r.rate_percent}%</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {[8, 10, 12].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleUpdateRate(r.id, val)}
                        className="rounded border border-line px-2 py-1 text-xs hover:bg-ice cursor-pointer"
                      >
                        {val}%
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
