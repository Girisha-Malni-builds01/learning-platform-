"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  FolderGit2,
  Cpu,
  FileText,
  FlaskConical,
  BookOpen,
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
}

const PRIMARY_NAV: NavItem[] = [
  { label: "My Prep", href: "/my-prep", icon: LayoutDashboard },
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
            ? "bg-[#EFF6FF] text-[#1E1B4B] shadow-[inset_0_0_0_1px_#BFDBFE]"
            : "text-[#475569] hover:bg-[#F8F9FB] hover:text-[#0F172A]"
        } ${collapsed ? "justify-center px-2" : ""}`}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-[#2563EB]"
          />
        )}

        <Icon
          className={`h-[17px] w-[17px] shrink-0 transition-colors ${
            active
              ? "text-[#2563EB]"
              : "text-[#64748B] group-hover:text-[#0F172A]"
          }`}
        />

        {!collapsed && (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate leading-tight">{item.label}</div>
              {item.sublabel && (
                <div className="truncate font-mono text-[10px] text-[#64748B]">
                  {item.sublabel}
                </div>
              )}
            </div>
          </div>
        )}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-[#E2E5EC] bg-[#FFFFFF]">
      {/* Top Brand Logo + Collapse Toggle */}
      <div
        className={`flex h-14 shrink-0 items-center border-b border-[#E2E5EC] px-3 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        <Link
          href="/"
          onClick={onCloseMobile}
          className={`flex items-center gap-2.5 overflow-hidden ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <BrandLogo className="h-7 w-7 shrink-0" />
          {!collapsed && (
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-[15px] font-bold tracking-tight text-[#0F172A]">
                Iyaara
              </span>
              <span className="rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#2563EB]">
                CAD
              </span>
            </div>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar (⌘B)"
            className="hidden h-7 w-7 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:inline-flex cursor-pointer"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Expand toggle button when collapsed */}
      {collapsed && (
        <div className="hidden justify-center border-b border-[#E2E5EC] py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar (⌘B)"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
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
      <div className="shrink-0 space-y-1 border-t border-[#E2E5EC] px-2.5 py-3">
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
            className="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-xs"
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
