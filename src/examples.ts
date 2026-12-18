import type { Project } from './model'

export const examples: Project[] = [
  {
    id: 'sensor-filter',
    title: 'Sensor Signal Filtering',
    category: 'Professional',
    example: 'filter',
    image: 'images/circuit.webp',
    alt: 'Illustrative close-up of a blue circuit board with a surface-mounted microcontroller',
    summary: 'Explore how a low-pass filter balances sensor response time and noise rejection.',
    body: 'A sensor signal can pick up high-frequency noise before it reaches a converter. In this example, a series resistor and a capacitor to ground form a first-order filter. The output is measured across the capacitor.\n\nTry doubling the resistance while leaving the capacitance fixed. The cutoff frequency falls by half, and the time constant doubles. The model assumes an ideal source and an unloaded output.',
  },
  {
    id: 'strain-sensing',
    title: 'Strain Gauge Analysis',
    category: 'Academic',
    example: 'strain',
    image: 'images/structure.webp',
    alt: 'Illustrative bracket with a colored mesh showing potential strain gauge locations',
    summary: 'Translate small changes in mechanical strain into a measurable bridge voltage.',
    body: 'A strain gauge bonded to a bracket changes resistance as the bracket flexes. A quarter-bridge circuit compares the active gauge with three fixed resistors.\n\nVary the strain and excitation voltage to see why the bridge often needs an amplifier. This small-signal model uses a gauge factor of 2 and ignores thermal effects. The illustration shows one possible geometry for the bracket.',
  },
  {
    id: 'motor-speed',
    title: 'Geared Motor Control',
    category: 'Professional',
    example: 'drive',
    image: 'images/drive.webp',
    alt: 'Illustration of a geared motor with exposed planetary gears',
    summary: 'Estimate output speed and encoder feedback for a motor with a reduction gearbox.',
    body: 'A controller can estimate shaft speed by counting encoder pulses over a fixed time. This example uses a motor-mounted encoder that produces 64 pulses per motor revolution.\n\nChange the reduction ratio while holding the motor speed steady. The output shaft slows down while the encoder frequency stays constant. The calculation assumes steady speed and an ideal gearbox.',
  },
]

export const tools = {
  filter: {
    inputs: [
      ['Resistance', 'kΩ', 1, 100, 10],
      ['Capacitance', 'nF', 1, 100, 22],
    ],
    outputs: ['Cutoff frequency', 'Time constant'],
    compute: (r: number, c: number) => [
      format(1e6 / (2 * Math.PI * r * c)) + ' Hz',
      format(r * c) + ' μs',
    ],
  },
  strain: {
    inputs: [
      ['Strain', 'με', 0, 2000, 500],
      ['Excitation', 'V', 1, 10, 5],
    ],
    outputs: ['Bridge output', 'Resistance change'],
    compute: (s: number, v: number) => [format((s * v) / 2000) + ' mV', format((s * 2) / 10000) + ' %'],
  },
  drive: {
    inputs: [
      ['Motor speed', 'rpm', 0, 6000, 3000],
      ['Reduction ratio', ':1', 1, 60, 15],
    ],
    outputs: ['Output speed', 'Encoder frequency'],
    compute: (rpm: number, ratio: number) => [
      format(rpm / ratio) + ' rpm',
      format((rpm * 64) / 60) + ' Hz',
    ],
  },
} as const
const format = (n: number) => n.toLocaleString('en-US', { maximumSignificantDigits: 4 })
