"use client";

import { useState } from "react";
import { cableSize, CABLE_TABLE, type Phase, type PowerUnit } from "@/lib/calculators";
import { CalcLayout, Field, NumberInput, SelectInput, ResultStat, num, fmt } from "./calc-ui";

export function CableCalculator() {
  const [unit, setUnit] = useState<PowerUnit>("va");
  const [power, setPower] = useState("5500");
  const [voltage, setVoltage] = useState("220");
  const [phase, setPhase] = useState("1");
  const [pf, setPf] = useState("0.85");

  const result = cableSize(
    num(power),
    unit,
    num(voltage, 220),
    Number(phase) as Phase,
    num(pf, 0.85),
  );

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
              label="Ukuran Kabel Direkomendasikan"
              value={result.recommended ? `${result.recommended.size} mm²` : "Di luar tabel"}
              sub={
                result.recommended
                  ? `KHA ${result.recommended.ampacity} A`
                  : "Konsultasikan ke teknisi"
              }
              accent
            />
            <ResultStat
              label="Arus Beban"
              value={`${fmt(result.current, 1)} A`}
              sub={`I = daya ÷ ${phase === "3" ? "(√3 × V)" : "V"} → cari di tabel KHA`}
            />
          </>
        }
      />

      <div className="mt-8">
        <h4 className="mb-3 font-semibold">Tabel Referensi KHA Kabel Tembaga</h4>
        <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border text-sm">
          <div className="bg-secondary p-2.5 font-semibold">Ukuran</div>
          <div className="bg-secondary p-2.5 font-semibold">KHA (A)</div>
          <div className="bg-secondary p-2.5 font-semibold">Tipikal untuk</div>
          {CABLE_TABLE.map((c) => (
            <Row key={c.size} size={c.size} ampacity={c.ampacity} />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          *Nilai konservatif untuk instalasi. Untuk jarak jauh atau beban kontinu, naikkan satu
          ukuran (pertimbangkan rugi tegangan & keamanan).
        </p>
      </div>
    </>
  );
}

function Row({ size, ampacity }: { size: number; ampacity: number }) {
  const use =
    size <= 1.5
      ? "Penerangan"
      : size <= 2.5
        ? "Stopkontak"
        : size <= 6
          ? "Grup besar / AC"
          : "Instalasi utama";
  return (
    <>
      <div className="bg-card p-2.5">{size} mm²</div>
      <div className="bg-card p-2.5">{ampacity} A</div>
      <div className="bg-card p-2.5 text-muted-foreground">{use}</div>
    </>
  );
}
