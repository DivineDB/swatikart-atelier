"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import {
  BotanicalBranch,
  HandDrawnWiggle,
  HandDrawnCorner,
  HandDrawnAsterisk,
} from "./HandDrawnElements";

export interface ArtworkItem {
  title: string;
  artist: string;
  year: string;
  image: string;
}

export const CURATED_ARTWORKS: ArtworkItem[] = [
  {
    title: "Nocturne at the Jazz Lounge",
    artist: "Swati Kalani · SWATIKART",
    year: "Plate I",
    image: "/swati-jazz-lounge.jpg",
  },
  {
    title: "Vase of Flowers in a Niche",
    artist: "After Jan Davidsz. de Heem",
    year: "Plate II",
    image:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=1800&auto=format&fit=crop",
  },
  {
    title: "Arcadian Dusk in Umber",
    artist: "Atelier 88 Archive",
    year: "Plate III",
    image:
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?q=80&w=1800&auto=format&fit=crop",
  },
  {
    title: "Chromatic Impasto Study IV",
    artist: "Elena Vance",
    year: "Plate IV",
    image:
      "https://images.unsplash.com/photo-1541961017774-22349e4a1262?q=80&w=1800&auto=format&fit=crop",
  },
  {
    title: "Tempest Off the Scheldt",
    artist: "Northern Maritime Collection",
    year: "Plate V",
    image:
      "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?q=80&w=1800&auto=format&fit=crop",
  },
];

export interface VenetianBlindsHeroProps {
  artworks?: ArtworkItem[];
  slatCount?: number;
  isOpenDefault?: boolean;
  autoCycleMs?: number;
}

// When open, slats rotate to 89° (flat horizontal)
const MAX_TILT_RAD = THREE.MathUtils.degToRad(89);

/**
 * Creates a 3D Venetian slat geometry with a rich physical curved crown profile
 * so overhead gallery light casts realistic cylindrical sheen and shadow gradients.
 */
