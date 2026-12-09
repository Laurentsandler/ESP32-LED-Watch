import { ESP32_C3FH4 } from "./imports/ESP32_C3FH4"
import { XL_1615RGBC_2812B as LED } from "./imports/XL_1615RGBC_2812B"
import { TP4054_42_SOT25R as TP4054 } from "./imports/TP4054_42_SOT25R"
import { AP2112K_3_3TRG1_MS_ as LDO } from "./imports/AP2112K_3_3TRG1_MS_"
import { A_40MHZ_2016_9PF_10PPM as XTAL } from "./imports/A_40MHZ_2016_9PF_10PPM"
import { RFECA3216060A1T as ANT } from "./imports/RFECA3216060A1T"
import { AO3401A } from "./imports/AO3401A"
import { A_2N7002 } from "./imports/A_2N7002"
import { SF32WK32768D31T002 as XTAL32K } from "./imports/SF32WK32768D31T002"
import { CAP1203_1_AC3_TR as CAP1203 } from "./imports/CAP1203_1_AC3_TR"
import { TYPE_C_16PIN_2MD_073_ as USBC } from "./imports/TYPE_C_16PIN_2MD_073_"

// 30 mm round watch PCB.
// Front (top)  = 8 RGB LEDs + their decoupling caps only.
// Back (bottom) = all electronics (single-sided electronics side, no LEDs).
const R = 15
// Round board with a small flat at 6 o'clock so the USB-C mouth sits flush with the edge
const FLAT_Y = -14.12
const a0 = Math.asin(FLAT_Y / R)
const outline = Array.from({ length: 61 }, (_, i) => {
  const a = a0 + (i / 60) * (Math.PI - 2 * a0)
  return { x: R * Math.cos(a), y: R * Math.sin(a) }
})
const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return { pcbX: r * Math.cos(a), pcbY: r * Math.sin(a) }
}
// F1 = 3 o'clock, then every 45 deg CCW: F3 = 12, F5 = 9, F7 = 6 o'clock
const ledAngle = (i: number) => i * 45
const ANT_DEG = 112.5 // antenna moved to ~11 o'clock (between F3 and F4)
const rot = (x: number, y: number, d: number) => { const a = (d * Math.PI) / 180; return { pcbX: x * Math.cos(a) - y * Math.sin(a), pcbY: x * Math.sin(a) + y * Math.cos(a) } }

// All part numbers verified in JLCPCB parts library (stock checked Dec 2026).
// base = JLC Basic (no extended-part fee)
const JLC: Record<string, string> = {
  "100nF": "C1525", // base  CL05B104KO5NNNC
  "1uF": "C52923", // base  CL05A105KA5NQNC
  "10uF": "C15525", // base  CL05A106MQ5NUNC
  "10nF": "C15195", // base  CL05B103KB5NNNC
  "12pF": "C1547", // base  0402CG120J500NT (C0G)
  "1pF": "C1550", // pref  0402CG1R0C500NT (C0G, no extended fee)
  "18pF": "C1549", // base  0402CG180J500NT (C0G)
  "0R": "C17168", // base  0402WGF0000TCE
  "10k": "C25744", // base  0402WGF1002TCE
  "100k": "C25741", // base  0402WGF1003TCE
  "1M": "C26083", // base  0402WGF1004TCE
  "22": "C25092", // base  0402WGF220JTCE
  "5.1k": "C25905", // base  0402WGF5101TCE
  "2nH": "C18216", // ext   Murata LQG15HS2N0S02D, 900 mA
}
const B = { layer: "bottom" as const }
type P = { name: string; x: number; y: number; a: string; b?: string; rot?: number; sx: number; sy: number; sec: string; srot?: number }
const Cap = (p: P & { c: string }) => (
  <capacitor name={p.name} capacitance={p.c} footprint="0402" {...B} pcbX={p.x} pcbY={p.y} pcbRotation={p.rot ?? 0}
    supplierPartNumbers={{ jlcpcb: [JLC[p.c]] }}
    schX={p.sx} schY={p.sy} schRotation={p.srot ?? 270} schSectionName={p.sec}
    connections={{ pin1: p.a, pin2: p.b ?? "net.GND" }} />
)
const Res = (p: P & { r: string }) => (
  <resistor name={p.name} resistance={p.r} footprint="0402" {...B} pcbX={p.x} pcbY={p.y} pcbRotation={p.rot ?? 0}
    supplierPartNumbers={{ jlcpcb: [JLC[p.r]] }}
    schX={p.sx} schY={p.sy} schRotation={p.srot ?? 270} schSectionName={p.sec}
    connections={{ pin1: p.a, pin2: p.b! }} />
)
const Ind = (p: P & { l: string }) => (
  <inductor name={p.name} inductance={p.l.replace("nH", "") + "nH"} footprint="0402" {...B} pcbX={p.x} pcbY={p.y} pcbRotation={p.rot ?? 0}
    supplierPartNumbers={{ jlcpcb: [JLC[p.l]] }}
    schX={p.sx} schY={p.sy} schRotation={p.srot ?? 0} schSectionName={p.sec}
    connections={{ pin1: p.a, pin2: p.b! }} />
)
const Pad = (p: { name: string; net: string; x: number; y: number; d?: number; sx: number; sy: number }) => (
  <testpoint name={p.name} footprintVariant="pad" padShape="circle" padDiameter={`${p.d ?? 1.5}mm`} {...B}
    pcbX={p.x} pcbY={p.y} connections={{ pin1: p.net }} schX={p.sx} schY={p.sy} schSectionName="PWR" />
)
// Large battery solder pads right at the board edge (3.2 x 2.4 mm, 0.35 mm from edge)
const BatPad = (p: { name: string; net: string; deg: number; sy: number }) => (
  <testpoint name={p.name} footprintVariant="pad" padShape="rect" width="3.2mm" height="2.4mm" {...B}
    {...polar(13.0, p.deg)} pcbRotation={p.deg} connections={{ pin1: p.net }}
    schX={-14} schY={p.sy} schSectionName="PWR" />
)

