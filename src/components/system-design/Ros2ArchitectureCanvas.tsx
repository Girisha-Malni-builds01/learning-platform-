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
  {
    id: "lidar",
    name: "LiDAR Driver",
    topic: "/scan_points",
    rateHz: 20,
    baseLatencyMs: 3.5,
    payloadKB: 180,
    enabled: true,
    qos: "best_effort",
  },
  {
    id: "imu",
    name: "IMU + Odom Sync",
    topic: "/imu/data_raw",
    rateHz: 200,
    baseLatencyMs: 1.0,
    payloadKB: 1.2,
    enabled: true,
    qos: "best_effort",
  },
  {
    id: "ekf",
    name: "EKF / AMCL Node",
    topic: "/tf (map->odom)",
    rateHz: 50,
    baseLatencyMs: 4.5,
    payloadKB: 2.5,
    enabled: true,
    qos: "reliable",
  },
  {
    id: "planner",
    name: "Nav2 / MPC Planner",
    topic: "/cmd_vel",
    rateHz: 20,
    baseLatencyMs: 9.0,
    payloadKB: 4.0,
    enabled: true,
    qos: "reliable",
  },
  {
    id: "control",
    name: "ros2_control Loop",
    topic: "/joint_efforts",
    rateHz: 500,
    baseLatencyMs: 1.5,
    payloadKB: 0.8,
    enabled: true,
    qos: "best_effort",
  },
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
        warnings.push(
          "LiDAR PointCloud2 with Reliable QoS risks retransmission head-of-line blocking."
        );
      }
      if (n.id === "control" && n.qos === "reliable") {
        warnings.push(
          "500Hz ros2_control should use Best Effort QoS to avoid ACK jitter."
        );
      }
    }

    if (totalLatency > 22) {
      warnings.push(
        `End-to-end latency (${totalLatency.toFixed(1)}ms) exceeds 22ms autonomy loop budget.`
      );
    }

    return {
      totalLatency: Number(totalLatency.toFixed(1)),
      totalBandwidthMBps: Number(totalBandwidthMBps.toFixed(2)),
      warnings,
      activeCount: active.length,
    };
  }, [nodes, transport]);

  const toggleNode = (id: string) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n))
    );
  };

  const toggleQos = (id: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, qos: n.qos === "best_effort" ? "reliable" : "best_effort" }
          : n
      )
    );
  };

  return (
    <div className="space-y-4 rounded-xl border border-[#22272B] bg-[#121517] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#22272B] pb-3.5">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-[#10B981]" />
          <div>
            <h3 className="text-sm font-semibold text-[#F3F4F6]">
              Interactive ROS 2 Architecture Canvas
            </h3>
            <p className="font-mono text-[11px] text-[#6B7280]">
              Configure active nodes, DDS QoS policies, and transport IPC
            </p>
          </div>
        </div>

        <div className="flex items-center rounded-lg border border-[#22272B] bg-[#0B0D0E] p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setTransport("intra_process")}
            className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
              transport === "intra_process"
                ? "bg-[#181C1F] text-[#10B981]"
                : "text-[#6B7280] hover:text-[#F3F4F6]"
            }`}
          >
            Zero-Copy Intra-Process
          </button>
          <button
            type="button"
            onClick={() => setTransport("dds_udp")}
            className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
              transport === "dds_udp"
                ? "bg-[#181C1F] text-[#F59E0B]"
                : "text-[#6B7280] hover:text-[#F3F4F6]"
            }`}
          >
            DDS UDP Multicast
          </button>
        </div>
      </div>

      {/* Node Cards */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {nodes.map((node) => (
          <div
            key={node.id}
            className={`rounded-lg border p-3 transition-colors ${
              node.enabled
                ? "border-[#22272B] bg-[#0B0D0E]"
                : "border-[#22272B]/50 bg-[#0B0D0E]/40 opacity-55"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleNode(node.id)}
                className="flex items-center gap-2 text-left cursor-pointer"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    node.enabled ? "bg-[#10B981]" : "bg-[#6B7280]"
                  }`}
                />
                <span className="text-xs font-semibold text-[#F3F4F6]">
                  {node.name}
                </span>
              </button>
              <span className="font-mono text-[10px] text-[#6B7280]">
                {node.rateHz} Hz
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <code className="font-mono text-[10px] text-[#9CA3AF]">
                {node.topic}
              </code>
              <button
                type="button"
                disabled={!node.enabled}
                onClick={() => toggleQos(node.id)}
                className={`rounded border px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                  node.qos === "best_effort"
                    ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
                    : "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]"
                }`}
              >
                {node.qos === "best_effort" ? "Best Effort" : "Reliable"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Automated Latency & Bandwidth Feedback */}
      <div className="grid grid-cols-1 gap-3 border-t border-[#22272B] pt-3.5 sm:grid-cols-3">
        <div className="rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3 py-2">
          <div className="font-mono text-[10px] uppercase text-[#6B7280]">
            E2E Latency
          </div>
          <div
            className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
              metrics.totalLatency > 22 ? "text-[#F59E0B]" : "text-[#10B981]"
            }`}
          >
            {metrics.totalLatency} ms
          </div>
        </div>
        <div className="rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3 py-2">
          <div className="font-mono text-[10px] uppercase text-[#6B7280]">
            DDS Bandwidth
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F3F4F6]">
            {metrics.totalBandwidthMBps} MB/s
          </div>
        </div>
        <div className="rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3 py-2">
          <div className="font-mono text-[10px] uppercase text-[#6B7280]">
            Active Nodes
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-[#F3F4F6]">
            <Cpu className="h-3.5 w-3.5 text-[#10B981]" />
            {metrics.activeCount}/{nodes.length}
          </div>
        </div>
      </div>

      {/* Diagnostics */}
      {metrics.warnings.length > 0 ? (
        <div className="space-y-1.5 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3">
          {metrics.warnings.map((w, i) => (
            <div
              key={i}
              className="flex items-start gap-2 text-xs text-[#F59E0B]"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 p-3 text-xs text-[#10B981]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>
            Deterministic timing verified: all QoS policies and loop budgets
            are within real-time bounds.
          </span>
        </div>
      )}
    </div>
  );
}
