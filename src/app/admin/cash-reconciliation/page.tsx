"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ADMIN_NAV } from "@/components/admin/AdminNav";
import { useAuth } from "@/components/providers/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

export default function AdminCashReconciliationPage() {
  const { user } = useAuth();
  const [openingBalance, setOpeningBalance] = useState("1000");
  const [cashSales, setCashSales] = useState(0);
  const [cashRefunds, setCashRefunds] = useState(0);
  const [adjustments, setAdjustments] = useState("0");
  const [deposits, setDeposits] = useState("0");
  const [actualClosing, setActualClosing] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const today = new Date().toISOString().slice(0, 10);
    supabase
      .from("upscycle_cash_transactions")
      .select("transaction_type, amount")
      .gte("created_at", `${today}T00:00:00Z`)
      .then(({ data }) => {
        const rows = data || [];
        setCashSales(rows.filter((r) => r.transaction_type === "cash_sale").reduce((s, r) => s + Number(r.amount), 0));
        setCashRefunds(rows.filter((r) => r.transaction_type === "cash_refund").reduce((s, r) => s + Number(r.amount), 0));
      });
  }, []);

  const expectedClosing =
    (Number(openingBalance) || 0) +
    cashSales -
    cashRefunds +
    (Number(adjustments) || 0) -
    (Number(deposits) || 0);
  const actualNum = actualClosing === "" ? expectedClosing : Number(actualClosing) || 0;
  const difference = actualNum - expectedClosing;

  const handleConfirm = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const today = new Date().toISOString().slice(0, 10);
      const { error } = await supabase.from("upscycle_cash_reconciliations").upsert(
        {
          reconciliation_date: today,
          opening_balance: Number(openingBalance) || 0,
          cash_sales: cashSales,
          cash_refunds: cashRefunds,
          adjustments: Number(adjustments) || 0,
          deposits_transfers: Number(deposits) || 0,
          expected_closing_balance: expectedClosing,
          actual_closing_balance: actualNum,
          difference,
          status: Math.abs(difference) > 0.01 ? "flagged" : "confirmed",
          notes,
          confirmed_by: user.id,
          confirmed_at: new Date().toISOString(),
        },
        { onConflict: "reconciliation_date" }
      );
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Daily cash reconciliation recorded.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Admin" subtitle="Cash Reconciliation" items={ADMIN_NAV}>
      <h1 className="page-title mb-2">Daily Cash Reconciliation</h1>
      <p className="mb-6 text-sm text-ink-muted">
        Verify physical cash drawer balances against immutable POS cash transactions.
      </p>

      <div className="max-w-2xl space-y-4 rounded-xl border border-line bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Opening Balance (₹)</label>
            <input type="number" value={openingBalance} onChange={(e) => setOpeningBalance(e.target.value)} className="field" />
          </div>
          <div>
            <label className="field-label">Cash Sales Today (auto)</label>
            <input disabled value={formatCurrency(cashSales)} className="field w-full font-semibold" />
          </div>
          <div>
            <label className="field-label">Cash Refunds Today (auto)</label>
            <input disabled value={formatCurrency(cashRefunds)} className="field w-full font-semibold" />
          </div>
          <div>
            <label className="field-label">Authorised Adjustments (₹)</label>
            <input type="number" value={adjustments} onChange={(e) => setAdjustments(e.target.value)} className="field" />
          </div>
          <div>
            <label className="field-label">Deposits / Transfers Out (₹)</label>
            <input type="number" value={deposits} onChange={(e) => setDeposits(e.target.value)} className="field" />
          </div>
          <div>
            <label className="field-label">Actual Counted Cash (₹)</label>
            <input type="number" value={actualClosing} onChange={(e) => setActualClosing(e.target.value)} placeholder={String(expectedClosing)} className="field" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-ice p-4 text-sm">
          <span>Expected Closing: <strong>{formatCurrency(expectedClosing)}</strong></span>
          <span className={Math.abs(difference) > 0.01 ? "font-semibold text-danger" : "font-semibold text-success"}>
            Difference: {formatCurrency(difference)}
          </span>
        </div>

        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reconciliation notes…" className="field" />
        <Button variant="primary" isLoading={saving} onClick={handleConfirm}>Confirm Daily Reconciliation</Button>
      </div>
    </DashboardShell>
  );
}
