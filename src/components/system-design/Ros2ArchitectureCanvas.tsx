"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Cpu, Network } from "lucide-react";

type QosReliability = "best_effort" | "reliable";
type TransportMode = "intra_process" | "dds_udp";

interface RosNodeConfig {
  id: string;
  name: string;
  topic: string;
  rateHz: number;
  baseLatencyMs: number;
  payloadKB: number;
  enabled: boolean;
  qos: QosReliability;
}

const INITIAL_NODES: RosNodeConfig[] = [
  { id: "lidar", name: "LiDAR Driver", topic: "/scan_points", rateHz: 20, baseLatencyMs: 3.5, payloadKB: 180, enabled: true, qos: "best_effort" },
  { id: "imu", name: "IMU + Odom Sync", topic: "/imu/data_raw", rateHz: 200, baseLatencyMs: 1.0, payloadKB: 1.2, enabled: true, qos: "best_effort" },
  { id: "ekf", name: "EKF / AMCL Node", topic: "/tf (map->odom)", rateHz: 50, baseLatencyMs: 4.5, payloadKB: 2.5, enabled: true, qos: "reliable" },
  { id: "planner", name: "Nav2 / MPC Planner", topic: "/cmd_vel", rateHz: 20, baseLatencyMs: 9.0, payloadKB: 4.0, enabled: true, qos: "reliable" },
  { id: "control", name: "ros2_control Loop", topic: "/joint_efforts", rateHz: 500, baseLatencyMs: 1.5, payloadKB: 0.8, enabled: true, qos: "best_effort" },
];

export function Ros2ArchitectureCanvas() {
  const [nodes, setNodes] = useState<RosNodeConfig[]>(INITIAL_NODES);
  const [transport, setTransport] = useState<TransportMode>("intra_process");

  const metrics = useMemo(() => {
    const active = nodes.filter((n) => n.enabled);
    let totalLatency = 0;
    let totalBandwidthMBps = 0;
    const warnings: string[] = [];

    for (const n of active) {
      const qosPenalty = n.qos === "reliable" ? 1.35 : 1.0;
      const transportPenalty = transport === "dds_udp" ? 1.4 : 0.75;
      totalLatency += n.baseLatencyMs * qosPenalty * transportPenalty;
      totalBandwidthMBps += (n.payloadKB * n.rateHz) / 1024;

      if (n.id === "lidar" && n.qos === "reliable") {
        warnings.push("LiDAR PointCloud2 with Reliable QoS risks retransmission head-of-line blocking.");
      }
      if (n.id === "control" && n.qos === "reliable") {
        warnings.push("500Hz ros2_control should use Best Effort QoS to avoid ACK jitter.");
      }
    }

    if (totalLatency > 22) {
      warnings.push(`End-to-end latency (${totalLatency.toFixed(1)}ms) exceeds 22ms autonomy loop budget.`);
    }

    return {
      totalLatency: Number(totalLatency.toFixed(1)),
      totalBandwidthMBps: Number(totalBandwidthMBps.toFixed(2)),
      warnings,
      activeCount: active.length,
    };
  }, [nodes, transport]);

  const toggleNode = (id: string) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n)));
  };

  const toggleQos = (id: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, qos: n.qos === "best_effort" ? "reliable" : "best_effort" } : n
      )
    );
  };

  return (
    <div className="space-y-4 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5EC] pb-3.5">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-[#2563EB]" />
          <div>
            <h3 className="font-display text-sm font-semibold text-[#0F172A]">
              Interactive ROS 2 Architecture Canvas
            </h3>
            <p className="font-mono text-[11px] text-[#64748B]">
              Configure active nodes, DDS QoS policies, and transport IPC
            </p>
          </div>
        </div>

        <div className="flex items-center rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setTransport("intra_process")}
            className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
              transport === "intra_process"
                ? "bg-[#FFFFFF] text-[#2563EB] shadow-xs"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            Zero-Copy Intra-Process
          </button>
          <button
            type="button"
            onClick={() => setTransport("dds_udp")}
            className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
              transport === "dds_udp"
                ? "bg-[#FFFFFF] text-[#B45309] shadow-xs"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            DDS UDP Multicast
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {nodes.map((node) => (
          <div
            key={node.id}
            className={`rounded-lg border p-3 transition-colors ${
              node.enabled ? "border-[#E2E5EC] bg-[#F8F9FB]" : "border-[#E2E5EC] bg-[#F8F9FB]/50 opacity-55"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleNode(node.id)}
                className="flex items-center gap-2 text-left cursor-pointer"
              >
                <span className={`h-2.5 w-2.5 rounded-full ${node.enabled ? "bg-[#059669]" : "bg-[#94A3B8]"}`} />
                <span className="text-xs font-semibold text-[#0F172A]">{node.name}</span>
              </button>
              <span className="font-mono text-[10px] text-[#64748B]">{node.rateHz} Hz</span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <code className="font-mono text-[10px] text-[#475569]">{node.topic}</code>
              <button
                type="button"
                disabled={!node.enabled}
                onClick={() => toggleQos(node.id)}
                className={`rounded border px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                  node.qos === "best_effort"
                    ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                    : "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
                }`}
              >
                {node.qos === "best_effort" ? "Best Effort" : "Reliable"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-[#E2E5EC] pt-3.5 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-2">
          <div className="font-mono text-[10px] uppercase text-[#64748B]">E2E Latency</div>
          <div className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${metrics.totalLatency > 22 ? "text-[#B45309]" : "text-[#059669]"}`}>
            {metrics.totalLatency} ms
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-2">
          <div className="font-mono text-[10px] uppercase text-[#64748B]">DDS Bandwidth</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0F172A]">
            {metrics.totalBandwidthMBps} MB/s
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-2">
          <div className="font-mono text-[10px] uppercase text-[#64748B]">Active Nodes</div>
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-[#0F172A]">
            <Cpu className="h-3.5 w-3.5 text-[#2563EB]" />
            {metrics.activeCount}/{nodes.length}
          </div>
        </div>
      </div>

      {metrics.warnings.length > 0 ? (
        <div className="space-y-1.5 rounded-lg border border-[#FDE68A] bg-[#FEF3C7] p-3">
          {metrics.warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-[#92400E]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-xs text-[#059669]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Deterministic timing verified: all QoS policies and loop budgets are within real-time bounds.</span>
        </div>
      )}
    </div>
  );
}
