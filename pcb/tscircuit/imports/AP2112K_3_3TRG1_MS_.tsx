import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["VIN"],
  pin2: ["GND"],
  pin3: ["EN"],
  pin4: ["NC"],
  pin5: ["VOUT"]
} as const

const pinAttributes = {
  pin1: {requiresPower: true},
  pin2: {requiresGround: true},
  pin4: {doNotConnect: true}
} as const

export const AP2112K_3_3TRG1_MS_ = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C22365427"
  ]
}}
      manufacturerPartNumber="AP2112K-3.3TRG1(MS)"
      footprint="sot25_w2.6mm_pl1mm_pin1location(rightside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C22365427.obj?uuid=c0835d2633d3458e8b6d0966e477977f",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C22365427.step?uuid=c0835d2633d3458e8b6d0966e477977f",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: 0.000012699999956566899, y: 0, z: -0.85 },
      }}
      {...props}
    />
  )
}