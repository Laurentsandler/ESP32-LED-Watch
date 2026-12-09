import type { CrystalProps } from "@tscircuit/props"

type ImportedCrystalProps = Omit<CrystalProps, "frequency" | "pinVariant">

export const SF32WK32768D31T002 = (props: ImportedCrystalProps) => {
  const { name = "X1", loadCapacitance, ...restProps } = props

  return (
    <crystal
      name={name}
      frequency="32.768kHz"
      loadCapacitance={loadCapacitance}
      pinVariant="two_pin"
      supplierPartNumbers={{
  "jlcpcb": [
    "C271654"
  ]
}}
      manufacturerPartNumber="SF32WK32768D31T002"
      footprint="smdpads2_p2.31mm_pw0.85mm_ph1.7mm_cyw3.7mm_cyh2.2mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C271654.obj?uuid=b374b09d4a6d4557b2ff8af51e7e333f",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C271654.step?uuid=b374b09d4a6d4557b2ff8af51e7e333f",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: -0.000012700000070253736, z: 0 },
      }}
      {...restProps}
    />
  )
}