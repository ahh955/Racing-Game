export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const lerp = (start, end, amount) => start + (end - start) * amount;
export const wrap = (value, length) => ((value % length) + length) % length;

export function noise(value) {
  let bits = Math.imul(value | 0, 0x45d9f3b);
  bits = Math.imul(bits ^ (bits >>> 16), 0x45d9f3b);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}
