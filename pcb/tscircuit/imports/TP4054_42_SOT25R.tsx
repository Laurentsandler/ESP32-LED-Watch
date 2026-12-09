import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["CHRG"],
  pin2: ["GND"],
  pin3: ["BAT"],
  pin4: ["VCC"],
  pin5: ["PROG"]
} as const

const pinAttributes = {
  pin2: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true},
  pin4: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true, recommendedDecouplingCapacitorCapacitance: "1uF"},
  pin1: {isOutput: true, needsExternalPullup: true, canUseOpenDrain: true},
  pin3: {isInput: true, isOutput: true, isBidirectional: true, providesPower: true, shouldHaveDecouplingCapacitor: true},
  pin5: {isInput: true, isOutput: true, isBidirectional: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

export const TP4054_42_SOT25R = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C32574"
  ]
}}
      manufacturerPartNumber="TP4054-42-SOT25R"
      footprint="dfn6_missing(5)_p0.95mm_w3.47mm_pw0.49mm_pl1.16mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C32574.obj?uuid=460193f9bf2d42e58cf3c2f675b07dc6",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C32574.step?uuid=460193f9bf2d42e58cf3c2f675b07dc6",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: 0.004489450000050965, y: 0.000012700000070253736, z: -0.049083 },
      }}
      {...props}
    />
  )
}