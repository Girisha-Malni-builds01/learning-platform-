"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  FlaskConical,
  Radio,
  Wifi,
  WifiOff,
} from "lucide-react";
import { LabDefinition } from "@/lib/contentLoader";
import { Button, MonoTag } from "@/components/ui/DesignPrimitives";

type WsStatus = "disconnected" | "connecting" | "connected" | "demo";

export function Ros2LabWorkspace({ lab }: { lab: LabDefinition }) {
  const [wsUrl, setWsUrl] = useState(`ws://localhost:${lab.foxglovePort}`);
  const [wsStatus, setWsStatus] = useState<WsStatus>("demo");
  const [tfPose, setTfPose] = useState({ x: 0, y: 0, theta: 0 });
  const [copiedDev, setCopiedDev] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Connect to live Foxglove WebSocket if user clicks Connect
  const handleConnectWs = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setWsStatus("connecting");
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsStatus("connected");
      };
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(String(evt.data));
          if (typeof msg.x === "number" && typeof msg.y === "number") {
            setTfPose({
              x: msg.x,
              y: msg.y,
              theta: typeof msg.theta === "number" ? msg.theta : 0,
            });
          }
        } catch {
          // ignore binary/non-JSON foxglove frames in preview
        }
      };
      ws.onerror = () => {
        setWsStatus("disconnected");
      };
      ws.onclose = () => {
        setWsStatus((prev) => (prev === "connected" ? "disconnected" : prev));
      };
    } catch {
      setWsStatus("disconnected");
    }
  };

  // Demo telemetry animation loop when in "demo" mode
  useEffect(() => {
    if (wsStatus !== "demo") return;
    let t = 0;
    const id = window.setInterval(() => {
      t += 0.08;
      setTfPose({
        x: Math.cos(t) * 1.6,
        y: Math.sin(t * 1.3) * 0.9,
        theta: t,
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [wsStatus]);

  // Render live /tf and /scan 2D canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#0B0D0E";
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = "rgba(34, 39, 43, 0.5)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const cx = w / 2 + tfPose.x * 42;
    const cy = h / 2 + tfPose.y * 42;

    // Simulated /scan 360-degree LiDAR ring
    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * Math.PI * 2 + tfPose.theta * 0.2;
      const dist = 78 + Math.sin(i * 0.4 + tfPose.theta) * 18;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist;

      ctx.strokeStyle = "rgba(16, 185, 129, 0.12)";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = "#22C55E";
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // /tf base_link frame axes
    const cosT = Math.cos(tfPose.theta);
    const sinT = Math.sin(tfPose.theta);
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + cosT * 24, cy + sinT * 24);
    ctx.stroke();

    ctx.strokeStyle = "#10B981";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - sinT * 24, cy + cosT * 24);
    ctx.stroke();

    ctx.fillStyle = "#F3F4F6";
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }, [tfPose]);

  const handleCopyDevcontainer = async () => {
    try {
      await navigator.clipboard.writeText(lab.devcontainerJson);
      setCopiedDev(true);
      setTimeout(() => setCopiedDev(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#22272B] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs text-[#10B981]">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>GAZEBO &amp; ROS 2 LABS</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F4F6] sm:text-3xl">
            {lab.title}
          </h1>
          <p className="max-w-2xl text-sm text-[#9CA3AF]">{lab.subtitle}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <MonoTag>{lab.rosDistro}</MonoTag>
            <MonoTag>{lab.simulator}</MonoTag>
            {lab.topics.map((t) => (
              <MonoTag key={t}>{t}</MonoTag>
            ))}
          </div>
        </div>

        <a
          href={lab.codespacesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0"
        >
          <Button variant="primary">
            <span>Open in GitHub Codespaces</span>
            <ExternalLink className="h-4 w-4" />
          </Button>
        </a>
      </div>

      {/* Main 2-Column Lab Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live Foxglove WebSocket /tf + /scan Visualizer */}
        <div className="space-y-4 rounded-xl border border-[#22272B] bg-[#121517] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#22272B] pb-3.5">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-[#10B981]" />
              <div>
                <h2 className="text-sm font-semibold text-[#F3F4F6]">
                  Live /tf &amp; /scan Visualizer
                </h2>
                <p className="font-mono text-[11px] text-[#6B7280]">
                  Foxglove Bridge WebSocket ({wsUrl})
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] ${
                wsStatus === "connected"
                  ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
                  : wsStatus === "demo"
                    ? "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]"
                    : "border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]"
              }`}
            >
              {wsStatus === "disconnected" ? (
                <WifiOff className="h-3 w-3" />
              ) : (
                <Wifi className="h-3 w-3" />
              )}
              {wsStatus === "connected"
                ? "WS Connected"
                : wsStatus === "demo"
                  ? "Demo Stream"
                  : wsStatus === "connecting"
                    ? "Connecting..."
                    : "Disconnected"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={wsUrl}
              onChange={(e) => setWsUrl(e.target.value)}
              className="flex-1 rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3 py-1.5 font-mono text-xs text-[#F3F4F6] focus:border-[#10B981] focus:outline-none"
            />
            <Button size="sm" variant="primary" onClick={handleConnectWs}>
              Connect WS
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setWsStatus("demo")}
            >
              Demo Stream
            </Button>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#22272B] bg-[#0B0D0E]">
            <canvas
              ref={canvasRef}
              width={560}
              height={280}
              className="h-64 w-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#9CA3AF]">
            <span>
              /tf base_link: x={tfPose.x.toFixed(2)}m, y={tfPose.y.toFixed(2)}m,
              θ={tfPose.theta.toFixed(2)}rad
            </span>
            <span className="text-[#10B981]">72-beam /scan active</span>
          </div>
        </div>

        {/* Right: .devcontainer Launcher & Instructions */}
        <div className="space-y-4 rounded-xl border border-[#22272B] bg-[#121517] p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#22272B] pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-[#F3F4F6]">
                .devcontainer/devcontainer.json
              </h2>
              <p className="font-mono text-[11px] text-[#6B7280]">
                Zero local setup • Port {lab.foxglovePort} forwarded
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyDevcontainer}
              className="inline-flex items-center gap-1 rounded-md border border-[#22272B] bg-[#0B0D0E] px-2.5 py-1 font-mono text-[11px] text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
            >
              {copiedDev ? (
                <>
                  <Check className="h-3 w-3 text-[#10B981]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>

          <pre className="overflow-x-auto rounded-lg border border-[#22272B] bg-[#0B0D0E] p-3.5 font-mono text-[11px] leading-relaxed text-[#F3F4F6]">
            <code>{lab.devcontainerJson}</code>
          </pre>

          <div className="space-y-2 rounded-lg border border-[#22272B] bg-[#0B0D0E] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#10B981]">
              Quickstart Commands
            </div>
            <pre className="overflow-x-auto font-mono text-[11px] text-[#9CA3AF]">
              {`ros2 launch go_chase_it gazebo.launch.py\nros2 launch foxglove_bridge foxglove_bridge_launch.xml port:=${lab.foxglovePort}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
