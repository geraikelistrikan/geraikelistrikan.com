"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { loadCalc, DEFAULT_TARIFF, type Appliance } from "@/lib/calculators";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, NumberInput, ResultStat, num, fmt } from "./calc-ui";

const initial: Appliance[] = [
  { id: "a1", name: "Lampu LED", watt: 12, qty: 6, hoursPerDay: 6 },
  { id: "a2", name: "Kulkas", watt: 100, qty: 1, hoursPerDay: 24 },
  { id: "a3", name: "TV", watt: 80, qty: 1, hoursPerDay: 5 },
  { id: "a4", name: "AC ½ PK", watt: 400, qty: 1, hoursPerDay: 8 },
];

export function LoadCalculator() {
  const [items, setItems] = useState<Appliance[]>(initial);
  const [tariff, setTariff] = useState(String(DEFAULT_TARIFF));

  const result = loadCalc(items, num(tariff, DEFAULT_TARIFF));

  function update(id: string, patch: Partial<Appliance>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }
  function remove(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }
  function add() {
    setItems((prev) => [
      ...prev,
      { id: `a${Date.now()}`, name: "Perangkat baru", watt: 100, qty: 1, hoursPerDay: 1 },
    ]);
  }

  const cell = "h-10 rounded-lg border border-border bg-card px-2.5 outline-none focus:border-primary";

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/60 text-left">
              <th className="p-3 font-semibold">Perangkat</th>
              <th className="p-3 font-semibold">Daya (W)</th>
              <th className="p-3 font-semibold">Jumlah</th>
              <th className="p-3 font-semibold">Jam/hari</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-b border-border last:border-0">
                <td className="p-2">
                  <input
                    className={`${cell} w-full`}
                    value={it.name}
                    onChange={(e) => update(it.id, { name: e.target.value })}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    className={`${cell} w-24`}
                    value={it.watt}
                    onChange={(e) => update(it.id, { watt: num(e.target.value) })}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    className={`${cell} w-20`}
                    value={it.qty}
                    onChange={(e) => update(it.id, { qty: num(e.target.value) })}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    className={`${cell} w-20`}
                    value={it.hoursPerDay}
                    onChange={(e) => update(it.id, { hoursPerDay: num(e.target.value) })}
                  />
                </td>
                <td className="p-2">
                  <button
                    onClick={() => remove(it.id)}
                    aria-label="Hapus"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <Button onClick={add} variant="outline">
          <Plus className="h-4 w-4" /> Tambah Perangkat
        </Button>
        <div className="w-48">
          <Field label="Tarif Listrik (Rp/kWh)">
            <NumberInput value={tariff} onChange={(e) => setTariff(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <ResultStat label="Total Daya" value={`${fmt(result.totalWatt, 0)} W`} />
        <ResultStat label="Energi Harian" value={`${fmt(result.dailyKwh, 2)} kWh`} />
        <ResultStat label="Energi Bulanan" value={`${fmt(result.monthlyKwh, 1)} kWh`} />
        <ResultStat
          label="Estimasi Biaya / Bulan"
          value={formatRupiah(result.monthlyCost)}
          accent
        />
        <ResultStat
          label="Daya Tersambung Disarankan"
          value={`${result.recommendedVa} VA`}
          sub="Tingkat langganan PLN terdekat"
        />
        <ResultStat
          label="MCB Utama Disarankan"
          value={result.recommendedMcb ? `${result.recommendedMcb} A` : "> 63 A"}
        />
      </div>
    </div>
  );
}
