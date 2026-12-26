import React from "react";
import { ProjectTrack, StudyTrack } from "@/data/study-plans";

export function BrandLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="6"
        fill="#121517"
        stroke="#22272B"
        strokeWidth="1.5"
      />
      <path
        d="M8.5 19.5L14 7.5L19.5 19.5"
        stroke="#10B981"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="7.5" r="2" fill="#22C55E" />
      <circle cx="8.5" cy="19.5" r="1.75" fill="#F3F4F6" />
      <circle cx="19.5" cy="19.5" r="1.75" fill="#F3F4F6" />
      <path
        d="M10.8 15.5H17.2"
        stroke="#9CA3AF"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StudyTrackIcon({
  iconKey,
  className = "h-10 w-10",
}: {
  iconKey: StudyTrack["iconKey"];
  className?: string;
}) {
  switch (iconKey) {
    case "spatial-algebra":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="15" stroke="#2E353B" strokeWidth="1.25" strokeDasharray="3 3" />
          <ellipse cx="24" cy="24" rx="15" ry="6" stroke="#9CA3AF" strokeWidth="1.25" />
          <path d="M24 24V8" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M24 24L36 30" stroke="#F3F4F6" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M24 24L13 31" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="24" cy="8" r="2" fill="#10B981" />
          <circle cx="24" cy="24" r="2" fill="#F3F4F6" />
        </svg>
      );
    case "probability-filtering":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M6 36H42" stroke="#2E353B" strokeWidth="1.25" strokeLinecap="round" />
          <path
            d="M8 36C14 36 16 14 24 14C32 14 34 36 40 36"
            stroke="#10B981"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="24"
            cy="25"
            rx="10"
            ry="5"
            transform="rotate(-18 24 25)"
            stroke="#9CA3AF"
            strokeWidth="1.2"
            strokeDasharray="2.5 2.5"
          />
          <circle cx="24" cy="25" r="2" fill="#22C55E" />
        </svg>
      );
    case "calculus-dynamics":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M10 38L20 22L34 14" stroke="#F3F4F6" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="38" r="2.5" stroke="#9CA3AF" strokeWidth="1.25" fill="#0B0D0E" />
          <circle cx="20" cy="22" r="2.5" stroke="#10B981" strokeWidth="1.5" fill="#0B0D0E" />
          <circle cx="34" cy="14" r="2.5" fill="#10B981" />
          <path
            d="M28 28C32 24 37 25 39 29"
            stroke="#9CA3AF"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeDasharray="2 2"
          />
          <path d="M34 14L41 10" stroke="#10B981" strokeWidth="1.25" strokeDasharray="2 2" />
        </svg>
      );
    case "numerical-optimization":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <ellipse cx="26" cy="24" rx="16" ry="11" stroke="#2E353B" strokeWidth="1.2" />
          <ellipse cx="26" cy="24" rx="10" ry="6.5" stroke="#9CA3AF" strokeWidth="1.2" />
          <ellipse cx="26" cy="24" rx="4" ry="2.5" stroke="#10B981" strokeWidth="1.35" />
          <path
            d="M11 33L17 27L21 26L26 24"
            stroke="#22C55E"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11" cy="33" r="1.75" fill="#F3F4F6" />
          <circle cx="26" cy="24" r="2" fill="#22C55E" />
        </svg>
      );
    case "kinematics":
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <path d="M8 34H36" stroke="#2E353B" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M14 34L19 20L31 14L35 20" stroke="#F3F4F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="14" cy="34" r="2.2" fill="#10B981" />
          <circle cx="19" cy="20" r="2.2" stroke="#10B981" strokeWidth="1.4" fill="#0B0D0E" />
          <circle cx="31" cy="14" r="2.2" stroke="#9CA3AF" strokeWidth="1.4" fill="#0B0D0E" />
        </svg>
      );
    case "state-estimation":
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 28C12 27 16 17 22 18C28 19 31 13 37 12"
            stroke="#10B981"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="24" r="1.5" fill="#9CA3AF" />
          <circle cx="20" cy="22" r="1.5" fill="#9CA3AF" />
          <circle cx="27" cy="15" r="1.5" fill="#9CA3AF" />
          <circle cx="34" cy="15" r="1.5" fill="#9CA3AF" />
          <rect x="6" y="8" width="32" height="28" rx="4" stroke="#22272B" strokeWidth="1.2" />
        </svg>
      );
    case "slam":
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 28C10 18 16 11 24 12C32 13 35 21 31 28C27 34 15 34 12 28Z"
            stroke="#9CA3AF"
            strokeWidth="1.3"
            strokeDasharray="3 2.5"
          />
          <circle cx="14" cy="18" r="2" fill="#10B981" />
          <circle cx="29" cy="16" r="2" fill="#F3F4F6" />
          <circle cx="28" cy="29" r="2" fill="#F3F4F6" />
          <path d="M14 18L29 16L28 29" stroke="#10B981" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "motion-planning":
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <rect x="17" y="16" width="9" height="12" rx="2" stroke="#EF4444" strokeOpacity="0.6" strokeWidth="1.25" fill="#EF4444" fillOpacity="0.08" />
          <path
            d="M8 32C11 21 15 11 22 11C29 11 31 24 36 14"
            stroke="#10B981"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="8" cy="32" r="2" fill="#F3F4F6" />
          <circle cx="36" cy="14" r="2.2" fill="#22C55E" />
        </svg>
      );
    case "robot-learning":
      return (
        <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
          <circle cx="11" cy="15" r="2" stroke="#9CA3AF" strokeWidth="1.25" />
          <circle cx="11" cy="29" r="2" stroke="#9CA3AF" strokeWidth="1.25" />
          <circle cx="22" cy="11" r="2" stroke="#10B981" strokeWidth="1.25" />
          <circle cx="22" cy="22" r="2" stroke="#10B981" strokeWidth="1.25" />
          <circle cx="22" cy="33" r="2" stroke="#10B981" strokeWidth="1.25" />
          <circle cx="33" cy="22" r="2.5" fill="#22C55E" />
          <path d="M13 15L20 11M13 15L20 22M13 29L20 22M13 29L20 33M24 11L31 22M24 22L31 22M24 33L31 22" stroke="#2E353B" strokeWidth="1.15" />
        </svg>
      );
  }
}

