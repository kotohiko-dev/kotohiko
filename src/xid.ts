export function xIdAt(ms: number): string {
  return String((BigInt(ms) - 1288834974657n) << 22n);
}
