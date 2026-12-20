export const onlyDigits = (v: string) => v.replace(/\D/g, "");

export const maskPhone = (v: string) => {
  let d = onlyDigits(v);
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

export const maskSsn = (v: string) => {
  const d = onlyDigits(v).slice(0, 9);
  if (d.length < 4) return d;
  if (d.length < 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;
};

export const maskZip = (v: string) => {
  const d = onlyDigits(v).slice(0, 9);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

export const maskMoney = (v: string) => {
  const d = onlyDigits(v).replace(/^0+(?=\d)/, "").slice(0, 8);
  return d ? Number(d).toLocaleString("en-US") : "";
};

export const maskDigits = (max: number) => (v: string) => onlyDigits(v).slice(0, max);

export type Mask = (v: string) => string;
