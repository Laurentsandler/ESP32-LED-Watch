import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"]
} as const

export const RFECA3216060A1T = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C127620"
  ]
}}
      manufacturerPartNumber="RFECA3216060A1T"
      footprint="smdpads2_p3.3838mm_pw0.9837mm_ph1.728mm_cyw4.8675mm_cyh2.228mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C127620.obj?uuid=6d355abf6c2c470da9ea8a1e382eac0d",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C127620.step?uuid=6d355abf6c2c470da9ea8a1e382eac0d",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000012700000070253736, y: 0, z: -0.01 },
      }}
      {...props}
    />
  )
}