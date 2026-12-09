import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["N_ALERT"],
  pin2: ["SMDATA"],
  pin3: ["SMCLK"],
  pin4: ["VDD"],
  pin5: ["GND"],
  pin6: ["CS3"],
  pin7: ["CS2"],
  pin8: ["CS1"],
  pin9: ["EP"]
} as const

const pinAttributes = {
  pin4: {requiresPower: true},
  pin5: {requiresGround: true}
} as const

const footprinterPinLabels = {
  ...pinLabels,
  "pin9": [...pinLabels["pin9"], "thermalpad"],
} as const

export const CAP1203_1_AC3_TR = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C2652075"
  ]
}}
      manufacturerPartNumber="CAP1203-1-AC3-TR"
      footprint="dfn8_thermalpad1.5mmx1.5mm_p0.5mm_w3.75mm_pw0.3mm_pl0.75mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2652075.obj?uuid=d86567993ca648f6902dc2d96b4bd951",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2652075.step?uuid=d86567993ca648f6902dc2d96b4bd951",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: 0, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}