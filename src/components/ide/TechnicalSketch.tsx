"use client";

import React, { useState } from "react";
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
    <div className="rounded-xl border border-[#22272B] bg-[#121517] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#22272B] pb-2.5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#06B6D4]">
            MODALITY 01 // TECHNICAL CAD SKETCH
          </span>
          <h3 className="text-sm font-semibold text-[#F3F4F6]">{spec.title}</h3>
        </div>
        <span className="font-mono text-[10px] text-[#6B7280]">
          {spec.caption}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Interactive SVG CAD Diagram */}
        <div className="rounded-lg border border-[#22272B] bg-[#0B0D0E] bg-grid-subtle p-3 lg:col-span-8">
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
                stroke="#EF4444"
                strokeWidth={isHighlighted("frame-w") ? "2.5" : "1.5"}
              />
              <line
                x1="48"
                y1="185"
                x2="48"
                y2="105"
                stroke="#10B981"
                strokeWidth={isHighlighted("frame-w") ? "2.5" : "1.5"}
              />
              <circle cx="48" cy="185" r="3.5" fill="#F3F4F6" />
              <text
                x="32"
                y="204"
                fill="#9CA3AF"
                fontSize="11"
                fontFamily="monospace"
              >
                World {"{W}"}
              </text>
            </g>

            {/* Camera Frame {C} */}
            <g opacity="0.85">
              <line
                x1="382"
                y1="52"
                x2="424"
                y2="52"
                stroke="#06B6D4"
                strokeWidth="1.25"
                strokeDasharray="3 2"
              />
              <line
                x1="382"
                y1="52"
                x2="382"
                y2="92"
                stroke="#06B6D4"
                strokeWidth="1.25"
                strokeDasharray="3 2"
              />
              <rect
                x="372"
                y="42"
                width="20"
                height="16"
                rx="2"
                fill="#141C2E"
                stroke="#06B6D4"
                strokeWidth="1.2"
              />
              <text
                x="355"
                y="34"
                fill="#06B6D4"
                fontSize="10"
                fontFamily="monospace"
              >
                Camera {"{C}"}
              </text>
            </g>

            {/* Body Frame {B} + Robot Chassis */}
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
                fill="#141C2E"
                stroke={isHighlighted("frame-b") ? "#06B6D4" : "#F3F4F6"}
                strokeWidth={isHighlighted("frame-b") ? "2" : "1.4"}
              />
              {diagramType === "differential-drive" && (
                <>
                  <rect
                    x="-28"
                    y="-31"
                    width="24"
                    height="6"
                    rx="2"
                    fill="#10B981"
                  />
                  <rect
                    x="-28"
                    y="25"
                    width="24"
                    height="6"
                    rx="2"
                    fill="#10B981"
                  />
                </>
              )}
              <line
                x1="0"
                y1="0"
                x2="68"
                y2="0"
                stroke="#EF4444"
                strokeWidth="1.75"
              />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-64"
                stroke="#10B981"
                strokeWidth="1.75"
              />
              <circle cx="0" cy="0" r="3.5" fill="#06B6D4" />
              <text
                x="-28"
                y="45"
                fill="#F3F4F6"
                fontSize="11"
                fontFamily="monospace"
              >
                Body {"{B}"}
              </text>
            </g>

            {/* v_parallel Vector */}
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
              <text
                x="324"
                y="78"
                fill="#60A5FA"
                fontSize="11"
                fontFamily="monospace"
              >
                v_parallel
              </text>
            </g>

            {/* v_perp Vector */}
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
                stroke="#F59E0B"
                strokeWidth={isHighlighted("v-perp") ? "3" : "1.75"}
                strokeDasharray="4 3"
              />
              <circle cx="192" cy="48" r="3.5" fill="#F59E0B" />
              <text
                x="146"
                y="42"
                fill="#F59E0B"
                fontSize="11"
                fontFamily="monospace"
              >
                v_perp
              </text>
            </g>

            {/* Angular velocity omega arc */}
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
                stroke="#10B981"
                strokeWidth={isHighlighted("omega") ? "2.6" : "1.75"}
              />
              <text
                x="270"
                y="142"
                fill="#10B981"
                fontSize="12"
                fontFamily="monospace"
              >
                ω
              </text>
            </g>
          </svg>
        </div>

        {/* Live Variable Callouts */}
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
                      ? "border-[#06B6D4] bg-[#06B6D4]/15 text-[#06B6D4]"
                      : "border-[#22272B] bg-[#0B0D0E] text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  {c.symbol}
                </button>
              );
            })}
          </div>

          {activeCallout && (
            <div className="rounded-lg border border-[#22272B] bg-[#0B0D0E] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#06B6D4]">
                  {activeCallout.symbol} — {activeCallout.label}
                </span>
                {activeCallout.unit && (
                  <span className="font-mono text-[10px] text-[#6B7280]">
                    [{activeCallout.unit}]
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#9CA3AF]">
                {activeCallout.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
