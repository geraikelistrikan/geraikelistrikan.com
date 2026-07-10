"use client";

import { useState } from "react";
import { kwToVa, vaToKw } from "@/lib/calculators";
import { CalcLayout, Field, NumberInput, ResultStat, num, fmt } from "./calc-ui";

export function KwVaCalculator({ mode }: { mode: "kw-to-va" | "va-to-kw" }) {
  const isKwToVa = mode === "kw-to-va";
  const [power, setPower] = useState(isKwToVa ? "2.2" : "2750");
  const [pf, setPf] = useState("0.8");

  const p = num(power);
  const factor = num(pf, 0.8);

  return (
    <CalcLayout
      form={
        <>
          <Field
            label={isKwToVa ? "Daya Nyata (kW)" : "Daya Semu (VA)"}
            hint={isKwToVa ? "Contoh: 2.2 untuk 2200 watt" : "Contoh: 2750"}
          >
            <NumberInput value={power} onChange={(e) => setPower(e.target.value)} />
          </Field>
          <Field label="Faktor Daya (cos φ)" hint="Umumnya 0.8 untuk rumah, 0.85–0.9 industri">
            <NumberInput value={pf} step="0.05" min="0" max="1" onChange={(e) => setPf(e.target.value)} />
          </Field>
        </>
      }
      results={
        isKwToVa ? (
          <>
            <ResultStat label="Daya Semu" value={`${fmt(kwToVa(p, factor).va, 0)} VA`} accent />
            <ResultStat label="Dalam kVA" value={`${fmt(kwToVa(p, factor).kva, 2)} kVA`} />
            <ResultStat
              label="Rekomendasi"
              value={`≈ ${fmt(Math.ceil(kwToVa(p, factor).va / 100) * 100, 0)} VA`}
              sub="Dibulatkan ke atas untuk pemilihan genset/UPS"
            />
          </>
        ) : (
          <>
            <ResultStat label="Daya Nyata" value={`${fmt(vaToKw(p, factor).watt, 0)} W`} accent />
            <ResultStat label="Dalam kW" value={`${fmt(vaToKw(p, factor).kw, 2)} kW`} />
            <ResultStat
              label="Faktor daya dipakai"
              value={`${factor}`}
              sub="P = S × cos φ"
            />
          </>
        )
      }
    />
  );
}
