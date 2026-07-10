import { KwVaCalculator } from "./kw-va";
import { CableCalculator } from "./cable";
import { McbCalculator } from "./mcb";
import { SolarCalculator } from "./solar";
import { LoadCalculator } from "./load";

/** Maps a calculator slug to its interactive widget. */
export function CalculatorWidget({ slug }: { slug: string }) {
  switch (slug) {
    case "kw-ke-va":
      return <KwVaCalculator mode="kw-to-va" />;
    case "va-ke-kw":
      return <KwVaCalculator mode="va-to-kw" />;
    case "ukuran-kabel":
      return <CableCalculator />;
    case "sizing-mcb":
      return <McbCalculator />;
    case "panel-surya":
      return <SolarCalculator />;
    case "beban-listrik":
      return <LoadCalculator />;
    default:
      return null;
  }
}
