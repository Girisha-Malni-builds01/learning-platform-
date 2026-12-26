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

  // Scroll-spy for Right Sticky Table of Contents
  useEffect(() => {
    if (mode !== "reader") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveAnchor(entry.target.id);
          }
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

  const totalBudgetMs = topic.latencyBudgets.reduce(
    (s, b) => s + b.budgetMs,
    0
  );

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* 1. Left Curriculum Tree Sidebar */}
      <aside className="space-y-4 rounded-xl border border-[#22272B] bg-[#121517] p-4 xl:col-span-3 xl:self-start">
        <div className="space-y-1 border-b border-[#22272B] pb-3.5">
          <h2 className="text-sm font-semibold text-[#F3F4F6]">
            Robotics System Design
          </h2>
          <p className="font-mono text-[11px] text-[#6B7280]">
            32 topics • 18 architectures
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics..."
            className="w-full rounded-lg border border-[#22272B] bg-[#0B0D0E] py-1.5 pl-8 pr-3 text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
          />
        </div>

        <div className="space-y-5">
          {SYSTEM_DESIGN_SECTIONS.map((sec) => {
            const items = filteredTopics.filter(
              (t) => t.sectionNumber === sec.number
            );
            if (items.length === 0) return null;

            return (
              <div key={sec.number} className="space-y-1.5">
                <div className="flex items-center gap-2 px-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  <span className="text-[#10B981]">{sec.number}</span>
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
                            ? "bg-[#181C1F] font-medium text-[#F3F4F6]"
                            : "text-[#9CA3AF] hover:bg-[#181C1F]/60 hover:text-[#F3F4F6]"
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-[#10B981]"
                          />
                        )}
                        <span className="truncate pl-1">{item.title}</span>
                        {item.badge && (
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] ${
                              item.badge === "ROS 2"
                                ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
                                : "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]"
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

      {/* 2. Center Reading Canvas */}
      <article className="space-y-6 xl:col-span-6">
        <header className="space-y-3 border-b border-[#22272B] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-xs text-[#10B981]">
              {topic.sectionNumber} • {topic.sectionTitle}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#22272B] bg-[#121517] px-2.5 py-0.5 font-mono text-[11px] text-[#9CA3AF]">
              <Clock className="h-3 w-3 text-[#10B981]" />
              {topic.readTime}
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F4F6] sm:text-3xl">
            {topic.title}
          </h1>
          <p className="text-sm leading-relaxed text-[#9CA3AF]">
            {topic.summary}
          </p>

          {/* Reader | Architecture Canvas Mode Toggle */}
          <div className="pt-1">
            <div className="inline-flex items-center rounded-lg border border-[#22272B] bg-[#121517] p-0.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setMode("reader")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors cursor-pointer ${
                  mode === "reader"
                    ? "bg-[#181C1F] text-[#F3F4F6]"
                    : "text-[#6B7280] hover:text-[#F3F4F6]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 text-[#10B981]" />
                Reader
              </button>
              <button
                type="button"
                onClick={() => setMode("canvas")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors cursor-pointer ${
                  mode === "canvas"
                    ? "bg-[#181C1F] text-[#F3F4F6]"
                    : "text-[#6B7280] hover:text-[#F3F4F6]"
                }`}
              >
                <Layers className="h-3.5 w-3.5 text-[#10B981]" />
                Architecture Canvas
              </button>
            </div>
          </div>
        </header>

        {mode === "reader" ? (
          <>
            {/* Dark-mode SVG Architecture Diagram with Latency Budgets */}
            <div className="rounded-xl border border-[#22272B] bg-[#121517] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  End-to-End Autonomy Pipeline &amp; Latency Budget
                </span>
                <span className="font-mono text-[11px] text-[#10B981]">
                  Total: {totalBudgetMs.toFixed(1)} ms
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#22272B] bg-[#0B0D0E] bg-grid-subtle p-3">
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
                          fill="#121517"
                          stroke={idx === 3 ? "#10B981" : "#22272B"}
                          strokeWidth="1.25"
                        />
                        <text
                          x={x + 53}
                          y="40"
                          textAnchor="middle"
                          fill="#F3F4F6"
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
                          fill="#10B981"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {b.budgetMs} ms
                        </text>
                        <text
                          x={x + 53}
                          y="72"
                          textAnchor="middle"
                          fill="#6B7280"
                          fontSize="9"
                          fontFamily="monospace"
                        >
                          {b.rateHz}
                        </text>

                        {idx < topic.latencyBudgets.length - 1 && (
                          <path
                            d={`M${x + 108} 51H${x + 123}M${x + 119} 47L${x + 123} 51L${x + 119} 55`}
                            stroke="#2E353B"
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

            {/* Prose Sections */}
            <div className="space-y-8">
              {topic.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-20 space-y-3">
                  <h2 className="text-lg font-semibold text-[#F3F4F6]">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, i) => (
                    <p
                      key={i}
                      className="text-sm leading-relaxed text-[#9CA3AF]"
                    >
                      {p}
                    </p>
                  ))}
                  {sec.bullets && (
                    <ul className="space-y-2 rounded-xl border border-[#22272B] bg-[#121517] p-4">
                      {sec.bullets.map((b, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F3F4F6]"
                        >
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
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

      {/* 3. Right Sticky Table of Contents */}
      <aside className="hidden xl:col-span-3 xl:block">
        <div className="sticky top-20 space-y-3 rounded-xl border border-[#22272B] bg-[#121517] p-4">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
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
                      ? "border-[#10B981] font-medium text-[#F3F4F6]"
                      : "border-[#22272B] text-[#6B7280] hover:border-[#2E353B] hover:text-[#9CA3AF]"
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
