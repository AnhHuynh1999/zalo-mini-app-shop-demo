// Số di động Việt Nam: 10 số, bắt đầu bằng 0. Chấp nhận dấu cách, chấm, gạch và +84.
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+84")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("84") && digits.length === 11) digits = "0" + digits.slice(2);
  return /^0\d{9}$/.test(digits) ? digits : null;
}
