"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Code2,
  Map,
  FolderGit2,
  Cpu,
  FileText,
  FlaskConical,
  BookOpen,
  Flame,
  Compass,
  Sparkles,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/icons/RoboticsSvgIcons";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  sublabel?: string;
  badge?: "live" | string;
}

const PRIMARY_NAV: NavItem[] = [
  { label: "My Prep", href: "/my-prep", icon: LayoutDashboard },
  { label: "Problems", href: "/problems", icon: Code2 },
  { label: "Study Plans", href: "/study-plans", icon: Map },
  { label: "Projects", href: "/projects", icon: FolderGit2 },
  {
    label: "System Design",
    href: "/system-design",
    icon: Cpu,
    sublabel: "Robotics Architecture",
  },
  { label: "Research Papers", href: "/research-papers", icon: FileText },
  {
    label: "Labs",
    href: "/labs",
    icon: FlaskConical,
    sublabel: "Gazebo & ROS 2",
  },
  { label: "Articles", href: "/articles", icon: BookOpen },
  {
    label: "Daily Problem",
    href: "/daily-problem",
    icon: Flame,
    badge: "live",
  },
];

const BOTTOM_NAV: NavItem[] = [
  { label: "Guides", href: "/guides", icon: Compass },
  { label: "Creator Program", href: "/creator-program", icon: Sparkles },
  { label: "Changelog", href: "/changelog", icon: History },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/study-plans" && pathname === "/") return true;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavItem = (item: NavItem) => {
    const active = isActive(item.href);
    const Icon = item.icon;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onCloseMobile}
        title={collapsed ? item.label : undefined}
        className={`group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-150 ${
          active
            ? "bg-[#181C1F] text-[#F3F4F6] shadow-[inset_0_0_0_1px_#22272B]"
            : "text-[#9CA3AF] hover:bg-[#181C1F]/70 hover:text-[#F3F4F6]"
        } ${collapsed ? "justify-center px-2" : ""}`}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-[#10B981]"
          />
        )}

        <Icon
          className={`h-[17px] w-[17px] shrink-0 transition-colors ${
            active
              ? "text-[#10B981]"
              : "text-[#6B7280] group-hover:text-[#9CA3AF]"
          }`}
        />

        {!collapsed && (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate leading-tight">{item.label}</div>
              {item.sublabel && (
                <div className="truncate font-mono text-[10px] text-[#6B7280]">
                  {item.sublabel}
                </div>
              )}
            </div>
            {item.badge === "live" && (
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
              </span>
            )}
          </div>
        )}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#121517] border-r border-[#22272B]">
      {/* Top Brand Logo + Collapse Toggle */}
      <div
        className={`flex h-14 shrink-0 items-center border-b border-[#22272B] px-3 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        <Link
          href="/study-plans"
          onClick={onCloseMobile}
          className={`flex items-center gap-2.5 overflow-hidden ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <BrandLogo className="h-7 w-7 shrink-0" />
          {!collapsed && (
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-semibold tracking-tight text-[#F3F4F6]">
                Iyaara
              </span>
              <span className="rounded border border-[#22272B] bg-[#0B0D0E] px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-[#10B981]">
                OSS
              </span>
            </div>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar ([)"
            className="hidden h-7 w-7 items-center justify-center rounded-md text-[#6B7280] transition-colors hover:bg-[#181C1F] hover:text-[#F3F4F6] lg:inline-flex cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#181C1F] hover:text-[#F3F4F6] lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Expand toggle button when collapsed */}
      {collapsed && (
        <div className="hidden justify-center border-b border-[#22272B] py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar ([)"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] transition-colors hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Primary Nav */}
      <nav
        aria-label="Primary Navigation"
        className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3"
      >
        {PRIMARY_NAV.map(renderNavItem)}
      </nav>

      {/* Bottom Links */}
      <div className="shrink-0 space-y-1 border-t border-[#22272B] px-2.5 py-3">
        {BOTTOM_NAV.map(renderNavItem)}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 ease-out lg:block ${
          collapsed ? "w-[68px]" : "w-[244px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[260px]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
