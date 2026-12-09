import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["VBACKUP"],
  pin2: ["SDA"],
  pin3: ["N_INT"],
  pin4: ["EVI"],
  pin5: ["VSS"],
  pin6: ["VDD"],
  pin7: ["CLKOUT"],
  pin8: ["SCL"]
} as const

const pinAttributes = {
  pin5: {requiresGround: true},
  pin6: {requiresPower: true}
} as const

export const RV_3032_C7_32_768KHZ_2_5PPM_TA_QA = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C5366550"
  ]
}}
      manufacturerPartNumber="RV-3032-C7-32.768KHZ-2.5PPM-TA-QA"
      footprint="dfn8_p0.9mm_w1.9999mm_pw0.5mm_pl0.8mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C5366550.obj?uuid=a8c020ef6bba458080d273686f4a10ed",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C5366550.step?uuid=a8c020ef6bba458080d273686f4a10ed",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0.000012699999956566899, z: -0.01 },
      }}
      {...props}
    />
  )
}