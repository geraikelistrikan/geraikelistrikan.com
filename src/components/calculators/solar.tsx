"use client";

import { useState } from "react";
import { solarSizing } from "@/lib/calculators";
import { CalcLayout, Field, NumberInput, SelectInput, ResultStat, num, fmt } from "./calc-ui";

export function SolarCalculator() {
  const [dailyKwh, setDailyKwh] = useState("3");
  const [psh, setPsh] = useState("4.5");
  const [panelWp, setPanelWp] = useState("100");
  const [eff, setEff] = useState("0.75");
  const [batteryV, setBatteryV] = useState("12");
  const [autonomy, setAutonomy] = useState("1");
  const [dod, setDod] = useState("0.5");

  const r = solarSizing({
    dailyKwh: num(dailyKwh),
    peakSunHours: num(psh, 4.5),
    panelWp: num(panelWp, 100),
    systemEfficiency: num(eff, 0.75),
    batteryVoltage: num(batteryV, 12),
    autonomyDays: num(autonomy, 1),
    depthOfDischarge: num(dod, 0.5),
  });

  return (
    <CalcLayout
      form={
        <>
          <Field label="Konsumsi Energi Harian (kWh/hari)" hint="Lihat kalkulator beban listrik">
            <NumberInput value={dailyKwh} onChange={(e) => setDailyKwh(e.target.value)} />
          </Field>
          <Field label="Jam Matahari Puncak (jam)" hint="Indonesia rata-rata 4–5 jam">
            <NumberInput value={psh} step="0.5" onChange={(e) => setPsh(e.target.value)} />
          </Field>
          <Field label="Kapasitas Panel (Wp)">
            <NumberInput value={panelWp} onChange={(e) => setPanelWp(e.target.value)} />
          </Field>
          <Field label="Efisiensi Sistem">
            <NumberInput value={eff} step="0.05" onChange={(e) => setEff(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tegangan Baterai">
              <SelectInput value={batteryV} onChange={(e) => setBatteryV(e.target.value)}>
                <option value="12">12 V</option>
                <option value="24">24 V</option>
                <option value="48">48 V</option>
              </SelectInput>
            </Field>
            <Field label="Hari Otonomi">
              <NumberInput value={autonomy} onChange={(e) => setAutonomy(e.target.value)} />
            </Field>
          </div>
          <Field label="Depth of Discharge (DoD)" hint="Aki basah 0.5, lithium 0.8">
            <SelectInput value={dod} onChange={(e) => setDod(e.target.value)}>
              <option value="0.5">0.5 (Lead-acid)</option>
              <option value="0.8">0.8 (Lithium)</option>
            </SelectInput>
          </Field>
        </>
      }
      results={
        <>
          <ResultStat label="Jumlah Panel" value={`${r.panelCount} panel`} sub={`@ ${panelWp} Wp`} accent />
          <ResultStat label="Total Kapasitas Panel" value={`${fmt(r.totalWpNeeded, 0)} Wp`} />
          <ResultStat
            label="Kapasitas Baterai"
            value={`${fmt(r.batteryAh, 0)} Ah`}
            sub={`Pada ${batteryV}V, ${autonomy} hari otonomi`}
          />
          <ResultStat label="Energi Harian" value={`${fmt(r.dailyWh, 0)} Wh`} />
        </>
      }
    />
  );
}
