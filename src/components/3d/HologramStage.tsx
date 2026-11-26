import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { HologramSpreadType } from "./HologramFallback";

export interface HologramStageProps {
  spread: HologramSpreadType;
  projectId?: string;
  isHovered?: boolean;
  onInteractionChange?: (active: boolean) => void;
}

interface StageAnimatedRefs {
  floatingGroup: THREE.Group | null;
  scanRing: THREE.Mesh | null;
  particles: THREE.Points | null;
  isBrinProject: boolean;
  activeSpread: HologramSpreadType;
}

const ACCENT_COLORS: Record<HologramSpreadType, number> = {
  cover: 0x3b82f6,
  projects: 0x10b981,
  experience: 0xea580c,
  credentials: 0xf59e0b,
  skills: 0x14b8a6,
  contact: 0xf43f5e,
};

function disposeObject3D(root: THREE.Object3D): void {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose();
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (mat && !disposedMats.has(mat)) {
          disposedMats.add(mat);
          mat.dispose();
        }
      }
    }
  });
}

function buildPedestal(
  target: THREE.Group,
  opts: {
    baseColor: number;
    domeColor: number;
    rimColor?: number;
    domeY?: number;
    scaleX?: number;
    scaleZ?: number;
  }
): void {
  const sx = opts.scaleX ?? 1.4;
  const sz = opts.scaleZ ?? 1.15;

  const baseGeo = new THREE.CylinderGeometry(1.2, 1.05, 0.28, 48);
  const baseMat = new THREE.MeshStandardMaterial({
    color: opts.baseColor,
    roughness: 0.6,
    metalness: 0.1,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -0.16;
  baseMesh.scale.set(sx, 0.85, sz);
  target.add(baseMesh);

  const domeGeo = new THREE.SphereGeometry(1.2, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const domeMat = new THREE.MeshStandardMaterial({
    color: opts.domeColor,
    roughness: 0.72,
    metalness: 0.04,
  });
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.position.y = opts.domeY ?? -0.16;
  domeMesh.scale.set(sx, 0.44, sz);
  target.add(domeMesh);

  if (opts.rimColor !== undefined) {
    const rimGeo = new THREE.TorusGeometry(1.2, 0.024, 14, 48);
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({
      color: opts.rimColor,
      roughness: 0.25,
      metalness: 0.7,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.position.y = -0.06;
    rimMesh.scale.set(sx, 1.0, sz);
    target.add(rimMesh);
  }
}

function createParticles(count: number, spreadRadius: number, color: number, size: number): THREE.Points {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * spreadRadius;
    positions[i + 1] = (Math.random() - 0.5) * spreadRadius * 0.85;
    positions[i + 2] = (Math.random() - 0.5) * spreadRadius;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.85 });
  return new THREE.Points(geo, mat);
}

function buildSpreadModel(
  spread: HologramSpreadType,
  projectId: string
): { group: THREE.Group; refs: StageAnimatedRefs; accentHex: number } {
  const group = new THREE.Group();
  const isBrin =
    projectId.includes("brin") || projectId.includes("plant") || projectId.includes("cnn");

  let floatingGroup: THREE.Group;
  let scanRing: THREE.Mesh;
  let particles: THREE.Points | null = null;
  let accentHex = ACCENT_COLORS[spread] ?? 0xe06d53;

  if (spread === "projects" && isBrin) {
    accentHex = 0x10b981;
    buildPedestal(group, {
      baseColor: 0xc44f3b,
      domeColor: 0xeb5b42,
      domeY: -0.04,
    });

    // Side switch & power cord detail
    const switchGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.03, 20);
    switchGeo.rotateZ(Math.PI / 2);
    const switchMesh = new THREE.Mesh(
      switchGeo,
      new THREE.MeshStandardMaterial({ color: 0xa83d2a, roughness: 0.5 })
    );
    switchMesh.position.set(1.42, -0.16, 0.35);
    group.add(switchMesh);

    const cordCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(1.48, -0.16, 0),
      new THREE.Vector3(1.9, -0.17, 0.05),
      new THREE.Vector3(2.4, -0.22, -0.05),
      new THREE.Vector3(3.0, -0.28, -0.1)
    );
    const cordMesh = new THREE.Mesh(
      new THREE.TubeGeometry(cordCurve, 28, 0.045, 12, false),
      new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.25, metalness: 0.05 })
    );
    group.add(cordMesh);

    // Optical sensor aperture
    const bezelGeo = new THREE.TorusGeometry(0.36, 0.03, 14, 40);
    bezelGeo.rotateX(Math.PI / 2);
    const bezelMesh = new THREE.Mesh(
      bezelGeo,
      new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.2, metalness: 0.9 })
    );
    bezelMesh.position.set(0, 0.4, 0);
    group.add(bezelMesh);

    const ringGeo = new THREE.RingGeometry(0.16, 0.2, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMesh = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
      })
    );
    ringMesh.position.set(0, 0.41, 0);
    group.add(ringMesh);

    floatingGroup = new THREE.Group();
    floatingGroup.position.set(0, 0.82, 0);
    group.add(floatingGroup);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.42, 0.35, 0.55, 0.95, 0, 1.45);
    leafShape.bezierCurveTo(-0.55, 0.95, -0.42, 0.35, 0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    leafGeo.center();

    const leafMesh = new THREE.Mesh(
      leafGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        roughness: 0.15,
        transmission: 0.72,
        thickness: 0.4,
        transparent: true,
        opacity: 0.85,
        emissive: 0x059669,
        emissiveIntensity: 0.3,
      })
    );
    leafMesh.rotation.set(-0.15, 0, 0);
    floatingGroup.add(leafMesh);

    const leafWireMesh = new THREE.Mesh(
      leafGeo,
      new THREE.MeshBasicMaterial({
        color: 0x6ee7b7,
        wireframe: true,
        transparent: true,
        opacity: 0.8,
      })
    );
    leafWireMesh.rotation.set(-0.15, 0, 0);
    leafWireMesh.scale.set(1.02, 1.02, 1.02);
    floatingGroup.add(leafWireMesh);

    const leaf2 = leafMesh.clone();
    leaf2.scale.set(0.65, 0.65, 0.65);
    leaf2.rotation.set(-0.25, 0.6, -0.35);
    leaf2.position.set(0.45, -0.15, 0.15);
    floatingGroup.add(leaf2);

    const scanGeo = new THREE.TorusGeometry(0.9, 0.015, 12, 40);
    scanGeo.rotateX(Math.PI / 2);
    scanRing = new THREE.Mesh(
      scanGeo,
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 })
    );
    floatingGroup.add(scanRing);

    particles = createParticles(48, 1.8, 0xa7f3d0, 0.05);
    floatingGroup.add(particles);
  } else if (spread === "projects") {
    accentHex = 0x38bdf8;
    const baseMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.1, 0.28, 48),
      new THREE.MeshStandardMaterial({ color: 0x243833, roughness: 0.35, metalness: 0.4 })
    );
    baseMesh.position.y = -0.3;
    baseMesh.scale.set(1.25, 1.0, 1.05);
    group.add(baseMesh);

    const trimGeo = new THREE.TorusGeometry(1.18, 0.025, 12, 48);
    trimGeo.rotateX(Math.PI / 2);
    const trimMesh = new THREE.Mesh(
      trimGeo,
      new THREE.MeshStandardMaterial({ color: 0xe06d53, roughness: 0.3, metalness: 0.6 })
    );
    trimMesh.position.y = -0.16;
    trimMesh.scale.set(1.25, 1.0, 1.05);
    group.add(trimMesh);

    const glassMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.04, 40),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.1,
        transmission: 0.82,
        thickness: 0.3,
        transparent: true,
        opacity: 0.9,
      })
    );
    glassMesh.position.y = -0.14;
    glassMesh.scale.set(1.25, 1.0, 1.05);
    group.add(glassMesh);

    floatingGroup = new THREE.Group();
    floatingGroup.position.set(0, 0.48, 0);
    group.add(floatingGroup);

    const boxGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
    floatingGroup.add(
      new THREE.Mesh(
        boxGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          roughness: 0.1,
          transmission: 0.78,
          transparent: true,
          opacity: 0.55,
        })
      )
    );
    const boxWire = new THREE.Mesh(
      boxGeo,
      new THREE.MeshBasicMaterial({ color: 0x93c5fd, wireframe: true, transparent: true, opacity: 0.85 })
    );
    boxWire.scale.set(1.01, 1.01, 1.01);
    floatingGroup.add(boxWire);

    const bars = [
      { h: 0.3, c: 0xe06d53, x: -0.2, z: -0.2 },
      { h: 0.55, c: 0x34d399, x: 0.2, z: -0.2 },
      { h: 0.72, c: 0x38bdf8, x: 0.2, z: 0.2 },
      { h: 0.45, c: 0xfbbf24, x: -0.2, z: 0.2 },
    ];
    for (const bar of bars) {
      const barMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, bar.h, 0.12),
        new THREE.MeshStandardMaterial({
          color: bar.c,
          roughness: 0.3,
          metalness: 0.2,
          emissive: bar.c,
          emissiveIntensity: 0.25,
        })
      );
      barMesh.position.set(bar.x, -0.42 + bar.h / 2, bar.z);
      floatingGroup.add(barMesh);
    }

    const ringGeo = new THREE.TorusGeometry(0.95, 0.018, 14, 48);
    ringGeo.rotateX(Math.PI / 3);
    scanRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
    );
    floatingGroup.add(scanRing);

    particles = createParticles(42, 2.0, 0xbae6fd, 0.04);
    floatingGroup.add(particles);
  } else if (spread === "experience") {
    buildPedestal(group, { baseColor: 0x2e423b, domeColor: 0x3d594f, rimColor: 0xe07a5f });
    floatingGroup = new THREE.Group();
    floatingGroup.position.set(0, 0.48, 0);
    group.add(floatingGroup);

    const knotGeo = new THREE.TorusKnotGeometry(0.62, 0.17, 64, 14);
    floatingGroup.add(
      new THREE.Mesh(
        knotGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x43766c,
          roughness: 0.2,
          transmission: 0.68,
          transparent: true,
          opacity: 0.8,
          emissive: 0x2a4e47,
          emissiveIntensity: 0.3,
        })
      )
    );
    const knotWire = new THREE.Mesh(
      knotGeo,
      new THREE.MeshBasicMaterial({ color: 0xb19470, wireframe: true, transparent: true, opacity: 0.7 })
    );
    knotWire.scale.set(1.02, 1.02, 1.02);
    floatingGroup.add(knotWire);

    const ringGeo = new THREE.TorusGeometry(1.1, 0.02, 14, 48);
    ringGeo.rotateX(Math.PI / 4);
    scanRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.8 })
    );
    floatingGroup.add(scanRing);
  } else if (spread === "credentials") {
    buildPedestal(group, { baseColor: 0x733f30, domeColor: 0x94503e, rimColor: 0xdfb175 });
    floatingGroup = new THREE.Group();
    floatingGroup.position.set(0, 0.5, 0);
    group.add(floatingGroup);

    const octGeo = new THREE.OctahedronGeometry(0.82, 1);
    floatingGroup.add(
      new THREE.Mesh(
        octGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xb19470,
          roughness: 0.15,
          metalness: 0.45,
          transmission: 0.62,
          transparent: true,
          opacity: 0.85,
          emissive: 0x8c7150,
          emissiveIntensity: 0.25,
        })
      )
    );
    const octWire = new THREE.Mesh(
      octGeo,
      new THREE.MeshBasicMaterial({ color: 0xf8fae5, wireframe: true, transparent: true, opacity: 0.8 })
    );
    octWire.scale.set(1.02, 1.02, 1.02);
    floatingGroup.add(octWire);

    const ringGeo = new THREE.TorusGeometry(1.15, 0.02, 14, 48);
    ringGeo.rotateX(Math.PI / 3);
    scanRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xe06d53, transparent: true, opacity: 0.85 })
    );
    floatingGroup.add(scanRing);
  } else if (spread === "skills") {
    buildPedestal(group, { baseColor: 0x243545, domeColor: 0x31465b, rimColor: 0x38bdf8 });
    floatingGroup = new THREE.Group();
    floatingGroup.position.set(0, 0.5, 0);
    group.add(floatingGroup);

    const cubeGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
    floatingGroup.add(
      new THREE.Mesh(
        cubeGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x3b82f6,
          roughness: 0.1,
          transmission: 0.78,
          transparent: true,
          opacity: 0.65,
        })
      )
    );
    const cubeWire = new THREE.Mesh(
      cubeGeo,
      new THREE.MeshBasicMaterial({ color: 0x93c5fd, wireframe: true, transparent: true, opacity: 0.9 })
    );
    cubeWire.scale.set(1.02, 1.02, 1.02);
    floatingGroup.add(cubeWire);

    floatingGroup.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.4, 0),
        new THREE.MeshStandardMaterial({ color: 0xe06d53, emissive: 0xe06d53, emissiveIntensity: 0.4 })
      )
    );

    const ringGeo = new THREE.TorusGeometry(1.15, 0.02, 14, 48);
    ringGeo.rotateX(Math.PI / 2.5);
    scanRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
    );
    floatingGroup.add(scanRing);
  } else if (spread === "contact") {
    buildPedestal(group, { baseColor: 0x993d2b, domeColor: 0xb84b36, rimColor: 0xf59e0b });
    floatingGroup = new THREE.Group();
    floatingGroup.position.set(0, 0.48, 0);
    group.add(floatingGroup);

    const coneGeo = new THREE.ConeGeometry(0.72, 1.2, 24, 4, true);
    floatingGroup.add(
      new THREE.Mesh(
        coneGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xe06d53,
          roughness: 0.2,
          transmission: 0.68,
          transparent: true,
          opacity: 0.75,
          side: THREE.DoubleSide,
        })
      )
    );
    const coneWire = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({ color: 0xffa08c, wireframe: true, transparent: true, opacity: 0.85 })
    );
    coneWire.scale.set(1.02, 1.02, 1.02);
    floatingGroup.add(coneWire);

    const ringGeo = new THREE.TorusGeometry(1.15, 0.02, 14, 48);
    ringGeo.rotateX(Math.PI / 2);
    scanRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 })
    );
    floatingGroup.add(scanRing);
  } else {
    // Cover spread
    buildPedestal(group, { baseColor: 0x344640, domeColor: 0x435c55, rimColor: 0xd4a373 });
    floatingGroup = new THREE.Group();
    floatingGroup.position.set(0, 0.48, 0);
    group.add(floatingGroup);

    const sphereGeo = new THREE.SphereGeometry(0.82, 28, 28);
    floatingGroup.add(
      new THREE.Mesh(
        sphereGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x43766c,
          roughness: 0.15,
          transmission: 0.72,
          thickness: 0.4,
          transparent: true,
          opacity: 0.85,
        })
      )
    );
    const sphereWire = new THREE.Mesh(
      sphereGeo,
      new THREE.MeshBasicMaterial({ color: 0xb19470, wireframe: true, transparent: true, opacity: 0.75 })
    );
    sphereWire.scale.set(1.01, 1.01, 1.01);
    floatingGroup.add(sphereWire);

    const ringGeo = new THREE.TorusGeometry(1.15, 0.02, 14, 48);
    ringGeo.rotateX(Math.PI / 3);
    scanRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xe06d53, transparent: true, opacity: 0.85 })
    );
    floatingGroup.add(scanRing);

    particles = createParticles(40, 2.4, 0xf8fae5, 0.045);
    floatingGroup.add(particles);
  }

  return {
    group,
    accentHex,
    refs: {
      floatingGroup,
      scanRing,
      particles,
      isBrinProject: isBrin,
      activeSpread: spread,
    },
  };
}

