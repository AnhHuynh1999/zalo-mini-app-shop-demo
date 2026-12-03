import React from "react";

interface Props {
  value: number;
  min?: number;
  onChange: (value: number) => void;
  label: string;
}

export function Stepper({ value, min = 1, onChange, label }: Props) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Bớt một" onClick={() => onChange(value - 1)} disabled={value <= min}>−</button>
      <span>{value}</span>
      <button type="button" aria-label="Thêm một" onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
