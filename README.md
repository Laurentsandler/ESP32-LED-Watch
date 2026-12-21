# ESP32 LED Watch

A tiny, ultra-low-power watch: a **30 mm round PCB** with **8 individually addressable RGB LEDs** on the front that show the time like clock hands, a **32.768 kHz crystal-clocked RTC** so it keeps time in deep sleep with Wi-Fi off, a **capacitive touch** button through the plastic case, and **USB-C** charging + flashing.

[![View PCB on KiCanvas](https://hack.club/pcb-badge)](https://kicanvas.org/?repo=https://github.com/Laurentsandler/ESP32-LED-Watch/tree/main/pcb/kicad)

Watch Render
<img width="1235" height="1274" alt="image" src="https://github.com/user-attachments/assets/aed21e19-3acb-4815-a846-4784bdf97dfe" />
Disclaimer: Render is AI Generated from a real 3d model.


## Why I made it
I wanted a watch that looked beautiful and served one purpose and didn't take time away from my day like my Apple Watch, as well as being aesthetically pleasing. 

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
| Back (bottom) | ESP32-C3, 40 MHz + 32.768 kHz crystals, chip antenna, touch IC, charger, LDO, LED switch, USB-C, battery pads |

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
<img width="2600" height="1300" alt="schematic_photo" src="https://github.com/user-attachments/assets/8c26fb60-4dee-47ea-8e19-0964705dce4d" />


### CAD / full assembly
Full Assembly:
<img width="470" height="391" alt="Screenshot 2026-12-10 at 9 06 55 PM" src="https://github.com/user-attachments/assets/09a73603-539e-434f-9c51-2b8534136f19" />


[Open Onshape document](https://cad.onshape.com/documents/eb6cb77b638bc5d9bb43adea/w/9229b383c756f145ce619696/e/d88f687c5e4f411175239b0d?renderMode=0\&uiState=6b1b05ebd74393a1ee00eba8\&utm_source=chatgpt.com)


## Repository layout
```
BOM.csv                  bill of materials (with links, total incl. shipping)
JOURNAL.md               build journal
cad/                     case CAD: .step + source (.f3d / Onshape link)   <- TODO
pcb/kicad/               KiCad project: schematic + PCB (+ EasyEDA import zips)
pcb/production/          Gerbers, JLCPCB BOM + CPL
pcb/3d/                  PCB STEP model (for the CAD assembly)
firmware/ESP32_LED_Watch/ Arduino IDE sketch (ESP32_LED_Watch.ino)
images/                  screenshots + journal images
```

## Building one
1. Order `pcb/production/Watch_Gerbers.zip` at JLCPCB: **4 layers, 0.8 mm, PCBA both sides**, upload `Watch_BOM_JLCPCB.csv` + `Watch_CPL_JLCPCB.csv` and check rotations in the preview (antenna pin-1 mark away from C21).
2. Print the case from `cad/`.
3. Solder the 501220 LiPo (red → **BAT_P**, black → **BAT_N**;), and a thin wire from **TP_TOUCH** to Aluminum foil glued inside the lid.
4. Flash with the Arduino IDE: see [firmware/README.md](firmware/README.md).

## Battery
**501220 LiPo (12 × 20 × 5 mm, 80 mAh)**: about the largest standard cell that fits flat on the back without covering the USB-C connector; it stays inside the round edge and clears the battery pads and antenna. Estimated life (not measured): ~2.5–3.5 weeks at ~50 time checks/day, ~9 days at 150/day.

## Known limitations
- Timekeeping is ±20 ppm (~10 min/year); after a full battery disconnect the time resets to the firmware build time.

## Bill of Materials
Prices: the JLCPCB order (5 PCBs, 2 assembled boards, all SMD parts) is the actual quote (Dec 21, 2026): $131.48 ($8.00 PCB + $123.48 PCBA) + $11.75 shipping + $39.57 customs (from prior quote). Battery and strap totals include shipping/taxes/fees from checkout screenshots. Component unit prices are listed for reference only (included in the JLC order). Full CSV: [BOM.csv](BOM.csv)

| Item | MPN | Designators | Qty/board | Unit (USD) | Line total (USD) | Link |
|---|---|---|---|---|---|---|
| TYPE-C 16PIN 2MD(073) | TYPE-C 16PIN 2MD(073) | J1 | 1 | 0.0751 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C2765186.html) |
| 5.1k | 0402WGF5101TCE | R12,R13 | 2 | 0.0008 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C25905.html) |
| TP4054-42-SOT25R | TP4054-42-SOT25R | U2 | 1 | 0.1321 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C32574.html) |
| 1u | CL05A105KA5NQNC | C1,C3,C7,C18,C10,C11 | 6 | 0.0053 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C52923.html) |
| 10u | CL05A106MQ5NUNC | C2,C4,C6,C16 | 4 | 0.0190 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C15525.html) |
| 10k | 0402WGF1002TCE | R1,R4,R5,R6,R7 | 5 | 0.0010 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C25744.html) |
| AP2112K-3.3TRG1(MS) | AP2112K-3.3TRG1(MS) | U3 | 1 | 0.0796 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C22365427.html) |
| 1M | 0402WGF1004TCE | R2,R3 | 2 | 0.0010 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C26083.html) |
| 100n | CL05B104KO5NNNC | C5,C8,C9,C20,CF1,CF2,CF3,CF4,CF5,CF6,CF7,CF8 | 12 | 0.0021 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C1525.html) |
| 22 | 0402WGF220JTCE | R10,R11 | 2 | 0.0010 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C25092.html) |
| ESP32-C3FH4 | ESP32-C3FH4 | U1 | 1 | 2.1906 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C2858491.html) |
| 10n | CL05B103KB5NNNC | C17 | 1 | 0.0038 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C15195.html) |
| 2n | LQG15HS2N0S02D | L2,L1 | 2 | 0.0218 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C18216.html) |
| 40MHZ/2016/9PF/10PPM | 40MHZ/2016/9PF/10PPM | Y1 | 1 | 0.1722 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C47089358.html) |
| 0 | 0402WGF0000TCE | R16 | 1 | 0.0012 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C17168.html) |
| 12p | 0402CG120J500NT | C12,C13 | 2 | 0.0019 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C1547.html) |
| 1p | 0402CG1R0C500NT | C14,C15 | 2 | 0.0026 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C1550.html) |
| RFECA3216060A1T | RFECA3216060A1T | ANT1 | 1 | 0.0472 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C127620.html) |
| SF32WK32768D31T002 | SF32WK32768D31T002 | Y2 | 1 | 0.1664 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C271654.html) |
| 18p | 0402CG180J500NT | C19,C22 | 2 | 0.0018 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C1549.html) |
| CAP1203-1-AC3-TR | CAP1203-1-AC3-TR | U5 | 1 | 1.7276 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C2652075.html) |
| 100k | 0402WGF1003TCE | R15,R8,R9 | 3 | 0.0010 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C25741.html) |
| AO3401A | AO3401A | Q1 | 1 | 0.0792 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C15127.html) |
| 2N7002 | 2N7002 | Q2 | 1 | 0.0151 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C8545.html) |
| XL-1615RGBC-2812B | XL-1615RGBC-2812B | F1,F2,F3,F4,F5,F6,F7,F8 | 8 | 0.0591 | incl. in JLC order | [link](https://www.lcsc.com/product-detail/C5349954.html) |
| LiPo battery | 501220 3.7V 80mAh 12x20x5mm (2-pack, EUR 9.90) | BAT_P/BAT_N | 1 | 15.28 | 15.28 | [link](https://www.amazon.fr/dp/B0H2Y86LWW) |
| Watch strap | 20 mm nylon loop band |  | 1 | 9.76 | 9.76 | [link](https://fr.aliexpress.com/item/1005007226582212.html) |
| JLCPCB order | 5x 4-layer 0.8 mm PCBs + PCBA of 2 boards (both sides) + all SMD parts above |  | 1 | 131.48 | 131.48 | [link](https://jlcpcb.com/quote) |
| Shipping | JLCPCB shipping |  | 1 | 11.75 | 11.75 | [link](https://jlcpcb.com/quote) |
| Customs duties & taxes | Import duties/VAT on JLC order |  | 1 | 39.57 | 39.57 | [link](https://jlcpcb.com/quote) |
| **Total including shipping** | | | | | **207.84** | |

JLCPCB order alone (PCB + assembly + parts + shipping + customs): $182.80.
