export type Edition = 'Revised' | 'Original' | 'Relit'
export const sites = [
  { x: -3.4, z: 1.3, name: 'Tea house', action: 'Read the ferryman’s note', result: '“My daughter left the wick in the willow.”' },
  { x: 3.6, z: .35, name: 'Willow', action: 'Gather the wick', result: 'A coil of silk lies under the roots. Find oil at the stall.' },
  { x: 4.95, z: -4.5, name: 'Reed stall', action: 'Fill the lantern', result: 'The wick catches. Take the light through the moon gate.' },
  { x: 1.05, z: -11.65, name: 'River landing', action: 'Signal the ferry', result: 'A light answers across the water. The ferry is coming home.' },
]
export function clearGround(x:number,z:number,original:boolean) {
  if (z < -11.36 || z > 7.6 || x < -4.15 || x > 7.6) return false
  if (z < -8.25) return Math.abs(x-1.05)<2
  if (z < -6.95) return Math.abs(x-1.05)<.52
  if (Math.hypot(x-(original?4.37:4.18),z-(original?1.36:-.03))<1.96) return false
  if (x>4.09 && z< -2.2) return false
  if (x< -2.2 && (original?[-3,1.4,4.6]:[-4.05,1.22]).some(center=>Math.abs(z-center)<1.25)) return false
  return !(x< -3.03 && (z< -5.87 || Math.abs(z-(original?6.43:3.02))<.69))
}
