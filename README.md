# ESP32 LED Watch

A tiny, ultra-low-power watch: a **30 mm round PCB** with **8 individually addressable RGB LEDs** on the front that show the time like clock hands, a **32.768 kHz crystal-clocked RTC** so it keeps time in deep sleep with Wi-Fi off, a **capacitive touch** button through the plastic case, and **USB-C** charging + flashing.

[![View PCB on KiCanvas](https://hack.club/pcb-badge)](https://kicanvas.org/?repo=https://github.com/Laurentsandler/ESP32-LED-Watch/tree/main/pcb/kicad)

<!-- TODO: hero photo / render of the finished watch -->
![Watch render](images/render_full.png)

## Why I made it
<!-- TODO: 2-3 sentences in your own words: what inspired you, what you wanted to learn -->
_TODO_

## Features
- **ESP32-C3FH4** (RISC-V, Wi-Fi + BLE, 4 MB flash in package) – ~5 µA deep sleep
- **8× XL-1615RGBC-2812B** addressable RGB LEDs (1.6 × 1.5 × 0.6 mm) at 12/1:30/3/4:30/6/7:30/9/10:30
- **32.768 kHz crystal** (±20 ppm) on the ESP32's RTC pins, keeps time through deep sleep
- **Microchip CAP1203** I²C capacitive touch – raw counts, sensitivity & threshold fully configurable in firmware; wire to a foil electrode inside the case
- **USB-C** (16-pin) charging + native USB flashing, no button needed
- **TP4054** Li-ion charger (100 mA), **AP2112K-3.3** 2 µA-Iq 600 mA LDO
- LED rail switched off by a P-MOSFET → **0 µA** LED leakage when dark
- 4-layer, 0.8 mm, all 0402 passives, JLCPCB-assembled (both sides), only 9 JLC extended parts

## How it works
| Side | Contents |
|---|---|
| Front (top) | 8 RGB LEDs + decoupling, 2×2 mm touch-wire pad, ground pour |
| Back (bottom) | ESP32-C3, 40 MHz + 32.768 kHz crystals, chip antenna (~11 o'clock, keep-out on all layers), touch IC, charger, LDO, LED switch, USB-C, battery pads |

Touch the case → CAP1203 pulls GPIO3 low → ESP32 wakes, reads its RTC, shows hour (orange) and minute (blue) for 4 s, then deep-sleeps again.

### Pinout (ESP32-C3)
| GPIO | Function |
|---|---|
| 0 / 1 | 32.768 kHz crystal |
| 2 / 8 | I²C SDA / SCL (touch 0x28) |
| 3 | Touch ALERT# (wake) |
| 4 | Battery voltage (1M/1M divider) |
| 10 | LED power enable |
| 18 / 19 | USB D− / D+ |
| 20 | Charger CHRG# |
| 21 | LED data |
| 9 | Boot strap (TP_IO9 pad) |

## Pictures
### PCB
| Layout | 3D |
|---|---|
| ![PCB](images/pcb.png) | ![PCB 3D](images/pcb_3d.png) |

Top / bottom: [pcb_top.svg](images/pcb_top.svg) · [pcb_bottom.svg](images/pcb_bottom.svg)

### Schematic
![Schematic](images/schematic.png)

### CAD / full assembly
<!-- TODO: screenshot of the full CAD assembly (case + PCB + battery) -->
![Full CAD assembly](images/cad_assembly.png)

## Repository layout
```
BOM.csv                  bill of materials (with links, total incl. shipping)
JOURNAL.md               build journal
cad/                     case CAD: .step + source (.f3d / Onshape link)   <- TODO
pcb/tscircuit/           PCB source (tscircuit, index.circuit.tsx)
pcb/kicad/               KiCad project (+ EasyEDA import zips)
pcb/production/          Gerbers, JLCPCB BOM + CPL
pcb/3d/                  PCB STEP model (for the CAD assembly)
firmware/                ESP-IDF firmware
images/                  screenshots + journal images
```

## Building one
1. Order `pcb/production/Watch_Gerbers.zip` at JLCPCB: **4 layers, 0.8 mm, PCBA both sides**, upload `Watch_BOM_JLCPCB.csv` + `Watch_CPL_JLCPCB.csv` and check rotations in the preview (antenna pin-1 mark away from C21).
2. Print the case from `cad/`.
3. Solder the 501220 LiPo (red → **BAT_P**, black → **BAT_N**; insulate the back with Kapton), and a thin wire from **TP_TOUCH** to a foil electrode glued inside the lid.
4. Flash: see [firmware/README.md](firmware/README.md).

## Battery
**501220 LiPo (12 × 20 × 5 mm, 80 mAh)**: about the largest standard cell that fits flat on the back without covering the USB-C connector; it stays inside the round edge and clears the battery pads and antenna. Estimated life (not measured): ~2.5–3.5 weeks at ~50 time checks/day, ~9 days at 150/day. Always-on LEDs would last only ~2–8 h.

## Known limitations / TODO
- Timekeeping is ±20 ppm (~10 min/year); after a full battery disconnect the time resets to the firmware build time.
- RF matching network (C14/L1/C15, C21) uses Espressif reference starting values – tune with a VNA in the final case for best range.
- LEDs need ≥3.5 V; firmware disables them below ~3.45 V.

## Bill of Materials
Prices: for 2 assembled boards (5 PCBs fabricated, JLC minimum); JLC may round small parts up to its minimum order quantity; EUR items converted at ~1.10 USD/EUR. Rows marked TODO/ESTIMATE must be filled from your own quote. Full CSV: [BOM.csv](BOM.csv)

| Item | MPN | Designators | Qty/board | Unit (USD) | Total x2 (USD) | Link |
|---|---|---|---|---|---|---|
| TYPE-C 16PIN 2MD(073) | TYPE-C 16PIN 2MD(073) | J1 | 1 | 0.0751 | 0.15 | [link](https://www.lcsc.com/product-detail/C2765186.html) |
| 5.1k | 0402WGF5101TCE | R12,R13 | 2 | 0.0008 | 0.00 | [link](https://www.lcsc.com/product-detail/C25905.html) |
| TP4054-42-SOT25R | TP4054-42-SOT25R | U2 | 1 | 0.1321 | 0.26 | [link](https://www.lcsc.com/product-detail/C32574.html) |
| 1u | CL05A105KA5NQNC | C1,C3,C7,C18,C10,C11 | 6 | 0.0053 | 0.06 | [link](https://www.lcsc.com/product-detail/C52923.html) |
| 10u | CL05A106MQ5NUNC | C2,C4,C6,C16 | 4 | 0.0190 | 0.15 | [link](https://www.lcsc.com/product-detail/C15525.html) |
| 10k | 0402WGF1002TCE | R1,R4,R5,R6,R7 | 5 | 0.0010 | 0.01 | [link](https://www.lcsc.com/product-detail/C25744.html) |
| AP2112K-3.3TRG1(MS) | AP2112K-3.3TRG1(MS) | U3 | 1 | 0.0796 | 0.16 | [link](https://www.lcsc.com/product-detail/C22365427.html) |
| 1M | 0402WGF1004TCE | R2,R3 | 2 | 0.0010 | 0.00 | [link](https://www.lcsc.com/product-detail/C26083.html) |
| 100n | CL05B104KO5NNNC | C5,C8,C9,C20,CF1,CF2,CF3,CF4,CF5,CF6,CF7,CF8 | 12 | 0.0021 | 0.05 | [link](https://www.lcsc.com/product-detail/C1525.html) |
| 22 | 0402WGF220JTCE | R10,R11 | 2 | 0.0010 | 0.00 | [link](https://www.lcsc.com/product-detail/C25092.html) |
| ESP32-C3FH4 | ESP32-C3FH4 | U1 | 1 | 2.1906 | 4.38 | [link](https://www.lcsc.com/product-detail/C2858491.html) |
| 10n | CL05B103KB5NNNC | C17 | 1 | 0.0038 | 0.01 | [link](https://www.lcsc.com/product-detail/C15195.html) |
| 2n | LQG15HS2N0S02D | L2,L1 | 2 | 0.0218 | 0.09 | [link](https://www.lcsc.com/product-detail/C18216.html) |
| 40MHZ/2016/9PF/10PPM | 40MHZ/2016/9PF/10PPM | Y1 | 1 | 0.1722 | 0.34 | [link](https://www.lcsc.com/product-detail/C47089358.html) |
| 0 | 0402WGF0000TCE | R16 | 1 | 0.0012 | 0.00 | [link](https://www.lcsc.com/product-detail/C17168.html) |
| 12p | 0402CG120J500NT | C12,C13 | 2 | 0.0019 | 0.01 | [link](https://www.lcsc.com/product-detail/C1547.html) |
| 1p | 0402CG1R0C500NT | C14,C15 | 2 | 0.0026 | 0.01 | [link](https://www.lcsc.com/product-detail/C1550.html) |
| RFECA3216060A1T | RFECA3216060A1T | ANT1 | 1 | 0.0472 | 0.09 | [link](https://www.lcsc.com/product-detail/C127620.html) |
| SF32WK32768D31T002 | SF32WK32768D31T002 | Y2 | 1 | 0.1664 | 0.33 | [link](https://www.lcsc.com/product-detail/C271654.html) |
| 18p | 0402CG180J500NT | C19,C22 | 2 | 0.0018 | 0.01 | [link](https://www.lcsc.com/product-detail/C1549.html) |
| CAP1203-1-AC3-TR | CAP1203-1-AC3-TR | U5 | 1 | 1.7276 | 3.46 | [link](https://www.lcsc.com/product-detail/C2652075.html) |
| 100k | 0402WGF1003TCE | R15,R8,R9 | 3 | 0.0010 | 0.01 | [link](https://www.lcsc.com/product-detail/C25741.html) |
| AO3401A | AO3401A | Q1 | 1 | 0.0792 | 0.16 | [link](https://www.lcsc.com/product-detail/C15127.html) |
| 2N7002 | 2N7002 | Q2 | 1 | 0.0151 | 0.03 | [link](https://www.lcsc.com/product-detail/C8545.html) |
| XL-1615RGBC-2812B | XL-1615RGBC-2812B | F1,F2,F3,F4,F5,F6,F7,F8 | 8 | 0.0591 | 0.95 | [link](https://www.lcsc.com/product-detail/C5349954.html) |
| PCB fabrication | 4-layer, 0.8 mm, 30 mm round, 5 pcs fabricated (JLC minimum) |  | 1 | 8.00 | 8.00 | [link](https://jlcpcb.com/quote) |
| PCBA setup + stencil | Standard PCBA, both sides, 2 boards assembled |  | 1 | 40.00 | 40.00 | [link](https://jlcpcb.com/quote) |
| Extended part loading fee | 9 extended parts x $3 |  | 9 | 3.00 | 27.00 | [link](https://jlcpcb.com/quote) |
| LiPo battery | 501220 3.7V 80mAh 12x20x5mm (2-pack, EUR 9.90) | BAT_P/BAT_N | 1 | 10.89 | 10.89 | [link](https://www.amazon.fr/dp/B0H2Y86LWW) |
| Copper foil tape | Touch electrode on case lid | TP_TOUCH | 1 | 0.00 | 0.00 | TODO product link |
| Wire | Thin wire pad -> foil |  | 1 | 0.00 | 0.00 | TODO product link |
| 3D-printed case | PLA/PETG, pro-rated filament |  | 1 | 0.00 | 0.00 | TODO |
| Watch strap | 20 mm nylon loop band |  | 1 | 1.10 | 2.20 | [link](https://fr.aliexpress.com/item/1005007226582212.html) |
| Shipping | JLCPCB shipping |  | 1 | 0.00 | 0.00 | [link](https://jlcpcb.com/quote) |
| **Total including shipping** | | | | | **98.81** | |
