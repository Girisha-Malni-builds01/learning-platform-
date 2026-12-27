"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { SketchCallout, SketchType, TechnicalSketchSpec } from "@/types/curriculum";

export function TechnicalSketch({
  spec,
  type,
}: {
  spec: TechnicalSketchSpec;
  type?: SketchType;
}) {
  const [activeCallout, setActiveCallout] = useState<SketchCallout | null>(
    spec.callouts[0] ?? null
  );
  const diagramType = type ?? spec.type;
  const isHighlighted = (id: string) => activeCallout?.id === id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5EC] pb-2.5">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2563EB]">
            MODALITY 01 // TECHNICAL CAD SKETCH
          </span>
          <h3 className="font-display text-sm font-semibold text-[#0F172A]">
            {spec.title}
          </h3>
        </div>
        <span className="font-mono text-[10px] text-[#64748B]">
          {spec.caption}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E2E5EC] bg-[#F8FAFC] bg-grid-subtle p-3 lg:col-span-8">
          <svg
            viewBox="0 0 460 230"
            className="h-56 w-full"
            aria-label={spec.title}
          >
            {/* World Frame {W} */}
            <g
              onMouseEnter={() =>
                setActiveCallout(
                  spec.callouts.find((c) => c.id === "frame-w") ?? null
                )
              }
              className="cursor-pointer"
            >
              <line
                x1="48"
                y1="185"
                x2="128"
                y2="185"
                stroke="#DC2626"
                strokeWidth={isHighlighted("frame-w") ? "2.5" : "1.75"}
              />
              <line
                x1="48"
                y1="185"
                x2="48"
                y2="105"
                stroke="#059669"
                strokeWidth={isHighlighted("frame-w") ? "2.5" : "1.75"}
              />
              <circle cx="48" cy="185" r="3.5" fill="#0F172A" />
              <text x="32" y="204" fill="#475569" fontSize="11" fontFamily="monospace">
                World {"{W}"}
              </text>
            </g>

            {/* Camera Frame {C} */}
            <g opacity="0.9">
              <line
                x1="382"
                y1="52"
                x2="424"
                y2="52"
                stroke="#2563EB"
                strokeWidth="1.25"
                strokeDasharray="3 2"
              />
              <line
                x1="382"
                y1="52"
                x2="382"
                y2="92"
                stroke="#2563EB"
                strokeWidth="1.25"
                strokeDasharray="3 2"
              />
              <rect
                x="372"
                y="42"
                width="20"
                height="16"
                rx="2"
                fill="#EFF6FF"
                stroke="#2563EB"
                strokeWidth="1.25"
              />
              <text x="355" y="34" fill="#2563EB" fontSize="10" fontFamily="monospace">
                Camera {"{C}"}
              </text>
            </g>

            {/* Body Frame {B} */}
            <g
              transform="translate(225, 118) rotate(-22)"
              onMouseEnter={() =>
                setActiveCallout(
                  spec.callouts.find((c) => c.id === "frame-b") ?? null
                )
              }
              className="cursor-pointer"
            >
              <rect
                x="-38"
                y="-24"
                width="76"
                height="48"
                rx="6"
                fill="#FFFFFF"
                stroke={isHighlighted("frame-b") ? "#2563EB" : "#0F172A"}
                strokeWidth={isHighlighted("frame-b") ? "2" : "1.5"}
              />
              {diagramType === "differential-drive" && (
                <>
                  <rect x="-28" y="-31" width="24" height="6" rx="2" fill="#059669" />
                  <rect x="-28" y="25" width="24" height="6" rx="2" fill="#059669" />
                </>
              )}
              <line x1="0" y1="0" x2="68" y2="0" stroke="#DC2626" strokeWidth="1.75" />
              <line x1="0" y1="0" x2="0" y2="-64" stroke="#059669" strokeWidth="1.75" />
              <circle cx="0" cy="0" r="3.5" fill="#2563EB" />
              <text x="-28" y="45" fill="#0F172A" fontSize="11" fontFamily="monospace">
                Body {"{B}"}
              </text>
            </g>

            {/* v_parallel */}
            <g
              onMouseEnter={() =>
                setActiveCallout(
                  spec.callouts.find((c) => c.id === "v-par") ?? null
                )
              }
              className="cursor-pointer"
            >
              <line
                x1="225"
                y1="118"
                x2="318"
                y2="80"
                stroke="#2563EB"
                strokeWidth={isHighlighted("v-par") ? "3" : "2"}
              />
              <circle cx="318" cy="80" r="3.5" fill="#2563EB" />
              <text x="324" y="78" fill="#2563EB" fontSize="11" fontFamily="monospace">
                v_parallel
              </text>
            </g>

            {/* v_perp */}
            <g
              onMouseEnter={() =>
                setActiveCallout(
                  spec.callouts.find((c) => c.id === "v-perp") ?? null
                )
              }
              className="cursor-pointer"
            >
              <line
                x1="225"
                y1="118"
                x2="192"
                y2="48"
                stroke="#D97706"
                strokeWidth={isHighlighted("v-perp") ? "3" : "1.75"}
                strokeDasharray="4 3"
              />
              <circle cx="192" cy="48" r="3.5" fill="#D97706" />
              <text x="146" y="42" fill="#B45309" fontSize="11" fontFamily="monospace">
                v_perp
              </text>
            </g>

            {/* omega */}
            <g
              onMouseEnter={() =>
                setActiveCallout(
                  spec.callouts.find((c) => c.id === "omega") ?? null
                )
              }
              className="cursor-pointer"
            >
              <path
                d="M 255 148 A 38 38 0 0 0 264 98"
                fill="none"
                stroke="#059669"
                strokeWidth={isHighlighted("omega") ? "2.6" : "1.75"}
              />
              <text x="270" y="142" fill="#059669" fontSize="12" fontFamily="monospace">
                ω
              </text>
            </g>
          </svg>
        </div>

        <div className="space-y-2 lg:col-span-4">
          <div className="flex flex-wrap gap-1.5">
            {spec.callouts.map((c) => {
              const active = activeCallout?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onMouseEnter={() => setActiveCallout(c)}
                  onClick={() => setActiveCallout(c)}
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    active
                      ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] font-semibold"
                      : "border-[#E2E5EC] bg-[#F8F9FB] text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {c.symbol}
                </button>
              );
            })}
          </div>

          {activeCallout && (
            <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#2563EB]">
                  {activeCallout.symbol} — {activeCallout.label}
                </span>
                {activeCallout.unit && (
                  <span className="font-mono text-[10px] text-[#64748B]">
                    [{activeCallout.unit}]
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#475569]">
                {activeCallout.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
