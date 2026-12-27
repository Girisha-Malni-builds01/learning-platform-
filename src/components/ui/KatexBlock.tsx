"use client";

import React from "react";
import { MathBlock } from "./Math";

export function KatexBlock({
  tex,
  label,
}: {
  tex: string;
  label?: string;
}) {
  return <MathBlock tex={tex} label={label} />;
}
