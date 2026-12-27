"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Layers, Search } from "lucide-react";
import {
  SYSTEM_DESIGN_SECTIONS,
  SYSTEM_DESIGN_TOPICS,
  SystemDesignTopic,
} from "@/data/system-design";
import { Ros2ArchitectureCanvas } from "./Ros2ArchitectureCanvas";

export function SystemDesignReader({ topic }: { topic: SystemDesignTopic }) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"reader" | "canvas">("reader");
  const [activeAnchor, setActiveAnchor] = useState<string>(
    topic.sections[0]?.id ?? "from-algorithm-to-robot"
  );

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SYSTEM_DESIGN_TOPICS;
    return SYSTEM_DESIGN_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.sectionTitle.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (mode !== "reader") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveAnchor(entry.target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.1 }
    );

    for (const sec of topic.sections) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [mode, topic.sections]);

  const totalBudgetMs = topic.latencyBudgets.reduce((s, b) => s + b.budgetMs, 0);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <aside className="space-y-4 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs xl:col-span-3 xl:self-start">
        <div className="space-y-1 border-b border-[#E2E5EC] pb-3.5">
          <h2 className="font-display text-sm font-semibold text-[#0F172A]">
            Robotics System Design
          </h2>
          <p className="font-mono text-[11px] text-[#64748B]">
            32 topics • 18 architectures
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics..."
            className="w-full rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] py-1.5 pl-8 pr-3 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="space-y-5">
          {SYSTEM_DESIGN_SECTIONS.map((sec) => {
            const items = filteredTopics.filter((t) => t.sectionNumber === sec.number);
            if (items.length === 0) return null;

            return (
              <div key={sec.number} className="space-y-1.5">
                <div className="flex items-center gap-2 px-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <span className="text-[#2563EB]">{sec.number}</span>
                  <span className="truncate">{sec.title}</span>
                </div>

                <div className="space-y-0.5">
                  {items.map((item) => {
                    const active = item.slug === topic.slug;
                    return (
                      <Link
                        key={item.slug}
                        href={`/system-design/${item.slug}`}
                        className={`relative flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                          active
                            ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                            : "text-[#475569] hover:bg-[#F8F9FB] hover:text-[#0F172A]"
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-[#2563EB]"
                          />
                        )}
                        <span className="truncate pl-1">{item.title}</span>
                        {item.badge && (
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] ${
                              item.badge === "ROS 2"
                                ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                                : "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      <article className="space-y-6 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-6 shadow-xs xl:col-span-6">
        <header className="space-y-3 border-b border-[#E2E5EC] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-xs font-semibold text-[#2563EB]">
              {topic.sectionNumber} • {topic.sectionTitle}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E5EC] bg-[#F8F9FB] px-2.5 py-0.5 font-mono text-[11px] text-[#475569]">
              <Clock className="h-3 w-3 text-[#2563EB]" />
              {topic.readTime}
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {topic.title}
          </h1>
          <p className="text-sm leading-relaxed text-[#475569]">{topic.summary}</p>

          <div className="pt-1">
            <div className="inline-flex items-center rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-0.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setMode("reader")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors cursor-pointer ${
                  mode === "reader"
                    ? "bg-[#FFFFFF] text-[#0F172A] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
                Reader
              </button>
              <button
                type="button"
                onClick={() => setMode("canvas")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors cursor-pointer ${
                  mode === "canvas"
                    ? "bg-[#FFFFFF] text-[#0F172A] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                Architecture Canvas
              </button>
            </div>
          </div>
        </header>

        {mode === "reader" ? (
          <>
            <div className="rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                  End-to-End Autonomy Pipeline &amp; Latency Budget
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#059669]">
                  Total: {totalBudgetMs.toFixed(1)} ms
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#E2E5EC] bg-[#F8FAFC] bg-grid-subtle p-3">
                <svg viewBox="0 0 640 105" className="h-24 w-full min-w-[540px]">
                  {topic.latencyBudgets.map((b, idx) => {
                    const x = 10 + idx * 126;
                    return (
                      <g key={b.stage}>
                        <rect
                          x={x}
                          y="18"
                          width="106"
                          height="66"
                          rx="8"
                          fill="#FFFFFF"
                          stroke={idx === 3 ? "#2563EB" : "#CBD5E1"}
                          strokeWidth="1.25"
                        />
                        <text
                          x={x + 53}
                          y="40"
                          textAnchor="middle"
                          fill="#0F172A"
                          fontSize="10.5"
                          fontWeight="600"
                          fontFamily="sans-serif"
                        >
                          {b.stage}
                        </text>
                        <text
                          x={x + 53}
                          y="56"
                          textAnchor="middle"
                          fill="#2563EB"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {b.budgetMs} ms
                        </text>
                        <text
                          x={x + 53}
                          y="72"
                          textAnchor="middle"
                          fill="#64748B"
                          fontSize="9"
                          fontFamily="monospace"
                        >
                          {b.rateHz}
                        </text>

                        {idx < topic.latencyBudgets.length - 1 && (
                          <path
                            d={`M${x + 108} 51H${x + 123}M${x + 119} 47L${x + 123} 51L${x + 119} 55`}
                            stroke="#94A3B8"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            <div className="space-y-8">
              {topic.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-20 space-y-3">
                  <h2 className="font-display text-lg font-semibold text-[#0F172A]">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, i) => (
                    <p key={i} className="text-sm leading-relaxed text-[#475569]">
                      {p}
                    </p>
                  ))}
                  {sec.bullets && (
                    <ul className="space-y-2 rounded-xl border border-[#E2E5EC] bg-[#F8F9FB] p-4">
                      {sec.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#0F172A]">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </>
        ) : (
          <Ros2ArchitectureCanvas />
        )}
      </article>

      <aside className="hidden xl:col-span-3 xl:block">
        <div className="sticky top-20 space-y-3 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-4 shadow-xs">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            On This Page
          </div>
          <nav aria-label="Table of Contents" className="space-y-1">
            {topic.sections.map((sec) => {
              const active = activeAnchor === sec.id && mode === "reader";
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={() => {
                    if (mode !== "reader") setMode("reader");
                    setActiveAnchor(sec.id);
                  }}
                  className={`block border-l-2 py-1.5 pl-3 text-xs transition-colors ${
                    active
                      ? "border-[#2563EB] font-semibold text-[#2563EB]"
                      : "border-[#E2E5EC] text-[#64748B] hover:border-[#94A3B8] hover:text-[#0F172A]"
                  }`}
                >
                  {sec.heading}
                </a>
              );
            })}
          </nav>
        </div>
      </aside>
    </div>
  );
}