export function ProjectIllustration({
  iconKey,
  className = "h-28 w-full",
}: {
  iconKey: ProjectTrack["iconKey"];
  className?: string;
}) {
  switch (iconKey) {
    case "manipulator-control":
      return (
        <svg viewBox="0 0 240 100" fill="none" className={className} aria-hidden="true">
          <path d="M24 84H216" stroke="#22272B" strokeWidth="1" />
          <rect x="46" y="74" width="28" height="10" rx="2" stroke="#2E353B" strokeWidth="1.25" fill="#181C1F" />
          <path d="M60 74L84 42L134 28L164 46" stroke="#F3F4F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="74" r="4" fill="#10B981" />
          <circle cx="84" cy="42" r="4" stroke="#10B981" strokeWidth="1.75" fill="#0B0D0E" />
          <circle cx="134" cy="28" r="4" stroke="#9CA3AF" strokeWidth="1.75" fill="#0B0D0E" />
          <path d="M164 46L173 41M164 46L172 53" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="188" cy="46" r="14" stroke="#10B981" strokeOpacity="0.35" strokeDasharray="3 3" />
          <path d="M188 38V54M180 46H196" stroke="#10B981" strokeWidth="1.2" />
        </svg>
      );
    case "mobile-autonomy":
      return (
        <svg viewBox="0 0 240 100" fill="none" className={className} aria-hidden="true">
          <rect x="34" y="42" width="38" height="24" rx="4" stroke="#F3F4F6" strokeWidth="1.5" fill="#181C1F" />
          <circle cx="44" cy="68" r="5" stroke="#10B981" strokeWidth="1.5" fill="#0B0D0E" />
          <circle cx="62" cy="68" r="5" stroke="#10B981" strokeWidth="1.5" fill="#0B0D0E" />
          <path d="M72 54C108 54 114 28 148 28C174 28 186 58 208 52" stroke="#10B981" strokeWidth="1.6" strokeDasharray="4 3" />
          <circle cx="208" cy="52" r="4" fill="#22C55E" />
          <rect x="118" y="54" width="22" height="22" rx="3" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.2" fill="#F59E0B" fillOpacity="0.08" />
          <path d="M72 54L104 38M72 54L106 54M72 54L102 68" stroke="#2E353B" strokeWidth="1" />
        </svg>
      );
    case "perception-3d":
      return (
        <svg viewBox="0 0 240 100" fill="none" className={className} aria-hidden="true">
          <rect x="44" y="24" width="44" height="44" rx="3" stroke="#2E353B" strokeWidth="1.2" strokeDasharray="3 3" />
          <rect x="128" y="22" width="68" height="54" rx="4" stroke="#10B981" strokeOpacity="0.5" strokeWidth="1.25" />
          {[
            [56, 36], [66, 31], [74, 42], [58, 52], [72, 58], [80, 33],
            [144, 34], [154, 40], [166, 31], [176, 48], [150, 56], [164, 62], [182, 36], [140, 48],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx % 3 === 0 ? "2" : "1.5"}
              fill={idx % 2 === 0 ? "#10B981" : "#9CA3AF"}
            />
          ))}
          <path d="M96 46H120" stroke="#9CA3AF" strokeWidth="1.25" strokeDasharray="2 2" />
          <path d="M115 42L120 46L115 50" stroke="#10B981" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "quadruped-rl":
      return (
        <svg viewBox="0 0 240 100" fill="none" className={className} aria-hidden="true">
          <path d="M24 80H216" stroke="#22272B" strokeWidth="1" />
          <rect x="82" y="34" width="76" height="16" rx="5" stroke="#F3F4F6" strokeWidth="1.5" fill="#181C1F" />
          <path d="M92 50L82 66L90 80" stroke="#10B981" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M104 50L112 65L106 80" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M138 50L128 66L136 80" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M148 50L158 65L152 80" stroke="#10B981" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="152" cy="42" r="2.5" fill="#22C55E" />
          <path d="M168 38H198" stroke="#10B981" strokeWidth="1.25" strokeDasharray="3 3" />
          <path d="M192 33L198 38L192 43" stroke="#10B981" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "ros2-gazebo":
      return (
        <svg viewBox="0 0 240 100" fill="none" className={className} aria-hidden="true">
          <rect x="32" y="24" width="46" height="22" rx="4" stroke="#9CA3AF" strokeWidth="1.25" fill="#181C1F" />
          <rect x="32" y="56" width="46" height="22" rx="4" stroke="#9CA3AF" strokeWidth="1.25" fill="#181C1F" />
          <rect x="102" y="38" width="48" height="26" rx="4" stroke="#10B981" strokeWidth="1.5" fill="#10B981" fillOpacity="0.08" />
          <rect x="174" y="38" width="40" height="26" rx="4" stroke="#F3F4F6" strokeWidth="1.25" fill="#181C1F" />
          <path d="M78 35L102 48M78 67L102 54M150 51H174" stroke="#10B981" strokeWidth="1.35" strokeLinecap="round" />
          <circle cx="126" cy="51" r="3" fill="#22C55E" />
        </svg>
      );
    case "sim-to-real":
      return (
        <svg viewBox="0 0 240 100" fill="none" className={className} aria-hidden="true">
          <rect x="32" y="24" width="64" height="52" rx="6" stroke="#2E353B" strokeWidth="1.25" strokeDasharray="3 3" />
          <rect x="144" y="24" width="64" height="52" rx="6" stroke="#10B981" strokeWidth="1.5" fill="#181C1F" />
          <path d="M46 58L58 40L70 50L82 34" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M158 58L170 40L182 50L194 34" stroke="#22C55E" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M104 50H136" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M130 45L136 50L130 55" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
