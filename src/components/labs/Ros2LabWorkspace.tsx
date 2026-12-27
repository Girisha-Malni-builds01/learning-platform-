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

  const handleConnectWs = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setWsStatus("connecting");
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      ws.onopen = () => setWsStatus("connected");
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
          // ignore
        }
      };
      ws.onerror = () => setWsStatus("disconnected");
      ws.onclose = () => setWsStatus((prev) => (prev === "connected" ? "disconnected" : prev));
    } catch {
      setWsStatus("disconnected");
    }
  };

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(226, 229, 236, 0.9)";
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

    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * Math.PI * 2 + tfPose.theta * 0.2;
      const dist = 78 + Math.sin(i * 0.4 + tfPose.theta) * 18;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist;

      ctx.strokeStyle = "rgba(37, 99, 235, 0.14)";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const cosT = Math.cos(tfPose.theta);
    const sinT = Math.sin(tfPose.theta);
    ctx.strokeStyle = "#DC2626";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + cosT * 24, cy + sinT * 24);
    ctx.stroke();

    ctx.strokeStyle = "#059669";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - sinT * 24, cy + cosT * 24);
    ctx.stroke();

    ctx.fillStyle = "#0F172A";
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
      <div className="flex flex-col gap-4 border-b border-[#E2E5EC] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#2563EB]">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>GAZEBO &amp; ROS 2 LABS</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {lab.title}
          </h1>
          <p className="max-w-2xl text-sm text-[#475569]">{lab.subtitle}</p>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5EC] pb-3.5">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-[#2563EB]" />
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F172A]">
                  Live /tf &amp; /scan Visualizer
                </h2>
                <p className="font-mono text-[11px] text-[#64748B]">
                  Foxglove Bridge WebSocket ({wsUrl})
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] ${
                wsStatus === "connected"
                  ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                  : wsStatus === "demo"
                    ? "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
                    : "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]"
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
              className="flex-1 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] px-3 py-1.5 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
            <Button size="sm" variant="primary" onClick={handleConnectWs}>
              Connect WS
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setWsStatus("demo")}>
              Demo Stream
            </Button>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E2E5EC] bg-[#F8FAFC]">
            <canvas ref={canvasRef} width={560} height={280} className="h-64 w-full object-cover" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#475569]">
            <span>
              /tf base_link: x={tfPose.x.toFixed(2)}m, y={tfPose.y.toFixed(2)}m,
              θ={tfPose.theta.toFixed(2)}rad
            </span>
            <span className="font-semibold text-[#059669]">72-beam /scan active</span>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-[#E2E5EC] bg-[#FFFFFF] p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E2E5EC] pb-3.5">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#0F172A]">
                .devcontainer/devcontainer.json
              </h2>
              <p className="font-mono text-[11px] text-[#64748B]">
                Zero local setup • Port {lab.foxglovePort} forwarded
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyDevcontainer}
              className="inline-flex items-center gap-1 rounded-md border border-[#E2E5EC] bg-[#F8F9FB] px-2.5 py-1 font-mono text-[11px] text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              {copiedDev ? (
                <>
                  <Check className="h-3 w-3 text-[#059669]" />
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

          <pre className="overflow-x-auto rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-3.5 font-mono text-[11px] leading-relaxed text-[#0F172A]">
            <code>{lab.devcontainerJson}</code>
          </pre>

          <div className="space-y-2 rounded-lg border border-[#E2E5EC] bg-[#F8F9FB] p-3.5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2563EB]">
              Quickstart Commands
            </div>
            <pre className="overflow-x-auto font-mono text-[11px] text-[#475569]">
              {`ros2 launch go_chase_it gazebo.launch.py\nros2 launch foxglove_bridge foxglove_bridge_launch.xml port:=${lab.foxglovePort}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
