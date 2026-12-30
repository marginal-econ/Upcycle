"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState("");
  const [isMinor, setIsMinor] = useState(true);
  const [guardianEmail, setGuardianEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanId = studentId.trim().toUpperCase();
    if (cleanName.length < 2) {
      toast.error("Enter your full name exactly as it appears on your School ID.");
      return;
    }
    if (!/^INCSAI\d{4,10}$/.test(cleanId)) {
      toast.error("Enter a valid School ID starting with INCSAI (e.g. INCSAI005609).");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: signUpData, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: cleanName,
            student_identifier: cleanId,
            grade_or_department: grade.trim(),
            is_minor: isMinor,
            guardian_email: isMinor ? guardianEmail.trim() : null,
          },
        },
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      // Persist ID immediately when a session is active (e.g. email confirm disabled)
      if (signUpData.user && signUpData.session) {
        await supabase.from("upscycle_profiles").upsert(
          {
            id: signUpData.user.id,
            email: email.trim(),
            full_name: cleanName,
            student_identifier: cleanId,
            grade_or_department: grade.trim() || null,
            is_minor: isMinor,
          },
          { onConflict: "id" }
        );
        toast.success("Account created! Your School ID will be verified in store on your first transaction.");
        router.push("/marketplace");
        return;
      }
      toast.success("Account created! Check your email to verify, then sign in.");
      router.push("/login");
    } catch {
      toast.error("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4 py-12">
      <Link href="/" className="mb-8">
        <Logo variant="dark" size={36} />
      </Link>
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-8 shadow-xs">
        <h1 className="page-title">Join UPCYCLE</h1>
        <p className="mt-1 text-sm text-ink-muted">
          CS Academy members only (Grade 6+, teachers &amp; staff). Your physical School ID is verified in store for all transactions.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="fullName" className="field-label">
              Full name (exact name on School ID) *
            </label>
            <input
              id="fullName"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Saikrish Karthikeyan"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="studentId" className="field-label">
              School / Student ID Number *
            </label>
            <input
              id="studentId"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value.toUpperCase())}
              placeholder="INCSAI005609"
              className="field font-mono uppercase"
              autoCapitalize="characters"
            />
            <p className="mt-1 text-xs text-ink-muted">
              Must start with <strong>INCSAI</strong> (e.g. <code>INCSAI005609</code>). Checked physically at the thrift store.
            </p>
          </div>
          <div>
            <label htmlFor="email" className="field-label">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@school.edu"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="grade" className="field-label">
              Grade / Department (optional)
            </label>
            <input
              id="grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="Grade 11 / Science"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="password" className="field-label">
              Password (min. 8 characters)
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="field"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-lg border border-line bg-bg p-3 text-xs text-ink">
            <input
              type="checkbox"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-accent"
            />
            <span>I am under 18 and will link a parent/guardian for consent & seller payouts where required.</span>
          </label>

          {isMinor && (
            <div>
              <label htmlFor="guardianEmail" className="field-label">
                Parent / Guardian email (optional at signup)
              </label>
              <input
                id="guardianEmail"
                type="email"
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                placeholder="guardian@example.com"
                className="field"
              />
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-muted">
          Already registered?{" "}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
