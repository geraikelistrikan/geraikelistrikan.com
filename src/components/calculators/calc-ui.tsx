"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function NumberInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      inputMode="decimal"
      className="h-11 w-full rounded-lg border border-border bg-card px-3 outline-none transition-colors focus:border-primary"
      {...props}
    />
  );
}

export function SelectInput({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-lg border border-border bg-card px-3 outline-none transition-colors focus:border-primary",
        className,
      )}
      {...props}
    />
  );
}

export function ResultStat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        accent ? "border-primary/30 bg-primary/5" : "border-border bg-card",
      )}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-2xl font-extrabold tracking-tight", accent && "text-primary")}>
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function CalcLayout({
  form,
  results,
}: {
  form: React.ReactNode;
  results: React.ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card/50 p-5">
        <h3 className="mb-4 font-semibold">Masukkan Data</h3>
        <div className="space-y-4">{form}</div>
      </div>
      <div>
        <h3 className="mb-4 font-semibold">Hasil Perhitungan</h3>
        <div className="space-y-3">{results}</div>
      </div>
    </div>
  );
}

export function num(value: string, fallback = 0): number {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export function fmt(value: number, digits = 1): string {
  return value.toLocaleString("id-ID", { maximumFractionDigits: digits });
}
