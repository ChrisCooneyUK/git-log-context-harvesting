export function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function roundedAverage(nums: number[], digits = 1): number {
  if (nums.length === 0) return 0;
  const factor = 10 ** digits;
  return Math.round(average(nums) * factor) / factor;
}
