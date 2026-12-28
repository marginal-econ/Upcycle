"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { BUYER_NAV } from "@/components/layout/nav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export default function BuyerSettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [grade, setGrade] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setGrade(profile.grade_or_department || "");
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("upscycle_profiles")
        .upsert({
          id: user.id,
          email: user.email || "",
          full_name: fullName,
          grade_or_department: grade,
        });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Profile updated");
      await refreshProfile();
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Buying" subtitle="Profile Settings" items={BUYER_NAV}>
      <h1 className="page-title mb-6">Profile Settings</h1>
      <form onSubmit={handleSave} className="max-w-xl space-y-4 rounded-xl border border-line bg-surface p-6">
        <div>
          <label className="field-label">Email</label>
          <input disabled value={user?.email || ""} className="field w-full" />
        </div>
        <div>
          <label className="field-label">Full Name</label>
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="field" />
        </div>
        <div>
          <label className="field-label">Grade / Department</label>
          <input value={grade} onChange={(e) => setGrade(e.target.value)} className="field" />
        </div>
        <Button type="submit" variant="primary" isLoading={saving}>Save changes</Button>
      </form>
    </DashboardShell>
  );
}
