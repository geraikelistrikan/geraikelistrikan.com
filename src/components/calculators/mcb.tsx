"use client";

import { useState } from "react";
import { mcbSizing, MCB_SIZES, type Phase, type PowerUnit } from "@/lib/calculators";
import { CalcLayout, Field, NumberInput, SelectInput, ResultStat, num, fmt } from "./calc-ui";

export function McbCalculator() {
  const [unit, setUnit] = useState<PowerUnit>("va");
  const [power, setPower] = useState("5500");
  const [voltage, setVoltage] = useState("220");
  const [phase, setPhase] = useState("1");
  const [pf, setPf] = useState("0.85");

  const result = mcbSizing(
    num(power),
    unit,
    num(voltage, 220),
    Number(phase) as Phase,
    num(pf, 0.85),
  );

  const recValue = result.recommended
    ? `${result.recommended} A`
    : result.current > 63
      ? "> 63 A"
      : "—";

  return (
    <>
      <CalcLayout
        form={
          <>
            <Field label="Jenis Daya">
              <SelectInput value={unit} onChange={(e) => setUnit(e.target.value as PowerUnit)}>
                <option value="va">VA (daya tersambung PLN)</option>
                <option value="watt">Watt (daya beban)</option>
              </SelectInput>
            </Field>
            <Field
              label={unit === "va" ? "Daya (VA)" : "Daya Beban (Watt)"}
              hint={unit === "va" ? "Mis. 5500 untuk daya 5500 VA" : "Daya nyata perangkat/grup"}
            >
              <NumberInput value={power} onChange={(e) => setPower(e.target.value)} />
            </Field>
            <Field label="Tegangan (Volt)">
              <NumberInput value={voltage} onChange={(e) => setVoltage(e.target.value)} />
            </Field>
            <Field label="Jumlah Fasa">
              <SelectInput value={phase} onChange={(e) => setPhase(e.target.value)}>
                <option value="1">1 Fasa</option>
                <option value="3">3 Fasa</option>
              </SelectInput>
            </Field>
            {unit === "watt" && (
              <Field label="Faktor Daya (cos φ)" hint="Hanya untuk daya dalam Watt">
                <NumberInput value={pf} step="0.05" onChange={(e) => setPf(e.target.value)} />
              </Field>
            )}
          </>
        }
        results={
          <>
            <ResultStat
              label="Rekomendasi MCB"
              value={recValue}
              sub={
                unit === "va"
                  ? "MCB standar terdekat untuk daya tersambung"
                  : "MCB terkecil yang menutupi arus beban"
              }
              accent
            />
            <ResultStat
              label="Arus"
              value={`${fmt(result.current, 1)} A`}
              sub={`I = daya ÷ ${phase === "3" ? "(√3 × V)" : "V"}`}
            />
          </>
        }
      />
      <p className="mt-4 text-sm text-muted-foreground">
        Ukuran MCB standar: {MCB_SIZES.join(", ")} A. Untuk beban kontinu (AC, pompa, motor),
        pertimbangkan naik satu tingkat dari hasil di atas.
      </p>
    </>
  );
}