function createSlatGeometry(
  width: number,
  height: number,
  thickness: number,
  slatIndex: number,
  totalSlats: number
): THREE.BufferGeometry {
  const segX = 28;
  const segY = 6;
  const geo = new THREE.BoxGeometry(
    width,
    height,
    thickness,
    segX,
    segY,
    1
  );

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const halfH = height / 2;

  const vMax = 1 - slatIndex / totalSlats;
  const vMin = 1 - (slatIndex + 1) / totalSlats;

  // Rich curved crown arch for realistic cylindrical specular lighting
  const crownDepth = height * 0.088;

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const normY = THREE.MathUtils.clamp(y / halfH, -1, 1);
    const archOffset = (1 - normY * normY) * crownDepth;
    pos.setZ(i, z + archOffset);

    const uOrig = uv.getX(i);
    const localV = (normY + 1) * 0.5;
    const mappedV = THREE.MathUtils.lerp(vMin, vMax, localV);
    uv.setXY(i, uOrig, mappedV);
  }

  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export default function VenetianBlindsHero({
  artworks = CURATED_ARTWORKS,
  slatCount = 24,
  isOpenDefault = false,
}: VenetianBlindsHeroProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const revealWallRef = useRef<HTMLDivElement | null>(null);

  const [, setActiveArtIndex] = useState<number>(0);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  const simRef = useRef<{
    targetAngle: number;
    angles: Float32Array;
    velocities: Float32Array;
    waveDelays: Float32Array;
    waveTimer: number;
    prevTargetAngle: number;
    isDragging: boolean;
    dragStartY: number;
    dragStartAngle: number;
    pointerX: number;
    pointerY: number;
    lastPointerY: number;
    pointerMoved: boolean;
    wasOpenedInCycle: boolean;
    artIndex: number;
    slatArtIndices: Int32Array;
    textures: THREE.Texture[];
    slatMaterials: THREE.MeshStandardMaterial[];
  }>({
    targetAngle: isOpenDefault ? MAX_TILT_RAD : 0,
    angles: new Float32Array(slatCount),
    velocities: new Float32Array(slatCount),
    waveDelays: new Float32Array(slatCount),
    waveTimer: 10,
    prevTargetAngle: isOpenDefault ? MAX_TILT_RAD : 0,
    isDragging: false,
    dragStartY: 0,
    dragStartAngle: 0,
    pointerX: 0,
    pointerY: 0,
    lastPointerY: 0,
    pointerMoved: false,
    wasOpenedInCycle: isOpenDefault,
    artIndex: 0,
    slatArtIndices: new Int32Array(slatCount),
    textures: [],
    slatMaterials: [],
  });

  const advanceArtwork = useCallback(() => {
    const sim = simRef.current;
    if (artworks.length <= 1) return;
    const nextIdx = (sim.artIndex + 1) % artworks.length;
    sim.artIndex = nextIdx;
    setActiveArtIndex(nextIdx);
  }, [artworks.length]);

  const setMechanicalTarget = useCallback(
    (newTargetRad: number, immediate = false) => {
      const sim = simRef.current;
      const clamped = THREE.MathUtils.clamp(
        newTargetRad,
        -THREE.MathUtils.degToRad(12),
        MAX_TILT_RAD
      );

      const nowOpen = clamped > MAX_TILT_RAD * 0.45;

      if (nowOpen) {
        sim.wasOpenedInCycle = true;
      } else if (sim.wasOpenedInCycle && clamped < MAX_TILT_RAD * 0.3) {
        sim.wasOpenedInCycle = false;
        advanceArtwork();
      }

      sim.prevTargetAngle = sim.angles[0] ?? sim.targetAngle;
      sim.targetAngle = clamped;
      sim.waveTimer = immediate ? 10 : 0;

      for (let i = 0; i < slatCount; i++) {
        sim.waveDelays[i] = immediate ? 0 : i * 0.014;
      }
    },
    [slatCount, advanceArtwork]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const sim = simRef.current;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetInitialRad = isOpenDefault ? MAX_TILT_RAD : 0;
    const shouldPlayIntro = !isOpenDefault && !prefersReducedMotion;
    const introOpenRad = THREE.MathUtils.degToRad(84);

    // Beat 1: Start closed (0°) while canvas & gallery light fade in
    sim.targetAngle = targetInitialRad;
    sim.prevTargetAngle = targetInitialRad;
    sim.waveTimer = 10;

    for (let i = 0; i < slatCount; i++) {
      sim.angles[i] = targetInitialRad;
      sim.velocities[i] = 0;
      sim.waveDelays[i] = 0;
      sim.slatArtIndices[i] = sim.artIndex;
    }

    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || (window.innerHeight - 48);
    const initialAspect = width / height;

    // 22° gallery lens gives natural 3D depth without excessive top/bottom slat flaring
    const camera = new THREE.PerspectiveCamera(22, initialAspect, 0.1, 150);
    const frustumHeight = 10;
    const frustumWidth = frustumHeight * initialAspect;
    const camZ =
      frustumHeight / 2 / Math.tan(THREE.MathUtils.degToRad(22 / 2));
    camera.position.set(0, 0, camZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    let needsRenderFrame = true;
    let isHeroInViewport = true;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Sculptural pure-white gallery lighting (centered overhead so reflection isn't biased to top-right)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x141318, 0.45);
    scene.add(hemiLight);

    const targetKeyIntensity = 1.85;
    const keyLight = new THREE.DirectionalLight(
      0xffffff,
      prefersReducedMotion ? targetKeyIntensity : 0.55
    );
    keyLight.position.set(0, 8.5, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 32;
    const shadowHalfW = frustumWidth * 0.65;
    const shadowHalfH = frustumHeight * 0.65;
    keyLight.shadow.camera.left = -shadowHalfW;
    keyLight.shadow.camera.right = shadowHalfW;
    keyLight.shadow.camera.top = shadowHalfH;
    keyLight.shadow.camera.bottom = -shadowHalfH;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.014;
    scene.add(keyLight);

    const imageAspects = new Float32Array(artworks.length).fill(1.5);
    const applyCoverUVs = (
      tex: THREE.Texture,
      imgAspect: number,
      frameAspect: number
    ) => {
      if (frameAspect > imgAspect) {
        const scaleY = imgAspect / frameAspect;
        tex.repeat.set(1, scaleY);
        tex.offset.set(0, (1 - scaleY) / 2);
      } else {
        const scaleX = frameAspect / imgAspect;
        tex.repeat.set(scaleX, 1);
        tex.offset.set((1 - scaleX) / 2, 0);
      }
    };

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin("anonymous");
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const loadArtworkTexture = (idx: number, targetTex: THREE.Texture) => {
      const item = artworks[idx];
      if (!item) return;
      textureLoader.load(item.image, (loaded) => {
        targetTex.image = loaded.image;
        targetTex.colorSpace = THREE.SRGBColorSpace;
        targetTex.anisotropy = maxAniso;
        if (loaded.image && loaded.image.width && loaded.image.height) {
          imageAspects[idx] = loaded.image.width / loaded.image.height;
          const currW = container.clientWidth || window.innerWidth;
          const currH = container.clientHeight || (window.innerHeight - 48);
          applyCoverUVs(targetTex, imageAspects[idx], currW / currH);
        }
        targetTex.needsUpdate = true;
        needsRenderFrame = true;
      });
    };

    // Prioritize Plate I (LCP) immediately; defer Plates II-IV so they don't compete for initial bandwidth
    const loadedTextures = artworks.map(() => {
      const tex = new THREE.Texture();
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return tex;
    });
    sim.textures = loadedTextures;

    let deferredTexTimer = 0;
    let introOpenTimer = 0;
    let introCloseTimer = 0;
    let introCancelled = !shouldPlayIntro;
    let introClosed = !shouldPlayIntro;

    const triggerIntroClose = () => {
      if (introCancelled || introClosed) return;
      introClosed = true;
      window.clearTimeout(introCloseTimer);
      sim.prevTargetAngle = sim.angles[0] ?? introOpenRad;
      sim.targetAngle = 0;
      sim.waveTimer = 0;
      for (let i = 0; i < slatCount; i++) {
        sim.waveDelays[i] = i * 0.024;
      }
      needsRenderFrame = true;
    };

    const triggerIntroOpen = () => {
      if (introCancelled || introClosed) return;
      // Beat 2: Gently part louvers (0° → 84°) to reveal the manifesto & corner flourishes
      sim.prevTargetAngle = sim.angles[0] ?? 0;
      sim.targetAngle = introOpenRad;
      sim.waveTimer = 0;
      for (let i = 0; i < slatCount; i++) {
        sim.waveDelays[i] = i * 0.022;
      }
      needsRenderFrame = true;
      // Beat 3 fallback if texture takes longer than expected
      introCloseTimer = window.setTimeout(triggerIntroClose, 1800);
    };

    if (shouldPlayIntro) {
      introOpenTimer = window.setTimeout(triggerIntroOpen, 260);
    }

    if (artworks.length > 0) {
      textureLoader.load(artworks[0].image, (loaded) => {
        const firstTex = loadedTextures[0];
        firstTex.image = loaded.image;
        if (loaded.image && loaded.image.width && loaded.image.height) {
          imageAspects[0] = loaded.image.width / loaded.image.height;
          const currW = container.clientWidth || window.innerWidth;
          const currH = container.clientHeight || (window.innerHeight - 48);
          applyCoverUVs(firstTex, imageAspects[0], currW / currH);
        }
        firstTex.needsUpdate = true;
        needsRenderFrame = true;

        if (shouldPlayIntro && !introCancelled && !introClosed) {
          window.clearTimeout(introCloseTimer);
          introCloseTimer = window.setTimeout(triggerIntroClose, 1450);
        }

        deferredTexTimer = window.setTimeout(() => {
          for (let i = 1; i < artworks.length; i++) {
            loadArtworkTexture(i, loadedTextures[i]);
          }
        }, 180);
      });
    }

    const edgeMaterial = new THREE.MeshStandardMaterial({
      color: 0xcdc6ba,
      roughness: 0.35,
      metalness: 0.65,
    });

    const blindGroup = new THREE.Group();
    scene.add(blindGroup);

    const headrailHeight = 0.16;
    const bottomRailHeight = 0.14;
    const usableHeight = frustumHeight - headrailHeight - bottomRailHeight;
    const slatStep = usableHeight / slatCount;
    const slatHeight = slatStep * 1.038;
    // Sculptural aluminum thickness for realistic 3D edge highlights
    const slatThickness = 0.024;

    const slatMeshes: THREE.Mesh[] = [];
    const slatGeometries: THREE.BufferGeometry[] = [];
    const slatPaintedMaterials: THREE.MeshPhysicalMaterial[] = [];

    const topStartY = frustumHeight / 2 - headrailHeight - slatStep / 2;

    for (let i = 0; i < slatCount; i++) {
      const geo = createSlatGeometry(
        frustumWidth * 1.04,
        slatHeight,
        slatThickness,
        i,
        slatCount
      );
      slatGeometries.push(geo);

      const slatMat = new THREE.MeshPhysicalMaterial({
        map: loadedTextures[sim.artIndex],
        roughness: 0.48,
        metalness: 0.05,
        clearcoat: 0.18,
        clearcoatRoughness: 0.38,
        reflectivity: 0.45,
      });
      slatPaintedMaterials.push(slatMat);

      const materials = [
        edgeMaterial,
        edgeMaterial,
        edgeMaterial,
        edgeMaterial,
        slatMat,
        slatMat,
      ];

      const mesh = new THREE.Mesh(geo, materials);
      const baseY = topStartY - i * slatStep;
      mesh.position.set(0, baseY, 0);
      mesh.rotation.x = targetInitialRad;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { slatIndex: i, baseY };
      blindGroup.add(mesh);
      slatMeshes.push(mesh);
    }
    sim.slatMaterials = slatPaintedMaterials;

    const metalRailMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a191d,
      roughness: 0.4,
      metalness: 0.8,
    });

    const headrailGeo = new THREE.BoxGeometry(
      frustumWidth * 1.05,
      headrailHeight,
      0.3
    );
    const headrailMesh = new THREE.Mesh(headrailGeo, metalRailMaterial);
    headrailMesh.position.set(
      0,
      frustumHeight / 2 - headrailHeight / 2,
      0.1
    );
    headrailMesh.castShadow = true;
    blindGroup.add(headrailMesh);

    const bottomRailGeo = new THREE.BoxGeometry(
      frustumWidth * 1.05,
      bottomRailHeight,
      0.2
    );
    const bottomRailMesh = new THREE.Mesh(bottomRailGeo, metalRailMaterial);
    const baseBottomRailY = -frustumHeight / 2 + bottomRailHeight / 2;
    bottomRailMesh.position.set(0, baseBottomRailY, 0.04);
    blindGroup.add(bottomRailMesh);

    const cordMaterial = new THREE.MeshStandardMaterial({
      color: 0xdfd8cb,
      roughness: 0.7,
      metalness: 0.05,
    });
    const cordOffsetX = frustumWidth * (initialAspect < 0.85 ? 0.39 : 0.28);
    const cordGeo = new THREE.CylinderGeometry(
      0.012,
      0.012,
      frustumHeight,
      8
    );

    const frontCordLeft = new THREE.Mesh(cordGeo, cordMaterial);
    frontCordLeft.position.set(-cordOffsetX, 0, slatHeight * 0.42);
    blindGroup.add(frontCordLeft);

    const frontCordRight = new THREE.Mesh(cordGeo, cordMaterial);
    frontCordRight.position.set(cordOffsetX, 0, slatHeight * 0.42);
    blindGroup.add(frontCordRight);

    const backCordLeft = new THREE.Mesh(cordGeo, cordMaterial);
    backCordLeft.position.set(-cordOffsetX, 0, -slatHeight * 0.42);
    blindGroup.add(backCordLeft);

    const backCordRight = new THREE.Mesh(cordGeo, cordMaterial);
    backCordRight.position.set(cordOffsetX, 0, -slatHeight * 0.42);
    blindGroup.add(backCordRight);

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    let animationFrameId = 0;
    let lastTime = performance.now();
    let lastOpacityStr = "";
    let pendingHoverDy = 0;

    // Pause WebGL rendering when user scrolls past the hero viewport
    const heroObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isHeroInViewport = entry.isIntersecting;
          if (isHeroInViewport) {
            lastTime = performance.now();
            needsRenderFrame = true;
          }
        }
      },
      { threshold: 0.01 }
    );
    heroObserver.observe(container);

    const animate = (now: number) => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isHeroInViewport) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      // Process at most 1 raycast per animation frame instead of on every raw pointermove event
      if (
        Math.abs(pendingHoverDy) > 0.5 &&
        !sim.isDragging &&
        sim.targetAngle < MAX_TILT_RAD * 0.5
      ) {
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(slatMeshes, false);
        if (hits.length > 0) {
          const hitIndex = hits[0].object.userData.slatIndex;
          if (typeof hitIndex === "number") {
            const impulse = THREE.MathUtils.clamp(pendingHoverDy * 0.22, -6, 6);
            sim.velocities[hitIndex] += impulse;
            if (hitIndex > 0) sim.velocities[hitIndex - 1] += impulse * 0.45;
            if (hitIndex < slatCount - 1)
              sim.velocities[hitIndex + 1] += impulse * 0.45;
          }
        }
      }
      pendingHoverDy = 0;

      const subSteps = 4;
      const subDt = dt / subSteps;

      const kTarget = sim.isDragging ? 200 : 115;
      const kCouple = 135;
      const damping = sim.isDragging ? 14 : 7.8;

      sim.waveTimer += dt;

      let maxMotionDelta = 0;

      for (let step = 0; step < subSteps; step++) {
        for (let i = 0; i < slatCount; i++) {
          const waveReached = sim.waveTimer >= sim.waveDelays[i];
          const activeTarget = waveReached
            ? sim.targetAngle
            : sim.prevTargetAngle;

          if (waveReached && sim.slatArtIndices[i] !== sim.artIndex) {
            sim.slatArtIndices[i] = sim.artIndex;
            const nextTex = sim.textures[sim.artIndex];
            if (nextTex && sim.slatMaterials[i]) {
              sim.slatMaterials[i].map = nextTex;
              needsRenderFrame = true;
            }
          }

          const angle = sim.angles[i];
          const vel = sim.velocities[i];

          let accel = (activeTarget - angle) * kTarget;

          if (i > 0) {
            accel += (sim.angles[i - 1] - angle) * kCouple;
          }
          if (i < slatCount - 1) {
            accel += (sim.angles[i + 1] - angle) * kCouple;
          }

          accel -= vel * damping;

          let nextVel = vel + accel * subDt;
          let nextAngle = angle + nextVel * subDt;

          const minStop = -THREE.MathUtils.degToRad(14);
          const maxStop = THREE.MathUtils.degToRad(90.5);
          if (nextAngle < minStop) {
            nextAngle = minStop;
            nextVel = -nextVel * 0.3;
          } else if (nextAngle > maxStop) {
            nextAngle = maxStop;
            nextVel = -nextVel * 0.3;
          }

          const dAngle = Math.abs(nextAngle - angle) + Math.abs(nextVel) * 0.01;
          if (dAngle > maxMotionDelta) maxMotionDelta = dAngle;

          sim.velocities[i] = nextVel;
          sim.angles[i] = nextAngle;
        }
      }

      let avgAngle = 0;
      for (let i = 0; i < slatCount; i++) {
        const a = sim.angles[i];
        const openRatioSlat = THREE.MathUtils.clamp(
          Math.abs(a) / MAX_TILT_RAD,
          0,
          1
        );
        // Perspective pitch compensation so top and bottom slats align edge-on to camera when open, with zero idle sway
        const slatBaseY =
          typeof slatMeshes[i].userData.baseY === "number"
            ? slatMeshes[i].userData.baseY
            : slatMeshes[i].position.y;
        const viewPitch = Math.atan2(slatBaseY - camera.position.y, camZ);
        const finalAngle = a + viewPitch * openRatioSlat;

        avgAngle += a;
        slatMeshes[i].rotation.x = finalAngle;
        // Ladder-cord pendulum geometry: tilting raises/lowers the slat slightly along the cord arc
        slatMeshes[i].position.y =
          slatBaseY - (1 - Math.cos(finalAngle)) * 0.018;
        slatMeshes[i].position.z = Math.sin(finalAngle) * 0.025;
        // Preserve full 3D curved aluminum normals from 0°–75°, compressing cleanly only in the final 75°–89°
        const edgeCompress = THREE.MathUtils.smoothstep(
          openRatioSlat,
          0.84,
          1.0
        );
        slatMeshes[i].scale.z = 1 - edgeCompress * 0.78;
      }
      avgAngle /= slatCount;

      const globalOpenRatio = THREE.MathUtils.clamp(
        Math.abs(avgAngle) / MAX_TILT_RAD,
        0,
        1
      );

      if (revealWallRef.current) {
        const nextOpacityStr = (0.16 + globalOpenRatio * 0.84).toFixed(3);
        if (nextOpacityStr !== lastOpacityStr) {
          lastOpacityStr = nextOpacityStr;
          revealWallRef.current.style.opacity = nextOpacityStr;
        }
      }

      const cordShiftY = Math.sin(avgAngle) * (slatStep * 0.44);
      frontCordLeft.position.y = -cordShiftY;
      frontCordRight.position.y = -cordShiftY;
      backCordLeft.position.y = cordShiftY;
      backCordRight.position.y = cordShiftY;

      const bottomAngle = sim.angles[slatCount - 1] || 0;
      bottomRailMesh.position.y =
        baseBottomRailY + (1 - Math.cos(bottomAngle)) * 0.08;
      bottomRailMesh.rotation.x = bottomAngle * 0.15;

      // Completely steady camera & key light when blinds are open
      const camParallaxFactor = 1 - globalOpenRatio;
      const targetCamX = sim.pointerX * 0.32 * camParallaxFactor;
      const targetCamY = sim.pointerY * 0.22 * camParallaxFactor;
      const dCamX = (targetCamX - camera.position.x) * 0.08;
      const dCamY = (targetCamY - camera.position.y) * 0.08;
      camera.position.x += dCamX;
      camera.position.y += dCamY;
      camera.lookAt(0, 0, 0);

      // Smoothly tracked centered pure-white key light
      const targetLightX = sim.pointerX * 2.4 * camParallaxFactor;
      const targetLightY = 8.5 + sim.pointerY * 1.8 * camParallaxFactor;
      const dLightX = (targetLightX - keyLight.position.x) * 0.08;
      const dLightY = (targetLightY - keyLight.position.y) * 0.08;
      keyLight.position.x += dLightX;
      keyLight.position.y += dLightY;

      const dLightIntensity =
        (targetKeyIntensity - keyLight.intensity) * 0.065;
      if (Math.abs(dLightIntensity) > 0.001) {
        keyLight.intensity += dLightIntensity;
      } else {
        keyLight.intensity = targetKeyIntensity;
      }

      const cameraOrLightMoving =
        Math.abs(dCamX) +
          Math.abs(dCamY) +
          Math.abs(dLightX) +
          Math.abs(dLightY) >
          0.00008 || Math.abs(dLightIntensity) > 0.001;

      const isActiveFrame =
        needsRenderFrame ||
        maxMotionDelta > 0.00004 ||
        cameraOrLightMoving ||
        sim.waveTimer < 0.45;

      if (isActiveFrame) {
        if (maxMotionDelta > 0.00008 || Math.abs(dLightX) + Math.abs(dLightY) > 0.0002 || needsRenderFrame) {
          renderer.shadowMap.needsUpdate = true;
        }
        needsRenderFrame = false;
        renderer.render(scene, camera);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    const domEl = renderer.domElement;
    let cachedRect = domEl.getBoundingClientRect();
    const refreshBounds = () => {
      cachedRect = domEl.getBoundingClientRect();
    };

    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || window.innerWidth;
      const newH = container.clientHeight || (window.innerHeight - 48);
      const newAspect = newW / newH;
      camera.aspect = newAspect;
      camera.updateProjectionMatrix();
      blindGroup.scale.x = newAspect / initialAspect;
      loadedTextures.forEach((tex, idx) => {
        applyCoverUVs(tex, imageAspects[idx], newAspect);
      });
      renderer.setSize(newW, newH);
      refreshBounds();
      needsRenderFrame = true;
    };

    window.addEventListener("resize", handleResize, { passive: true });

    const updatePointerNDC = (clientX: number, clientY: number) => {
      if (cachedRect.width === 0 || cachedRect.height === 0) {
        refreshBounds();
      }
      pointerNDC.x = ((clientX - cachedRect.left) / cachedRect.width) * 2 - 1;
      pointerNDC.y = -((clientY - cachedRect.top) / cachedRect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!introCancelled) {
        introCancelled = true;
        window.clearTimeout(introOpenTimer);
        window.clearTimeout(introCloseTimer);
      }
      setHasInteracted(true);
      refreshBounds();
      sim.pointerMoved = false;
      sim.dragStartY = e.clientY;
      sim.dragStartAngle = sim.targetAngle;
      sim.lastPointerY = e.clientY;

      // On touchscreens, preserve vertical swipe-to-scroll (touch-pan-y) and use tap to toggle blinds
      if (e.pointerType === "touch") {
        sim.isDragging = false;
        return;
      }

      sim.isDragging = true;
      domEl.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerNDC(e.clientX, e.clientY);
      sim.pointerX = pointerNDC.x;
      sim.pointerY = pointerNDC.y;

      const dy = e.clientY - sim.lastPointerY;
      sim.lastPointerY = e.clientY;

      if (sim.isDragging) {
        const totalDeltaY = e.clientY - sim.dragStartY;
        if (Math.abs(totalDeltaY) > 5) {
          sim.pointerMoved = true;
        }
        if (sim.pointerMoved) {
          const deltaRad =
            (totalDeltaY / Math.max(200, cachedRect.height * 0.6)) *
            MAX_TILT_RAD;
          setMechanicalTarget(sim.dragStartAngle + deltaRad, true);
        }
        return;
      }

      if (Math.abs(dy) > 0.5) {
        pendingHoverDy += dy;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        const moved = Math.abs(e.clientY - sim.dragStartY) > 10;
        if (!moved) {
          const nextOpen = sim.targetAngle <= MAX_TILT_RAD * 0.45;
          setMechanicalTarget(nextOpen ? MAX_TILT_RAD : 0, false);
        }
        return;
      }

      if (!sim.isDragging) return;
      sim.isDragging = false;
      if (domEl.hasPointerCapture(e.pointerId)) {
        domEl.releasePointerCapture(e.pointerId);
      }
      if (!sim.pointerMoved) {
        const nextOpen = sim.targetAngle <= MAX_TILT_RAD * 0.45;
        setMechanicalTarget(nextOpen ? MAX_TILT_RAD : 0, false);
      }
    };

    const onPointerCancel = () => {
      sim.isDragging = false;
    };

    const onPointerLeave = () => {
      sim.pointerX = 0;
      sim.pointerY = 0;
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    domEl.addEventListener("pointermove", onPointerMove, { passive: true });
    domEl.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointercancel", onPointerCancel);
    domEl.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      window.clearTimeout(deferredTexTimer);
      window.clearTimeout(introOpenTimer);
      window.clearTimeout(introCloseTimer);
      heroObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      domEl.removeEventListener("pointerdown", onPointerDown);
      domEl.removeEventListener("pointermove", onPointerMove);
      domEl.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointercancel", onPointerCancel);
      domEl.removeEventListener("pointerleave", onPointerLeave);

      slatGeometries.forEach((g) => g.dispose());
      slatPaintedMaterials.forEach((m) => m.dispose());
      loadedTextures.forEach((t) => t.dispose());
      headrailGeo.dispose();
      bottomRailGeo.dispose();
      cordGeo.dispose();
      edgeMaterial.dispose();
      metalRailMaterial.dispose();
      cordMaterial.dispose();
      renderer.dispose();
    };
  }, [artworks, slatCount, isOpenDefault, setMechanicalTarget]);

  return (
    <div className="relative w-full flex flex-col">
      {/* Distinct, High-Visibility Architectural Navbar (Separated from background artwork, NO generic pills, NO dots) */}
      <header className="animate-atelier-nav sticky top-0 inset-x-0 z-50 w-full h-12 bg-[#0e0d11] border-b border-stone-800/80 px-5 sm:px-12 flex items-center justify-between shadow-2xl">
        <a
          href="#"
          className="flex items-center gap-2 text-pastel-cream hover:opacity-85 transition-opacity"
        >
          <img
            src="/swatik-logo.png"
            alt="SWATIKART"
            className="h-5 sm:h-6 w-auto object-contain"
          />
          <span className="font-script text-sm text-pastel-terracotta tracking-normal capitalize translate-y-0.5">
            atelier
          </span>
        </a>

        <nav className="flex items-center gap-6 sm:gap-11 text-[10px] sm:text-[11px] font-sans font-normal tracking-[0.24em] sm:tracking-[0.3em] uppercase text-pastel-bone/85">
          <a
            href="#story"
            className="hover:text-pastel-ochre transition-colors"
          >
            The Atelier
          </a>
          <a
            href="#story"
            className="hover:text-pastel-ochre transition-colors hidden lg:inline"
          >
            Murals
          </a>
          <a
            href="#story"
            className="hover:text-pastel-ochre transition-colors hidden lg:inline"
          >
            Inquire
          </a>
        </nav>
      </header>

      {/* Main 3D Venetian Blind Hero Viewport */}
      <section className="relative w-full h-[calc(100dvh-3rem)] min-h-[500px] overflow-hidden bg-[#0e0d11] select-none">
        {/* Layer 0: Pure Artsy Pastel Manifesto (NO CTAs, perfectly visible through razor 89° slats) */}
        <div
          ref={revealWallRef}
          className="absolute inset-0 z-0 bg-gradient-to-b from-[#0a090c] via-[#0e0d11] to-[#08080a] flex flex-col items-center justify-center px-14 sm:px-12 text-center pointer-events-none"
          style={{ opacity: isOpenDefault ? 1 : 0.18 }}
        >
          {/* Hand-drawn corner studio marks & botanical sprigs framing the outer margins */}
          <div className="animate-manifesto-2 pointer-events-none absolute top-5 left-5 sm:top-8 sm:left-10 flex flex-col items-start">
            <HandDrawnCorner className="w-6 h-6 sm:w-7 sm:h-7 text-pastel-ochre/45" />
            <BotanicalBranch className="hidden sm:block w-24 md:w-28 text-pastel-sage/35 -rotate-12 mt-2 ml-2" />
          </div>

          <div className="animate-manifesto-2 pointer-events-none absolute top-5 right-5 sm:top-8 sm:right-10 flex flex-col items-end">
            <HandDrawnCorner className="w-6 h-6 sm:w-7 sm:h-7 text-pastel-ochre/45 rotate-90" />
            <HandDrawnAsterisk className="hidden sm:block w-4 h-4 text-pastel-terracotta/45 mt-3 mr-2" />
          </div>

          <div className="animate-manifesto-4 pointer-events-none absolute bottom-10 left-5 sm:bottom-12 sm:left-10 flex flex-col items-start">
            <HandDrawnAsterisk className="hidden sm:block w-4 h-4 text-pastel-sage/40 mb-3 ml-2" />
            <HandDrawnCorner className="w-6 h-6 sm:w-7 sm:h-7 text-pastel-ochre/45 -rotate-90" />
          </div>

          <div className="animate-manifesto-4 pointer-events-none absolute bottom-10 right-5 sm:bottom-12 sm:right-10 flex flex-col items-end">
            <BotanicalBranch className="hidden sm:block w-24 md:w-28 text-pastel-terracotta/30 rotate-[168deg] mb-2 mr-2" />
            <HandDrawnCorner className="w-6 h-6 sm:w-7 sm:h-7 text-pastel-ochre/45 rotate-180" />
          </div>

          {/* Hand-drawn botanical header flourish */}
          <BotanicalBranch className="animate-manifesto-1 w-24 sm:w-36 text-pastel-sage/50 mb-2.5 sm:mb-3" />

          {/* Hand-sketched artist note */}
          <p className="animate-manifesto-2 font-script text-lg sm:text-2xl text-pastel-ochre tracking-wide mb-2 max-w-[250px] sm:max-w-none">
            Hand-painted across 24 aluminum louvers
          </p>

          {/* Primary Poetic Title in Cormorant Garamond (framed cleanly between the two vertical lift cords) */}
          <h1 className="animate-manifesto-3 text-[1.65rem] sm:text-5xl lg:text-[3.35rem] font-serif text-pastel-cream font-light italic tracking-tight max-w-[255px] sm:max-w-2xl lg:max-w-[46vw] leading-[1.15] sm:leading-[1.12]">
            Where stories unfold in color, texture &amp; pattern.
          </h1>

          {/* Pastel Terracotta Subtitle */}
          <p className="animate-manifesto-4 mt-3 sm:mt-4 text-[13.5px] sm:text-xl font-serif text-pastel-terracotta/90 tracking-wide max-w-[245px] sm:max-w-xl lg:max-w-[44vw] font-normal">
            Transforming monumental architectural walls into living kinetic horizons.
          </p>

          {/* Hand-drawn wavy underline accent */}
          <HandDrawnWiggle className="animate-manifesto-5 w-28 sm:w-56 text-pastel-terracotta/40 mt-3 sm:mt-4" />

          {/* Subtle studio location tag */}
          <span className="animate-manifesto-5 mt-3 sm:mt-4 text-[8.5px] sm:text-[11px] font-sans font-light uppercase tracking-[0.18em] sm:tracking-[0.34em] text-pastel-ochre/80 whitespace-nowrap">
            Swati K · Dubai, UAE · Site-Specific Murals
          </span>
        </div>

        {/* Layer 1: Full-Viewport 3D WebGL Venetian Blinds + Physics Canvas */}
        <div
          ref={mountRef}
          className="animate-atelier-canvas absolute inset-0 z-10 cursor-grab active:cursor-grabbing touch-pan-y"
        />

        {/* Layer 2: Subtle Gallery Discovery Cue (fades away after first click/drag) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center justify-end pb-5 sm:pb-6 pt-14 sm:pt-16 bg-gradient-to-t from-[#09080b]/85 via-[#09080b]/35 to-transparent transition-opacity duration-700 ${
            hasInteracted ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="animate-atelier-hint flex items-center gap-2.5 sm:gap-3 px-4 text-center text-[9.5px] sm:text-[11px] font-sans font-light uppercase tracking-[0.22em] sm:tracking-[0.3em] text-pastel-cream/85">
            <span className="w-4 sm:w-5 h-px bg-pastel-ochre/60 shrink-0" />
            <span className="sm:hidden">Tap louvers to reveal story behind</span>
            <span className="hidden sm:inline">Click or drag louvers to reveal story behind</span>
            <span className="w-4 sm:w-5 h-px bg-pastel-ochre/60 shrink-0" />
          </div>
        </div>
      </section>
    </div>
  );
}
