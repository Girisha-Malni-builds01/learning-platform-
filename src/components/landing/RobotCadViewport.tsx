"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface RobotCadViewportProps {
  /** Normalized scroll progress across the showcase [0..1] */
  progress: number;
  /** Whether the viewport is currently in Dark Flight-Deck HUD mode */
  isDarkHud: boolean;
}

export function RobotCadViewport({
  progress,
  isDarkHud,
}: RobotCadViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(progress);
  const isDarkRef = useRef(isDarkHud);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    isDarkRef.current = isDarkHud;
  }, [isDarkHud]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.8, 3.6, 4.8);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const robotGroup = new THREE.Group();
    scene.add(robotGroup);

    // Materials updated dynamically between Blueprint Light and Flight-Deck Dark
    const chassisLineMat = new THREE.LineBasicMaterial({
      color: 0x111827,
      transparent: true,
      opacity: 0.88,
    });
    const accentMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.95,
    });
    const contourMat = new THREE.LineBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.0,
    });

    // 1. Central Chassis (Chamfered Aerospace/AMR Body)
    const bodyGeo = new THREE.BoxGeometry(1.7, 0.42, 1.3);
    const bodyEdges = new THREE.EdgesGeometry(bodyGeo);
    const bodyWire = new THREE.LineSegments(bodyEdges, chassisLineMat);
    robotGroup.add(bodyWire);

    // Inner avionics bay wireframe
    const bayGeo = new THREE.BoxGeometry(1.1, 0.28, 0.8);
    const bayWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(bayGeo),
      accentMat
    );
    robotGroup.add(bayWire);

    // 2. Top LiDAR Turret + Stereo Camera Bar
    const lidarGeo = new THREE.CylinderGeometry(0.28, 0.3, 0.22, 16);
    const lidarWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(lidarGeo),
      accentMat
    );
    lidarWire.position.set(0.15, 0.32, 0);
    robotGroup.add(lidarWire);

    const stereoGeo = new THREE.BoxGeometry(0.16, 0.14, 0.72);
    const stereoWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(stereoGeo),
      chassisLineMat
    );
    stereoWire.position.set(0.86, 0.08, 0);
    robotGroup.add(stereoWire);

    // 3. Four Diagonal Rotor/Wheel Booms + Animated Vector Arcs
    const boomCoords: [number, number][] = [
      [1.15, 0.95],
      [1.15, -0.95],
      [-1.15, 0.95],
      [-1.15, -0.95],
    ];
    const rotorArcs: THREE.Line[] = [];

    boomCoords.forEach(([bx, bz], idx) => {
      // Boom strut
      const strutPts = [
        new THREE.Vector3(bx * 0.45, 0, bz * 0.45),
        new THREE.Vector3(bx, 0.14, bz),
      ];
      const strutGeo = new THREE.BufferGeometry().setFromPoints(strutPts);
      robotGroup.add(new THREE.Line(strutGeo, chassisLineMat));

      // Shroud ring
      const shroudGeo = new THREE.RingGeometry(0.46, 0.48, 32);
      shroudGeo.rotateX(-Math.PI / 2);
      const shroud = new THREE.LineSegments(
        new THREE.EdgesGeometry(shroudGeo),
        chassisLineMat
      );
      shroud.position.set(bx, 0.15, bz);
      robotGroup.add(shroud);

      // Animated cobalt/cyan vector arc
      const arcCurve = new THREE.EllipseCurve(
        0,
        0,
        0.38,
        0.38,
        0,
        Math.PI * 1.15,
        false,
        0
      );
      const arcPts = arcCurve
        .getPoints(28)
        .map((p) => new THREE.Vector3(p.x, 0, p.y));
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
      const arcLine = new THREE.Line(arcGeo, accentMat);
      arcLine.position.set(bx, 0.16, bz);
      arcLine.rotation.y = idx * (Math.PI / 2);
      robotGroup.add(arcLine);
      rotorArcs.push(arcLine);
    });

    // 4. Topographic Contour Rings (fade in during Stage 2 Top-Down HUD)
    const contourGroup = new THREE.Group();
    scene.add(contourGroup);
    [2.2, 3.1, 4.1, 5.2].forEach((radius, idx) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const wobble = 1 + 0.08 * Math.sin(a * 3 + idx) + 0.04 * Math.cos(a * 5);
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * radius * wobble,
            -0.35,
            Math.sin(a) * radius * wobble
          )
        );
      }
      const cGeo = new THREE.BufferGeometry().setFromPoints(pts);
      contourGroup.add(new THREE.Line(cGeo, contourMat));
    });

    // 5. Sensor Cone Sweep Fan (LiDAR / Stereo / Radar)
    const coneGroup = new THREE.Group();
    coneGroup.position.set(0.15, -0.1, 0);
    scene.add(coneGroup);

    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    });
    const coneGeo = new THREE.RingGeometry(0.4, 3.6, 32, 1, -0.42, 0.84);
    coneGeo.rotateX(-Math.PI / 2);
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneGroup.add(coneMesh);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const p = progressRef.current;
      const dark = isDarkRef.current;

      // Smoothly interpolate camera from Isometric (Stage 1) -> Top-Down (Stage 2)
      const stage2Blend = THREE.MathUtils.clamp((p - 0.25) / 0.35, 0, 1);
      const camX = THREE.MathUtils.lerp(4.8, 0.01, stage2Blend);
      const camY = THREE.MathUtils.lerp(3.5, 6.8, stage2Blend);
      const camZ = THREE.MathUtils.lerp(4.8, 0.55, stage2Blend);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0, 0);

      // Update polarity colors
      chassisLineMat.color.setHex(dark ? 0xe2e8f0 : 0x111827);
      chassisLineMat.opacity = dark ? 0.72 : 0.88;
      accentMat.color.setHex(dark ? 0x06b6d4 : 0x2563eb);

      // Fade in topographic contours & sensor cone in Stage 2
      contourMat.opacity = stage2Blend * 0.28;
      coneMat.opacity = stage2Blend * 0.22;

      // Animate robot hover, rotor arcs, and sensor sweep
      robotGroup.position.y = Math.sin(t * 1.4) * 0.05 * (1 - stage2Blend);
      robotGroup.rotation.y =
        THREE.MathUtils.lerp(t * 0.18, 0, stage2Blend) + stage2Blend * 0.2;

      rotorArcs.forEach((arc, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        arc.rotation.y += 0.06 * dir;
      });

      coneGroup.rotation.y = t * 1.1;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Interactive 3D Robotics CAD Viewport"
    />
  );
}