export const HologramStage: React.FC<HologramStageProps> = ({
  spread,
  projectId = "brin-plant-health-cnn",
  isHovered = false,
  onInteractionChange,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isGrabbed, setIsGrabbed] = useState(false);

  // Refs prevent WebGL teardown on hover or spread change
  const isHoveredRef = useRef(isHovered);
  const isDraggingRef = useRef(false);
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const mouseOffsetRef = useRef({ x: 0, y: 0 });
  const manualOffsetRef = useRef({ x: 0, y: 0 });
  const onInteractionRef = useRef(onInteractionChange);

  const stageRefs = useRef<{
    productGroup: THREE.Group;
    coreLight: THREE.PointLight;
    animRefs: StageAnimatedRefs;
    enterProgress: number;
  } | null>(null);

  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    onInteractionRef.current = onInteractionChange;
  }, [onInteractionChange]);

  // Persistent WebGL context mounted once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || 460;
    const height = mount.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.08, 5.4);
    camera.lookAt(0, 0.02, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    mount.appendChild(renderer.domElement);

    // Studio lighting rig
    scene.add(new THREE.AmbientLight(0xfff8f2, 1.5));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(4, 5, 3.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffdec7, 1.2);
    fillLight.position.set(-3, -1, 2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xff8c73, 2.2);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0xe06d53, 2.8, 5);
    coreLight.position.set(0, 0.6, 0.4);
    scene.add(coreLight);

    // Contact shadow floor
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext("2d");
    if (shadowCtx) {
      const grad = shadowCtx.createRadialGradient(128, 64, 6, 128, 64, 98);
      grad.addColorStop(0, "rgba(25, 15, 12, 0.6)");
      grad.addColorStop(0.4, "rgba(55, 32, 25, 0.26)");
      grad.addColorStop(0.75, "rgba(75, 45, 35, 0.08)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      shadowCtx.fillStyle = grad;
      shadowCtx.beginPath();
      shadowCtx.ellipse(128, 64, 102, 46, 0, 0, Math.PI * 2);
      shadowCtx.fill();
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(2.8, 1.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0.05, -0.22, 0.12);
    scene.add(shadowMesh);

    const productGroup = new THREE.Group();
    productGroup.scale.set(0.44, 0.44, 0.44);
    productGroup.rotation.set(0.04, -0.22, 0.02);
    scene.add(productGroup);

    const initial = buildSpreadModel(spread, projectId);
    productGroup.add(initial.group);
    coreLight.color.setHex(initial.accentHex);

    stageRefs.current = {
      productGroup,
      coreLight,
      animRefs: initial.refs,
      enterProgress: 1,
    };

    // Pointer interaction handlers
    const startDrag = (clientX: number, clientY: number) => {
      isDraggingRef.current = true;
      setIsGrabbed(true);
      onInteractionRef.current?.(true);
      prevPointerRef.current = { x: clientX, y: clientY };
    };

    const endDrag = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsGrabbed(false);
      onInteractionRef.current?.(false);
    };

    const onMouseDown = (e: MouseEvent) => startDrag(e.clientX, e.clientY);
    const onDoubleClick = () => {
      manualOffsetRef.current = { x: 0, y: 0 };
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = mount.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        mouseOffsetRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        mouseOffsetRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }
      if (!isDraggingRef.current) return;
      const dx = e.clientX - prevPointerRef.current.x;
      const dy = e.clientY - prevPointerRef.current.y;
      manualOffsetRef.current.y += dx * 0.008;
      manualOffsetRef.current.x = Math.max(
        -0.55,
        Math.min(0.65, manualOffsetRef.current.x + dy * 0.008)
      );
      prevPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) startDrag(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - prevPointerRef.current.x;
      const dy = e.touches[0].clientY - prevPointerRef.current.y;
      manualOffsetRef.current.y += dx * 0.008;
      manualOffsetRef.current.x = Math.max(
        -0.55,
        Math.min(0.65, manualOffsetRef.current.x + dy * 0.008)
      );
      prevPointerRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    mount.addEventListener("mousedown", onMouseDown);
    mount.addEventListener("dblclick", onDoubleClick);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseup", endDrag);
    mount.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", endDrag);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mount);

    // Pause animation loop when tab hidden or canvas offscreen
    let isVisible = !document.hidden;
    let isInViewport = true;
    let animId = 0;
    const clock = new THREE.Clock();
    const targetScaleVec = new THREE.Vector3();

    const animate = () => {
      if (!isVisible || !isInViewport) {
        animId = 0;
        return;
      }
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      const refs = stageRefs.current;
      if (!refs) return;

      refs.enterProgress = Math.min(1, refs.enterProgress + 0.08);
      const hoverBob = Math.sin(elapsedTime * 1.8) * 0.03;
      productGroup.position.y = hoverBob;

      const baseScale = 0.44 * (0.9 + 0.1 * refs.enterProgress);
      const targetScale = isHoveredRef.current ? baseScale * 1.06 : baseScale;
      targetScaleVec.set(targetScale, targetScale, targetScale);
      productGroup.scale.lerp(targetScaleVec, 0.1);

      shadowMesh.scale.set(0.44 - hoverBob * 0.3, 0.44 - hoverBob * 0.3, 1);
      shadowMat.opacity = 0.82 - hoverBob * 0.5;

      const targetRotY = -0.22 + mouseOffsetRef.current.x * 0.16 + manualOffsetRef.current.y;
      const targetRotX = 0.04 - mouseOffsetRef.current.y * 0.1 + manualOffsetRef.current.x;
      productGroup.rotation.y += (targetRotY - productGroup.rotation.y) * 0.08;
      productGroup.rotation.x += (targetRotX - productGroup.rotation.x) * 0.08;

      const { floatingGroup, scanRing, particles, isBrinProject, activeSpread } = refs.animRefs;
      if (floatingGroup) {
        floatingGroup.rotation.y = elapsedTime * 0.35;
        floatingGroup.position.y =
          (activeSpread === "projects" && isBrinProject ? 0.82 : 0.48) +
          Math.sin(elapsedTime * 2.5) * 0.04;
      }
      if (scanRing) {
        if (activeSpread === "projects" && isBrinProject) {
          scanRing.position.y = Math.sin(elapsedTime * 3.0) * 0.42;
          scanRing.rotation.z = elapsedTime * 0.5;
        } else {
          scanRing.rotation.z = elapsedTime * 0.4;
          scanRing.rotation.y = Math.sin(elapsedTime * 0.8) * 0.25;
        }
      }
      if (particles) {
        particles.rotation.y = -elapsedTime * 0.18;
      }

      renderer.render(scene, camera);
    };

    const syncLoop = () => {
      if (isVisible && isInViewport && animId === 0) {
        clock.getDelta();
        animate();
      }
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      syncLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(mount);
    document.addEventListener("visibilitychange", onVisibilityChange);

    animate();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      mount.removeEventListener("mousedown", onMouseDown);
      mount.removeEventListener("dblclick", onDoubleClick);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", endDrag);
      mount.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", endDrag);

      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      disposeObject3D(productGroup);
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTexture.dispose();
      renderer.dispose();
      stageRefs.current = null;
    };
    // Intentionally mounted once for persistent WebGL context
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap only the active spread sculpture when spread or projectId changes
  useEffect(() => {
    const refs = stageRefs.current;
    if (!refs) return;

    while (refs.productGroup.children.length > 0) {
      const child = refs.productGroup.children[0];
      refs.productGroup.remove(child);
      disposeObject3D(child);
    }

    const next = buildSpreadModel(spread, projectId);
    refs.productGroup.add(next.group);
    refs.coreLight.color.setHex(next.accentHex);
    refs.animRefs = next.refs;
    refs.enterProgress = 0;
    manualOffsetRef.current = { x: 0, y: 0 };
  }, [spread, projectId]);

  return (
    <div
      ref={mountRef}
      className={`w-full h-[320px] sm:h-[380px] lg:h-[440px] flex items-center justify-center select-none relative group ${
        isGrabbed ? "cursor-grabbing" : "cursor-grab"
      }`}
      aria-label="Interactive 3D showcase. Drag to orbit, double-click to reset."
    >
      <span
        className={`pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full text-[10px] font-mono bg-black/55 text-paper/85 backdrop-blur-sm border border-paper/15 transition-opacity duration-200 whitespace-nowrap ${
          isGrabbed ? "opacity-90" : "opacity-0 group-hover:opacity-90"
        }`}
      >
        {isGrabbed ? "Orbiting 3D model..." : "Drag to inspect · Double-click to reset"}
      </span>
    </div>
  );
};