export default () => (
  <board outline={outline} layers={4} thickness="0.8mm" routeRemaining={true} pcbStyle={{ viaPadDiameter: "0.45mm", viaHoleDiameter: "0.2mm" }}>
    <net name="GND" isGroundNet />
    <net name="VBUS" isPowerNet />
    <net name="VBAT" isPowerNet />
    <net name="V3V3" isPowerNet />
    <net name="V3V3_RF" isPowerNet />
    <net name="VLED" isPowerNet />
    <schematicsection name="PWR" displayName="Charging / Power" />
    <schematicsection name="MCU" displayName="ESP32-C3" />
    <schematicsection name="LED" displayName="RGB LEDs" />

    {/* GND planes on both layers; antenna area kept free of copper (both layers) */}
    <copperpour connectsTo="net.GND" layer="bottom" clearance="0.25mm" boardEdgeMargin="0.3mm" />
    <copperpour connectsTo="net.GND" layer="inner1" clearance="0.2mm" boardEdgeMargin="0.3mm" />
    <copperpour connectsTo="net.GND" layer="top" clearance="0.2mm" boardEdgeMargin="0.3mm" />
    {/* Antenna clearance per Walsin RFECA3216060A1T datasheet (8.0 x 3.0 mm no-ground at board edge), on ALL layers.
        Top is 7.4 mm wide so it clears the F2/F3 LED pads. */}
    {/* rotated clearance approximated by 5 axis-aligned strips (keepout rotation is not supported) */}
    {[-2, -1, 0, 1, 2].map((k) => <keepout key={`ko_top_${k}`} shape="rect" {...rot(k * 1.48, 13.2, ANT_DEG - 90)} width="1.78mm" height="3.6mm" layer="top" excludeRefs={[".ANT1", ".F3", ".F4"]} />)}
    {[-2, -1, 0, 1, 2].map((k) => <keepout key={`ko_inner1_${k}`} shape="rect" {...rot(k * 1.60, 13.2, ANT_DEG - 90)} width="1.92mm" height="3.6mm" layer="inner1" excludeRefs={[".ANT1"]} />)}
    {[-2, -1, 0, 1, 2].map((k) => <keepout key={`ko_inner2_${k}`} shape="rect" {...rot(k * 1.60, 13.2, ANT_DEG - 90)} width="1.92mm" height="3.6mm" layer="inner2" excludeRefs={[".ANT1"]} />)}
    {[-2, -1, 0, 1, 2].map((k) => <keepout key={`ko_bottom_${k}`} shape="rect" {...rot(k * 1.60, 13.2, ANT_DEG - 90)} width="1.92mm" height="3.6mm" layer="bottom" excludeRefs={[".ANT1", ".C21"]} />)}

    {/* ---------------- Power: pogo pads, battery pads, charger, LDO ---------------- */}
    {/* USB-C 16-pin (SHOU HAN TYPE-C 16PIN 2MD(073), C2765186, ~$0.075): charging + native USB flashing */}
    <USBC name="J1" {...B} pcbX={0} pcbY={-8.4} schX={-14} schY={2} schSectionName="PWR"
      connections={{ VBUS1: "net.VBUS", VBUS2: "net.VBUS", GND1: "net.GND", GND2: "net.GND", EH1: "net.GND", EH2: "net.GND",
        Dp1: "net.PAD_DP", Dp2: "net.PAD_DP", Dn1: "net.PAD_DM", Dn2: "net.PAD_DM", CC1: "net.CC1", CC2: "net.CC2" }}
      noConnect={["SBU1", "SBU2"]} />
    <Res name="R12" r="5.1k" x={-5.7} y={-8.4} rot={90} a="net.CC1" b="net.GND" sx={-12} sy={-1.5} sec="PWR" />
    <Res name="R13" r="5.1k" x={5.7} y={-8.4} rot={90} a="net.CC2" b="net.GND" sx={-11} sy={-1.5} sec="PWR" />
    <BatPad name="BAT_P" net="net.VBAT" deg={202.5} sy={-3} />
    <BatPad name="BAT_N" net="net.GND" deg={22.5} sy={-4.5} />

    <TP4054 name="U2" {...B} pcbX={-6.6} pcbY={-3.45} schX={-10} schY={2} schSectionName="PWR"
      connections={{ VCC: "net.VBUS", GND: "net.GND", BAT: "net.VBAT", PROG: "net.PROG", CHRG: "net.CHRG" }} />
    <Cap name="C1" c="1uF" x={-9.2} y={-4.3} rot={90} a="net.VBUS" sx={-11.8} sy={0} sec="PWR" />
    <Cap name="C2" c="10uF" x={-4.0} y={-3.6} rot={90} a="net.VBAT" sx={-8} sy={0} sec="PWR" />
    {/* PROG 10k -> 100 mA charge current (suits 100-200 mAh watch cell) */}
    <Res name="R1" r="10k" x={-7.0} y={-6.8} rot={0} a="net.PROG" b="net.GND" sx={-10} sy={-0.5} sec="PWR" />

    <LDO name="U3" {...B} pcbX={7.56} pcbY={3.2} schX={-10} schY={-3.5} schSectionName="PWR"
      connections={{ VIN: "net.VBAT", EN: "net.VBAT", GND: "net.GND", VOUT: "net.V3V3" }} />
    <Cap name="C3" c="1uF" x={7.56} y={0.95} rot={0} a="net.VBAT" sx={-11.8} sy={-5} sec="PWR" />
    <Cap name="C4" c="10uF" x={7.2} y={5.85} rot={180} a="net.V3V3" sx={-8} sy={-5} sec="PWR" />

    {/* Battery voltage sense, ~2 uA */}
    <Res name="R2" r="1M" x={1.0} y={11.65} rot={90} a="net.VBAT" b="net.VBAT_SENSE" sx={-6.4} sy={-2.4} sec="PWR" />
    <Res name="R3" r="1M" x={2.2} y={11.65} rot={270} a="net.VBAT_SENSE" b="net.GND" sx={-6} sy={-5} sec="PWR" />
    <Cap name="C5" c="100nF" x={3.4} y={11.65} rot={270} a="net.VBAT_SENSE" sx={-4.8} sy={-5} sec="PWR" />

    {/* USB D+/D- 22R series (Espressif checklist) */}
    <Res name="R10" r="22" x={-3.45} y={-1.6} rot={270} a="net.PAD_DM" b="net.USB_DM" sx={-12} sy={2.5} srot={0} sec="PWR" />
    <Res name="R11" r="22" x={-2.25} y={-1.6} rot={270} a="net.PAD_DP" b="net.USB_DP" sx={-12} sy={1} srot={0} sec="PWR" />

    {/* ---------------- ESP32-C3FH4 (4 MB flash in-package) ---------------- */}
    <ESP32_C3FH4 name="U1" {...B} pcbX={0} pcbY={2.5} pcbRotation={90} schX={0} schY={0} schSectionName="MCU"
      noConnect={["SPIHD", "SPIWP", "SPICS0", "SPICLK", "SPID", "SPIQ", "MTCK", "MTDO", "MTDI"]}
      connections={{
        VDDA1: "net.V3V3", VDDA2: "net.V3V3", VDD3P31: "net.V3V3_RF", VDD3P32: "net.V3V3_RF",
        VDD3P3_RTC: "net.V3V3", VDD3P3_CPU: "net.V3V3", EP: "net.GND",
        VDD_SPI: "net.VDD_SPI", CHIP_EN: "net.EN",
        LNA_IN: "net.RF_IN", XTAL_P: "net.XP_CHIP", XTAL_N: "net.XN",
        GPIO18: "net.USB_DM", GPIO19: "net.USB_DP",
        U0TXD: "net.LED_DIN", GPIO10: "net.LED_ON",  GPIO3: "net.TOUCH",
        MTMS: "net.VBAT_SENSE", U0RXD: "net.CHRG",
        GPIO2: "net.SDA", GPIO8: "net.SCL", GPIO9: "net.IO9",
      }} />
    {/* 3V3 bulk + per-pin decoupling (Espressif ref): */}
    <Cap name="C6" c="10uF" x={4.0} y={-2.6} rot={90} a="net.V3V3" sx={4} sy={-3} sec="MCU" />
    <Cap name="C7" c="1uF" x={-4.1} y={5.15} rot={0} a="net.V3V3" sx={5.2} sy={-3} sec="MCU" />
    <Cap name="C17" c="10nF" x={-7.4} y={4.8} rot={90} a="net.V3V3" sx={6.4} sy={-5.5} sec="MCU" />
    <Cap name="C8" c="100nF" x={2.2} y={-1.6} rot={90} a="net.V3V3" sx={6.4} sy={-3} sec="MCU" />
    <Cap name="C9" c="100nF" x={3.9} y={3.4} rot={90} a="net.V3V3" sx={7.6} sy={-3} sec="MCU" />
    {/* VDD3P3 (pins 2/3, PA supply): 2.0 nH series + 1 uF at pins */}
    <Ind name="L2" l="2nH" x={-1.65} y={8.85} rot={90} a="net.V3V3" b="net.V3V3_RF" sx={4} sy={-6} sec="MCU" />
    <Cap name="C18" c="1uF" x={-1.75} y={6.6} rot={90} a="net.V3V3_RF" sx={5.2} sy={-7} sec="MCU" />
    <Cap name="C10" c="1uF" x={1.0} y={-1.6} rot={90} a="net.VDD_SPI" sx={8.8} sy={-3} sec="MCU" />
    <Res name="R4" r="10k" x={5.0} y={4.4} rot={270} a="net.V3V3" b="net.EN" sx={4} sy={3} sec="MCU" />
    <Cap name="C11" c="1uF" x={5.0} y={8.5} rot={270} a="net.EN" sx={5.2} sy={3} sec="MCU" />
    {/* strapping: GPIO2/8/9 pulled up -> normal SPI boot. No button needed:
        flashing works over native USB (esptool auto-reset). Emergency download mode:
        short TP_IO9 to GND while plugging in. */}
    <Res name="R5" r="10k" x={4.6} y={6.5} rot={90} a="net.V3V3" b="net.SDA" sx={6.4} sy={3} sec="MCU" />
    <Res name="R6" r="10k" x={3.9} y={1.4} rot={90} a="net.V3V3" b="net.SCL" sx={7.6} sy={3} sec="MCU" />
    <Res name="R7" r="10k" x={5.0} y={1.4} rot={90} a="net.V3V3" b="net.IO9" sx={8.8} sy={3} sec="MCU" />
    <testpoint name="TP_IO9" footprintVariant="pad" padShape="circle" padDiameter="1mm" {...B} pcbX={9.4} pcbY={-8.6}
      connections={{ pin1: "net.IO9" }} schX={10} schY={1} schSectionName="MCU" />

    {/* 40 MHz crystal, +-10 ppm, CL 9 pF -> 12 pF load caps; 24 nH series on XTAL_P (Espressif ref) */}
    <XTAL name="Y1" loadCapacitance="9pF" {...B} pcbX={-5.4} pcbY={2.0} pcbRotation={180} schX={-4} schY={4} schSectionName="MCU"
      connections={{ pin1: "net.XP", pin3: "net.XN", pin2: "net.GND", pin4: "net.GND" }} />
    <Res name="R16" r="0R" x={-5.6} y={3.85} rot={0} a="net.XP_CHIP" b="net.XP" sx={-6.5} sy={5.2} srot={0} sec="MCU" />
    <Cap name="C12" c="12pF" x={-7.6} y={2.6} rot={90} a="net.XP" sx={-5.5} sy={3} sec="MCU" />
    <Cap name="C13" c="12pF" x={-4.7} y={-0.15} rot={90} a="net.XN" sx={-2.5} sy={3} sec="MCU" />

    {/* RF CLC pi-match. Starting values = Espressif ESP32-C3 reference (C 1.2-1.8 pF, L 2.0-3.0 nH).
        Must be confirmed with a VNA on an assembled board inside the case (see notes). */}
    <Cap name="C14" c="1pF" x={-4.3} y={6.4} rot={0} a="net.RF_IN" sx={-5.5} sy={-3} sec="MCU" />
    <Ind name="L1" l="2nH" x={-2.85} y={7.4} rot={270} a="net.RF_IN" b="net.RF_ANT" sx={-4} sy={-2} srot={180} sec="MCU" />
    <Cap name="C15" c="1pF" x={-4.3} y={8.3} rot={0} a="net.RF_ANT" sx={-2.5} sy={-3} sec="MCU" />
    <ANT name="ANT1" {...B} {...polar(12.6, ANT_DEG)} pcbRotation={ANT_DEG - 90} schX={-2.5} schY={-0.5} schSectionName="MCU"
      connections={{ pin1: "net.RF_ANT", pin2: "net.ANT_TUNE" }} />
    {/* Walsin eval-board tuning element on antenna pin 2 -> GND. Not populated (open) by default; fit 0R / pF / nH while tuning. */}
    <capacitor name="C21" capacitance="0pF" footprint="0402" doNotPlace {...B} {...rot(-4.1, 12.6, ANT_DEG - 90)} pcbRotation={ANT_DEG}
      schX={-1.5} schY={-2.1} schRotation={270} schSectionName="MCU" connections={{ pin1: "net.ANT_TUNE", pin2: "net.GND" }} />

    {/* ---------------- 32.768 kHz crystal for the ESP32 RTC (deep-sleep timekeeping, CONFIG_RTC_CLK_SRC_EXT_CRYS) ----------------
        SF32WK32768D31T002 (C271654): +-20 ppm, CL 12.5 pF, ESR 70k (Espressif limit 70k) -> 2 x 18 pF load caps. */}
    <XTAL32K name="Y2" loadCapacitance="12.5pF" {...B} pcbX={0.08} pcbY={7.7} pcbRotation={270} schX={-4} schY={7.3} schSectionName="MCU"
      />
    <trace from=".Y2 > .pin1" to="net.X32K_N" maxViaCount={2} maxLength={12} />
    <trace from=".Y2 > .pin2" to="net.X32K_P" maxViaCount={2} maxLength={12} />
    <trace from=".U1 > .XTAL_32K_N" to="net.X32K_N" />
    {/* hand-routed down the left side of Y2 (points in U1's rotated frame: local = (boardY - 2.5, -boardX)) */}
    <trace from=".U1 > .XTAL_32K_P" to=".Y2 > .pin2" pcbPath={[{ x: 3.1, y: 0.25 }, { x: 3.1, y: 0.55 }, { x: 3.7, y: 1.15 }, { x: 6.36, y: 1.15 }]} />
    <Cap name="C19" c="18pF" x={-0.5} y={10.4} rot={0} a="net.X32K_P" sx={-5.5} sy={7} sec="MCU" />
    <Cap name="C22" c="18pF" x={2.2} y={6.54} rot={180} a="net.X32K_N" sx={-2.5} sy={7} sec="MCU" />

    {/* ---------------- Capacitive touch: Microchip CAP1203 on the shared I2C bus (addr 0x28, RTC is 0x51) ----------------
        Fully configurable from the ESP32: raw delta counts, sensitivity/gain, thresholds, calibration, averaging,
        standby (~5 uA). ALERT# (open-drain, active-low) -> GPIO3 for deep-sleep wake (ext wake on LOW). CS2/CS3 unused. */}
    <CAP1203 name="U5" {...B} pcbX={7.6} pcbY={8.65} schX={10} schY={7} schSectionName="MCU"
      connections={{ VDD: "net.V3V3", GND: "net.GND", EP: "net.GND", SMDATA: "net.SDA", SMCLK: "net.SCL", N_ALERT: "net.TOUCH", CS1: "net.TOUCH_PAD" }}
      noConnect={["CS2", "CS3"]} />
    <Cap name="C20" c="100nF" x={7.6} y={11.35} rot={0} a="net.V3V3" sx={12.5} sy={7} sec="MCU" />
    <Res name="R15" r="100k" x={10} y={7.8} rot={90} a="net.V3V3" b="net.TOUCH" sx={13.5} sy={7} sec="MCU" />
    {/* Touch: 2 x 2 mm exposed solder pad on the front. Solder a short thin wire from here to a copper/aluminium
        foil electrode glued inside the plastic case. Pad sits right above U5 (CAP1203 CS1) to keep the sensitive line short. */}
    <testpoint name="TP_TOUCH" footprintVariant="pad" padShape="rect" width="2mm" height="2mm" pcbX={6.2} pcbY={5.6}
      connections={{ pin1: "net.TOUCH_PAD" }} schX={10} schY={9} schSectionName="MCU" />

    {/* ---------------- LED power switch (0 uA when off) ---------------- */}
    <AO3401A name="Q1" {...B} pcbX={7.2} pcbY={-1.6} schX={14} schY={4} schSectionName="LED"
      connections={{ S: "net.VBAT", D: "net.VLED", G: "net.LED_PG" }} />
    <Res name="R8" r="100k" x={9.6} y={-2.2} rot={90} a="net.VBAT" b="net.LED_PG" sx={12.5} sy={4} sec="LED" />
    <A_2N7002 name="Q2" {...B} pcbX={7.6} pcbY={-5.3} schX={14} schY={1.5} schSectionName="LED"
      connections={{ D: "net.LED_PG", S: "net.GND", G: "net.LED_ON" }} />
    <Res name="R9" r="100k" x={7.0} y={-8.4} rot={90} a="net.LED_ON" b="net.GND" sx={12.5} sy={1.2} sec="LED" />
    <Cap name="C16" c="10uF" x={10.2} y={-6.0} rot={90} a="net.VLED" sx={16} sy={4} sec="LED" />

    {/* ---------------- 8x addressable RGB LEDs, front side only ---------------- */}
    {Array.from({ length: 8 }, (_, i) => (
      <LED key={`F${i}`} name={`F${i + 1}`} {...polar(12.4, ledAngle(i))} pcbRotation={ledAngle(i)}
        schX={18 + (i % 4) * 3} schY={i < 4 ? 4 : 0.5} schSectionName="LED"
        connections={{ VDD: "net.VLED", GND: "net.GND", DIN: i === 0 ? "net.LED_DIN" : `net.D${i}`, ...(i < 7 ? { DOUT: `net.D${i + 1}` } : {}) }}
        {...(i === 7 ? { noConnect: ["DOUT"] } : {})} />
    ))}
    {/* one 100 nF per LED, right beside it on the same ring (stays inside the LED ring footprint) */}
    {Array.from({ length: 8 }, (_, i) => (
      <capacitor key={`CF${i}`} name={`CF${i + 1}`} capacitance="100nF" footprint="0402" supplierPartNumbers={{ jlcpcb: ["C1525"] }}
        {...polar(12.4, ledAngle(i) + (i === 3 ? 16 : i % 2 ? -16 : -12))} pcbRotation={ledAngle(i) + 180}
        schX={18 + (i % 4) * 3} schY={i < 4 ? -3 : -5.5} schRotation={270} schSectionName="LED"
        connections={{ pin1: "net.VLED", pin2: "net.GND" }} />
    ))}
  </board>
)
