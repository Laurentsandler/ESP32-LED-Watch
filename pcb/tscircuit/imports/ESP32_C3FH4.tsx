import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["LNA_IN"],
  pin2: ["VDD3P31"],
  pin3: ["VDD3P32"],
  pin4: ["XTAL_32K_P"],
  pin5: ["XTAL_32K_N"],
  pin6: ["GPIO2"],
  pin7: ["CHIP_EN"],
  pin8: ["GPIO3"],
  pin9: ["MTMS"],
  pin10: ["MTDI"],
  pin11: ["VDD3P3_RTC"],
  pin12: ["MTCK"],
  pin13: ["MTDO"],
  pin14: ["GPIO8"],
  pin15: ["GPIO9"],
  pin16: ["GPIO10"],
  pin17: ["VDD3P3_CPU"],
  pin18: ["VDD_SPI"],
  pin19: ["SPIHD"],
  pin20: ["SPIWP"],
  pin21: ["SPICS0"],
  pin22: ["SPICLK"],
  pin23: ["SPID"],
  pin24: ["SPIQ"],
  pin25: ["GPIO18"],
  pin26: ["GPIO19"],
  pin27: ["U0RXD"],
  pin28: ["U0TXD"],
  pin29: ["XTAL_N"],
  pin30: ["XTAL_P"],
  pin31: ["VDDA1"],
  pin32: ["VDDA2"],
  pin33: ["EP"]
} as const

const pinAttributes = {
  pin31: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin32: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin1: {isInput: true, isOutput: true, isBidirectional: true},
  pin2: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin3: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin4: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin5: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin6: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin7: {isInput: true, mustBeConnected: true},
  pin8: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin9: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin10: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin11: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin12: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin13: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin14: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin15: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin16: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin17: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin18: {isInput: true, isOutput: true, isBidirectional: true, providesPower: true, requiresPower: true, shouldHaveDecouplingCapacitor: true},
  pin19: {isInput: true, isOutput: true, isBidirectional: true},
  pin20: {isInput: true, isOutput: true, isBidirectional: true},
  pin21: {isInput: true, isOutput: true, isBidirectional: true},
  pin22: {isInput: true, isOutput: true, isBidirectional: true},
  pin23: {isInput: true, isOutput: true, isBidirectional: true},
  pin24: {isInput: true, isOutput: true, isBidirectional: true},
  pin25: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin26: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin27: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin28: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["i2c_sda","i2c_scl","spi_cs","spi_sck","spi_mosi","spi_miso","uart_rx","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUsePushPull: true, isGpio: true},
  pin29: {isOutput: true},
  pin30: {isInput: true},
  pin33: {requiresGround: true, mustBeConnected: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

const footprinterPinLabels = {
  ...pinLabels,
  "pin33": [...pinLabels["pin33"], "thermalpad"],
} as const

export const ESP32_C3FH4 = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C2858491"
  ]
}}
      manufacturerPartNumber="ESP32-C3FH4"
      footprint="qfn32_thermalpad3.8mmx3.8mm_h5.81mm_pw0.28mm_pl0.65mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2858491.obj?uuid=8f04bea36b684c6088784cbd78ede88c",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2858491.step?uuid=8f04bea36b684c6088784cbd78ede88c",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}