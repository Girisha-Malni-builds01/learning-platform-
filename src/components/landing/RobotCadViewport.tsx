"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface RobotCadViewportProps {
  /** Normalized scroll progress across the hero [0..1] */
  progress: number;
}

export function RobotCadViewport({ progress }: RobotCadViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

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

    const chassisLineMat = new THREE.LineBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.9,
    });
    const cobaltMat = new THREE.LineBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.95,
    });
    const contourMat = new THREE.LineBasicMaterial({
      color: 0x5b21b6,
      transparent: true,
      opacity: 0.0,
    });

    // Central Chassis
    const bodyGeo = new THREE.BoxGeometry(1.7, 0.42, 1.3);
    robotGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo), chassisLineMat));

    // Inner Avionics Bay
    const bayGeo = new THREE.BoxGeometry(1.1, 0.28, 0.8);
    robotGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(bayGeo), cobaltMat));

    // Top LiDAR Turret + Stereo Camera Bar
    const lidarGeo = new THREE.CylinderGeometry(0.28, 0.3, 0.22, 16);
    const lidarWire = new THREE.LineSegments(new THREE.EdgesGeometry(lidarGeo), cobaltMat);
    lidarWire.position.set(0.15, 0.32, 0);
    robotGroup.add(lidarWire);

    const stereoGeo = new THREE.BoxGeometry(0.16, 0.14, 0.72);
    const stereoWire = new THREE.LineSegments(new THREE.EdgesGeometry(stereoGeo), chassisLineMat);
    stereoWire.position.set(0.86, 0.08, 0);
    robotGroup.add(stereoWire);

    // Four Diagonal Booms + Animated Cobalt Vector Arcs
    const boomCoords: [number, number][] = [
      [1.15, 0.95],
      [1.15, -0.95],
      [-1.15, 0.95],
      [-1.15, -0.95],
    ];
    const rotorArcs: THREE.Line[] = [];

    boomCoords.forEach(([bx, bz], idx) => {
      const strutPts = [
        new THREE.Vector3(bx * 0.45, 0, bz * 0.45),
        new THREE.Vector3(bx, 0.14, bz),
      ];
      robotGroup.add(
        new THREE.Line(new THREE.BufferGeometry().setFromPoints(strutPts), chassisLineMat)
      );

      const shroudGeo = new THREE.RingGeometry(0.46, 0.48, 32);
      shroudGeo.rotateX(-Math.PI / 2);
      const shroud = new THREE.LineSegments(new THREE.EdgesGeometry(shroudGeo), chassisLineMat);
      shroud.position.set(bx, 0.15, bz);
      robotGroup.add(shroud);

      const arcCurve = new THREE.EllipseCurve(0, 0, 0.38, 0.38, 0, Math.PI * 1.15, false, 0);
      const arcPts = arcCurve.getPoints(28).map((p) => new THREE.Vector3(p.x, 0, p.y));
      const arcLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), cobaltMat);
      arcLine.position.set(bx, 0.16, bz);
      arcLine.rotation.y = idx * (Math.PI / 2);
      robotGroup.add(arcLine);
      rotorArcs.push(arcLine);
    });

    // Topographic Contour Rings
    const contourGroup = new THREE.Group();
    scene.add(contourGroup);
    [2.2, 3.1, 4.1, 5.2].forEach((radius, idx) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const wobble = 1 + 0.08 * Math.sin(a * 3 + idx) + 0.04 * Math.cos(a * 5);
        pts.push(
          new THREE.Vector3(Math.cos(a) * radius * wobble, -0.35, Math.sin(a) * radius * wobble)
        );
      }
      contourGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), contourMat));
    });

    // Sensor Cone Sweep Fan
    const coneGroup = new THREE.Group();
    coneGroup.position.set(0.15, -0.1, 0);
    scene.add(coneGroup);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    });
    const coneGeo = new THREE.RingGeometry(0.4, 3.6, 32, 1, -0.42, 0.84);
    coneGeo.rotateX(-Math.PI / 2);
    coneGroup.add(new THREE.Mesh(coneGeo, coneMat));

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
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const t = (now - startTime) / 1000;
      const p = progressRef.current;

      const stage2Blend = THREE.MathUtils.clamp((p - 0.25) / 0.45, 0, 1);
      const camX = THREE.MathUtils.lerp(4.8, 0.01, stage2Blend);
      const camY = THREE.MathUtils.lerp(3.5, 6.8, stage2Blend);
      const camZ = THREE.MathUtils.lerp(4.8, 0.55, stage2Blend);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0, 0);

      contourMat.opacity = stage2Blend * 0.25;
      coneMat.opacity = stage2Blend * 0.14;

      robotGroup.position.y = Math.sin(t * 1.4) * 0.05 * (1 - stage2Blend);
      robotGroup.rotation.y =
        THREE.MathUtils.lerp(t * 0.2, 0, stage2Blend) + stage2Blend * 0.25;

      rotorArcs.forEach((arc, idx) => {
        arc.rotation.y += 0.06 * (idx % 2 === 0 ? 1 : -1);
      });

      coneGroup.rotation.y = t * 1.1;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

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
