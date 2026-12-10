---
title: "ESP32 LED Watch"
github: "https://github.com/Laurentsandler/ESP32-LED-Watch"
description: "A 30 mm ultra-low-power watch with 8 RGB LEDs as clock hands, crystal-clocked RTC, capacitive touch and USB-C."
created_at: "2026-12-08"
total_time: "TODO h"
---

<!--
HOW TO USE
- Keep every entry under 5 h. Split long sessions.
- Every entry needs at least one image (images/journal/...).
- Write your thoughts, failures and dead ends, not just "I did X".
- Fill every TODO, then update total_time above.
- Blank template is at the bottom.
-->

## December 8, 2026: Picking parts for the smallest, lowest-power watch possible

**Goal:** a watch PCB as small and thin as possible, assembled cheaply by JLCPCB.

- Compared ESP32 variants for deep-sleep current → chose the **ESP32-C3FH4** (flash in package = no external flash chip, native USB = no USB-UART chip).
- LEDs: picked **XL-1615RGBC-2812B**, 1.6 × 1.5 × 0.6 mm addressable RGB, much thinner than WS2812B-2020.
- Charger **TP4054**, LDO **RT9080** (only 2 µA quiescent).
- Added a P-MOSFET high-side switch so the LEDs draw **0 µA** when off (otherwise each idle LED leaks ~0.35 mA... ×8!).
- TODO: your thoughts / what surprised you

![Parts research](images/journal/TODO_parts.png)

**Total time spent: TODO h**

## December 8, 2026: First board layout + autorouting

- Set up the PCB project, imported every part footprint from JLCPCB, drew a 30 mm round outline.
- First version had LEDs on **both** sides and pogo pads; fought courtyard overlaps for a while.
- TODO: what was hard / what you learned about placement

![First layout](images/journal/TODO_first_layout.png)

**Total time spent: TODO h**

## December 8, 2026: Following Espressif's reference design

- Went through the ESP32-C3 hardware design guidelines:
  - CLC antenna match (1.2 pF / 2 nH / 1.2 pF)
  - 24 nH on XTAL_P
  - 2 nH + 1 µF on the PA supply
  - 22 Ω USB series resistors
- Removed the button (USB auto-download works), moved LEDs to the front only, made the battery pads big and at the edge.
- Checked **every part's stock** on JLCPCB. Switched the crystal because the first one had only 197 left.
- TODO: thoughts

![Reference-design changes](images/journal/TODO_ref_design.png)

**Total time spent: TODO h**

## December 8, 2026: USB-C, precise RTC and a touch pad

- Added USB-C, which needed a **flat edge** on the round board so the plug fits.
- Wanted accurate time without Wi-Fi → **RV-3032-C7 TCXO RTC** (±2.5 ppm ≈ 1 min/year), whose 32 kHz output clocks the ESP32 RTC.
- Tried a huge circular touch pad on the front → routing exploded (504 DRC errors) → went **4-layer**.
- TODO: your failures / rabbit holes here

![USB-C + RTC](images/journal/TODO_usbc_rtc.png)

**Total time spent: TODO h**

## December 9, 2026: Smaller touch pad, cheaper USB-C, antenna clearance, LED clock layout

- Replaced the big pad with a 2 × 2 mm pad + wire to a foil electrode in the case.
- Cheaper USB-C ($0.075 vs $0.187).
- Read the Walsin antenna datasheet → added an 8 × 3 mm keep-out on **all** layers (the inner ground plane was under it before!).
- LEDs re-laid as a clock: 12/3/6/9 + diagonals; moved the antenna to ~11 o'clock.

![LED clock layout](images/pcb.png)

**Total time spent: TODO h**

## December 9, 2026: Export pain (KiCad → EasyEDA) and JLCPCB order files

- The KiCad 9 file wouldn't import into EasyEDA ("encoding-error").
  - Not the Ω characters: the real problem was zones with dozens of polygons + thousands of fill triangles.
  - Wrote cleaned KiCad 9 / 5 / 4 versions.
- Found the KiCad export had **no solder paste** on SMD pads!
- Made JLCPCB BOM + CPL; had to fix the antenna rotation in the JLC preview.
- TODO: thoughts

![JLC preview](images/journal/TODO_jlc_preview.png)

**Total time spent: TODO h**

## December 9, 2026: Configurable touch (CAP1203) + firmware

- ESP32-C3 has no touch peripheral, and the TTP233H only gives on/off.
  - Switched to **CAP1203** on the shared I²C bus: raw counts, sensitivity and threshold all set from firmware.
- Wrote the firmware (now an Arduino sketch):
  - wake on touch
  - read the RTC
  - hour/minute "hands" on the LED ring
  - battery ring while charging
  - deep sleep
- TODO: thoughts

![3D view](images/pcb_3d.png)

**Total time spent: TODO h**

## December 9, 2026: Cost optimization

- **Swapped the TCXO RTC for a plain crystal.** The RV-3032 ($3.65 + extended fee) became a 32.768 kHz crystal (Q13FC13500004, JLC Basic) on the ESP32's 32K pins. Accuracy goes from ±2.5 ppm to ±20 ppm, but it's a ~$7 saving per board in parts and fees.
- **Cut extended parts from 12 to 8.**
  - 24 nH crystal inductor → 0 Ω (Espressif allows it)
  - 1.2 pF → 1.0 pF (JLC Preferred)
  - TP4054 → TP4054-42-SOT25R (Preferred, same pinout)
  - RT9080 → AP2112K-3.3(MS) (cheaper, same 2 µA / 600 mA, same pinout)
  - Looked for Basic/Preferred USB-C, 40 MHz crystals and LDOs: none exist that keep the same function.
- **Tried 2 layers and failed.** The crystal traces are forced to 0 vias, and the dense 2-layer board couldn't route them, even with hand-routed traces. Reverted to 4 layers (the price difference for a 30 mm board is small).
- **Via size.** Found JLC charges extra for 0.2 mm holes with pads < 0.45 mm → set vias to 0.45/0.2 mm.
- TODO: thoughts

![Cost-optimized board](images/pcb.png)

**Total time spent: TODO h**

## TODO date: Case CAD

- TODO: case design in Fusion/Onshape, strap mount, battery pocket, foil electrode spot, USB-C cutout

![Case CAD](images/journal/TODO_case.png)

**Total time spent: TODO h**

<!-- ================= BLANK TEMPLATE (copy below) =================

## Month DD, YYYY: <title>

<What you did, why, what went wrong, what you learned. Mention datasheets/quirks.>

![description](images/journal/<file>.png)

**Total time spent: Xh**

================================================================= -->
