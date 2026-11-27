'use client';
import { useState, useMemo, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Html, useTexture } from '@react-three/drei';
import { useThree, useFrame } from '@react-three/fiber';
import {
  COMPLEX_BLOCKS,
  ComplexBlock,
  BlockSubModule,
  WORLD_WIDTH,
  WORLD_DEPTH,
  pxToWorld,
} from '../data/complex-data';

interface ComplexModelProps {
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string) => void;
  selectedSubModuleId?: string | null;
  isFragmented?: boolean;
  isOpenRoof: boolean;
  isLightBlueprint?: boolean;
  blockClients: Record<string, string>;
}

function buildExtrudedPolygon(
  pixelPolygon: [number, number][],
  depth: number,
  projectBlueprintUV = true
) {
  const shape = new THREE.Shape();
  pixelPolygon.forEach(([px, py], idx) => {
    const [wx, wz] = pxToWorld(px, py);
    const sx = wx;
    const sy = -wz;
    if (idx === 0) {
      shape.moveTo(sx, sy);
    } else {
      shape.lineTo(sx, sy);
    }
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });

  if (projectBlueprintUV) {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, x / WORLD_WIDTH + 0.5, y / WORLD_DEPTH + 0.5);
    }
    uv.needsUpdate = true;
  }

  geo.computeVertexNormals();
  const edges = new THREE.EdgesGeometry(geo, 24);
  const flatGeo = new THREE.ShapeGeometry(shape);
  if (projectBlueprintUV) {
    const fPos = flatGeo.attributes.position;
    const fUv = flatGeo.attributes.uv;
    for (let i = 0; i < fPos.count; i++) {
      const x = fPos.getX(i);
      const y = fPos.getY(i);
      fUv.setXY(i, x / WORLD_WIDTH + 0.5, y / WORLD_DEPTH + 0.5);
    }
    fUv.needsUpdate = true;
  }

  return { geometry: geo, edgesGeometry: edges, flatGeometry: flatGeo };
}

function FragmentSubModuleMesh({
  sub,
  parentBlock,
  isBlockSelected,
  isFragmented,
  isSubSelected,
  hasAnySubSelected,
  isSubHovered,
  isOpenRoof,
  blueprintTexture,
  isLightBlueprint,
  progressRef,
  clientName,
  onSelectBlock,
  onHoverSub,
}: {
  sub: BlockSubModule;
  parentBlock: ComplexBlock;
  isBlockSelected: boolean;
  isFragmented: boolean;
  isSubSelected: boolean;
  hasAnySubSelected: boolean;
  isSubHovered: boolean;
  isOpenRoof: boolean;
  blueprintTexture: THREE.Texture;
  isLightBlueprint: boolean;
  progressRef: React.MutableRefObject<number>;
  clientName?: string;
  onSelectBlock: (blockId: string) => void;
  onHoverSub: (id: string | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const focusLiftRef = useRef(0);

  const { geometry, edgesGeometry, flatGeometry } = useMemo(
    () => buildExtrudedPolygon(sub.pixelPolygon, sub.height3D, true),
    [sub.pixelPolygon, sub.height3D]
  );

  const plinthGeo = useMemo(
    () => buildExtrudedPolygon(sub.pixelPolygon, 0.16, false),
    [sub.pixelPolygon]
  );

  const marquiseData = useMemo(() => {
    if (!sub.marquisePolygon) return null;
    return buildExtrudedPolygon(sub.marquisePolygon, 0.22, true);
  }, [sub.marquisePolygon]);

  const mezzanineData = useMemo(() => {
    if (!sub.mezzaninePolygon) return null;
    return buildExtrudedPolygon(sub.mezzaninePolygon, 0.35, true);
  }, [sub.mezzaninePolygon]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const p = progressRef.current;
    // Curva suave S-curve (smoothstep) sobre o progresso amortecido para movimento orgânico
    const smoothP = p * p * (3 - 2 * p);

    const targetFocusLift = isSubSelected ? 0.48 : isSubHovered && isBlockSelected ? 0.22 : 0;
    focusLiftRef.current = THREE.MathUtils.damp(focusLiftRef.current, targetFocusLift, 8, delta);

    const [ox, oy, oz] = sub.fragmentOffset;
    groupRef.current.position.set(
      ox * smoothP,
      oy * smoothP + focusLiftRef.current,
      oz * smoothP
    );
  });

  const isRoofTransparent = isOpenRoof || isSubSelected;
  const isDimmedBySibling = hasAnySubSelected && !isSubSelected;
  const showSubUI = isBlockSelected && isFragmented;
  const showCotas = showSubUI && (isSubSelected || isSubHovered);
  const hasClient = Boolean(clientName && clientName.trim().length > 0);

  const [cx, , cz] = sub.position;

  const wallColor = isSubSelected
    ? '#38bdf8'
    : isSubHovered
    ? '#facc15'
    : hasClient
    ? '#0e7490'
    : isBlockSelected && isFragmented
    ? sub.accentColor
    : parentBlock.wallColor;

  const edgeColor = isSubSelected
    ? '#38bdf8'
    : isSubHovered
    ? '#fde047'
    : hasClient
    ? '#22d3ee'
    : isBlockSelected && isFragmented
    ? sub.accentColor
    : parentBlock.borderColor;

  return (
    <group ref={groupRef}>
      {/* 1. BASE TÉCNICA / PLINTO 3D QUE ACOMPANHA O FRAGMENTO */}
      <mesh
        geometry={plinthGeo.geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.14, 0]}
      >
        <meshStandardMaterial
          color={isLightBlueprint ? '#cbd5e1' : '#0f172a'}
          roughness={0.7}
          metalness={0.2}
          transparent={isDimmedBySibling}
          opacity={isDimmedBySibling ? 0.35 : 1}
        />
      </mesh>

      {/* 2. PISO INTERNO DO MÓDULO COM A PLANTA CAD PROJETADA (VISÍVEL NO RAIO-X) */}
      <mesh
        geometry={flatGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.035, 0]}
      >
        <meshBasicMaterial
          map={blueprintTexture}
          toneMapped={false}
          transparent={isDimmedBySibling}
          opacity={isDimmedBySibling ? 0.35 : 0.95}
        />
      </mesh>

      {/* 3. MEZANINO CORPORATIVO 3D INTERNO (Ex: Mezanino A4 = 700m²) */}
      {mezzanineData && (
        <group position={[0, sub.height3D * 0.48, 0]}>
          <mesh
            geometry={mezzanineData.geometry}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <meshBasicMaterial
              attach="material-0"
              map={blueprintTexture}
              toneMapped={false}
              transparent
              opacity={isDimmedBySibling ? 0.25 : 0.92}
            />
            <meshStandardMaterial
              attach="material-1"
              color="#ef4444"
              roughness={0.35}
              metalness={0.2}
              transparent
              opacity={isDimmedBySibling ? 0.25 : 0.88}
            />
          </mesh>
          <lineSegments
            geometry={mezzanineData.edgesGeometry}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <lineBasicMaterial color="#fca5a5" />
          </lineSegments>
        </group>
      )}

      {/* 4. MARQUISE / DOCAS COBERTAS 3D ACOPLADAS AO FRAGMENTO */}
      {marquiseData && (
        <group position={[0, sub.height3D * 0.66, 0]}>
          <mesh
            geometry={marquiseData.geometry}
            rotation={[-Math.PI / 2, 0, 0]}
            castShadow
          >
            <meshBasicMaterial
              attach="material-0"
              map={blueprintTexture}
              toneMapped={false}
              transparent
              opacity={isDimmedBySibling ? 0.25 : 0.85}
            />
            <meshStandardMaterial
              attach="material-1"
              color={isSubSelected ? '#38bdf8' : '#475569'}
              roughness={0.4}
              metalness={0.3}
              transparent
              opacity={isDimmedBySibling ? 0.25 : 0.85}
            />
          </mesh>
          <lineSegments
            geometry={marquiseData.edgesGeometry}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <lineBasicMaterial color={isSubSelected ? '#38bdf8' : '#94a3b8'} />
          </lineSegments>
        </group>
      )}

      {/* 5. CORPO 3D EXTRUDADO DO MÓDULO */}
      <mesh
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (!isBlockSelected || !isFragmented) {
            onSelectBlock(parentBlock.id);
          } else {
            onSelectBlock(sub.id);
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverSub(sub.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHoverSub(null);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Cobertura com a planta oficial (realce sutil se cliente atribuído) */}
        <meshBasicMaterial
          attach="material-0"
          map={blueprintTexture}
          color={
            isSubSelected
              ? '#ffffff'
              : isSubHovered
              ? '#fef08a'
              : hasClient
              ? '#cffafe'
              : '#ffffff'
          }
          toneMapped={false}
          transparent={isRoofTransparent || isDimmedBySibling}
          opacity={
            isDimmedBySibling
              ? 0.28
              : isRoofTransparent
              ? 0.32
              : 1
          }
        />

        {/* Paredes laterais 3D (com emissive sutil quando cliente atribuído) */}
        <meshStandardMaterial
          attach="material-1"
          color={wallColor}
          emissive={hasClient ? '#0891b2' : '#000000'}
          emissiveIntensity={hasClient ? (isSubSelected ? 0.55 : 0.3) : 0}
          roughness={0.4}
          metalness={0.28}
          transparent={isRoofTransparent || isDimmedBySibling}
          opacity={
            isDimmedBySibling
              ? 0.28
              : isRoofTransparent
              ? 0.72
              : 1
          }
        />
      </mesh>

      {/* 6. ARESTAS TÉCNICAS 3D DO MÓDULO */}
      <lineSegments
        geometry={edgesGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
      >
        <lineBasicMaterial
          color={edgeColor}
          transparent={isDimmedBySibling}
          opacity={isDimmedBySibling ? 0.25 : 1}
        />
      </lineSegments>

      {/* 7. BADGE INDIVIDUAL DO MÓDULO FRAGMENTADO */}
      {showSubUI && (
        <Html
          position={[cx, sub.height3D + 1.45, cz]}
          center
          distanceFactor={48}
          style={{
            pointerEvents: 'auto',
            userSelect: 'none',
            transition: 'all 0.25s ease',
            opacity: isDimmedBySibling ? 0.45 : 1,
          }}
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelectBlock(sub.id);
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: isSubSelected
                ? 'rgba(14, 165, 233, 0.96)'
                : hasClient
                ? 'rgba(8, 47, 73, 0.94)'
                : 'rgba(15, 23, 42, 0.92)',
              border: `1.5px solid ${
                isSubSelected
                  ? '#ffffff'
                  : isSubHovered
                  ? '#facc15'
                  : hasClient
                  ? '#22d3ee'
                  : sub.accentColor
              }`,
              borderRadius: '8px',
              padding: '3px 8px',
              color: 'white',
              cursor: 'pointer',
              boxShadow: isSubSelected
                ? '0 0 18px rgba(56, 189, 248, 0.8)'
                : hasClient
                ? '0 0 12px rgba(34, 211, 238, 0.45)'
                : '0 4px 12px rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(8px)',
              whiteSpace: 'nowrap',
              transform: isSubSelected
                ? 'scale(1.18)'
                : isSubHovered
                ? 'scale(1.08)'
                : 'scale(1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: isSubSelected
                    ? '#ffffff'
                    : hasClient
                    ? '#22d3ee'
                    : sub.accentColor,
                  boxShadow: `0 0 6px ${hasClient ? '#22d3ee' : sub.accentColor}`,
                }}
              />
              <span style={{ fontSize: '11px', fontWeight: 900 }}>{sub.code}</span>
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 700,
                  color: isSubSelected ? '#e0f2fe' : '#cbd5e1',
                }}
              >
                • {sub.areaM2.toLocaleString('pt-BR')} m²
              </span>
            </div>
            {hasClient && (
              <span
                style={{
                  marginTop: '2px',
                  padding: '1px 6px',
                  borderRadius: '4px',
                  background: isSubSelected
                    ? 'rgba(2, 6, 23, 0.35)'
                    : 'rgba(34, 211, 238, 0.18)',
                  border: '1px solid rgba(34, 211, 238, 0.55)',
                  fontSize: '9px',
                  fontWeight: 800,
                  color: '#67e8f9',
                  letterSpacing: '0.2px',
                }}
              >
                {clientName}
              </span>
            )}
            {sub.mezzanineAreaM2 && (
              <span
                style={{
                  fontSize: '8px',
                  fontWeight: 800,
                  color: isSubSelected ? '#fef08a' : '#f43f5e',
                  marginTop: '1px',
                }}
              >
                + Mez. {sub.mezzanineAreaM2} m²
              </span>
            )}
          </div>
        </Html>
      )}

      {/* 8. COTAS ARQUITETÔNICAS 3D (ENGENHARIA REVERSA DO PDF BLOCO A) */}
      {showCotas &&
        sub.cotas.map((cota, idx) => {
          const [wx, wz] = pxToWorld(cota.positionPx[0], cota.positionPx[1]);
          return (
            <Html
              key={`${sub.id}-cota-${idx}`}
              position={[wx, 0.35, wz]}
              center
              distanceFactor={42}
              style={{
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            >
              <div
                style={{
                  background: 'rgba(2, 6, 23, 0.92)',
                  border: `1px solid ${sub.accentColor}`,
                  color: '#38bdf8',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '9px',
                  fontWeight: 800,
                  fontFamily: 'monospace',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.65)',
                }}
              >
                📐 {cota.label}
              </div>
            </Html>
          );
        })}
    </group>
  );
}

function FragmentableBlockGroup({
  block,
  isSelected,
  isHovered,
  isFragmented,
  selectedSubModuleId,
  isOpenRoof,
  blueprintTexture,
  isLightBlueprint,
  blockClients,
  onSelectBlock,
  onHoverBlock,
}: {
  block: ComplexBlock;
  isSelected: boolean;
  isHovered: boolean;
  isFragmented: boolean;
  selectedSubModuleId: string | null;
  isOpenRoof: boolean;
  blueprintTexture: THREE.Texture;
  isLightBlueprint: boolean;
  blockClients: Record<string, string>;
  onSelectBlock: (blockId: string) => void;
  onHoverBlock: (id: string | null) => void;
}) {
  const [hoveredSubId, setHoveredSubId] = useState<string | null>(null);
  const progressRef = useRef(0);
  const maskMatRef = useRef<THREE.MeshBasicMaterial>(null);

  // Máscara de solo que oculta suavemente o desenho 2D estático no chão enquanto os fragmentos 3D deslizam
  const groundMaskGeo = useMemo(() => {
    if (block.id === 'bloco-a') {
      const maskPoly: [number, number][] = [
        [2546, 1475],
        [3398, 1475],
        [3398, 1848],
        [2546, 1848],
      ];
      return buildExtrudedPolygon(maskPoly, 0.01, false).flatGeometry;
    }
    if (block.id === 'bloco-e') {
      const maskPoly: [number, number][] = [
        [1848, 882],
        [2566, 868],
        [2566, 842],
        [2662, 840],
        [2672, 1102],
        [1856, 1140],
      ];
      return buildExtrudedPolygon(maskPoly, 0.01, false).flatGeometry;
    }
    if (block.id === 'bloco-f') {
      const maskPoly: [number, number][] = [
        [1818, 672],
        [1866, 622],
        [2154, 605],
        [2542, 735],
        [2546, 818],
        [1828, 858],
      ];
      return buildExtrudedPolygon(maskPoly, 0.01, false).flatGeometry;
    }
    if (block.id === 'bloco-b') {
      const maskPoly: [number, number][] = [
        [2548, 1280],
        [2670, 1280],
        [2670, 1329],
        [2886, 1329],
        [2886, 1280],
        [3008, 1280],
        [3102, 1381],
        [3102, 1425],
        [2905, 1425],
        [2905, 1514],
        [2548, 1514],
      ];
      return buildExtrudedPolygon(maskPoly, 0.01, false).flatGeometry;
    }
    if (block.id === 'bloco-c') {
      const maskPoly: [number, number][] = [
        [2258, 1263],
        [2475, 1263],
        [2475, 1632],
        [2542, 1632],
        [2542, 1834],
        [2346, 1834],
        [2346, 1754],
        [2258, 1754],
      ];
      return buildExtrudedPolygon(maskPoly, 0.01, false).flatGeometry;
    }
    if (block.id === 'bloco-g') {
      const maskPoly: [number, number][] = [
        [2638, 574],
        [3248, 537],
        [3261, 796],
        [3098, 809],
        [3096, 783],
        [3015, 788],
        [3013, 759],
        [2933, 764],
        [2931, 736],
        [2860, 740],
        [2859, 712],
        [2789, 716],
        [2787, 690],
        [2717, 694],
        [2715, 666],
        [2642, 670],
      ];
      return buildExtrudedPolygon(maskPoly, 0.01, false).flatGeometry;
    }
    const allPts: [number, number][] = [...block.pixelPolygon];
    (block.subModules || []).forEach((s) => {
      allPts.push(...s.pixelPolygon);
      if (s.marquisePolygon) allPts.push(...s.marquisePolygon);
    });
    const xs = allPts.map((p) => p[0]);
    const ys = allPts.map((p) => p[1]);
    const minX = Math.min(...xs) - 8;
    const maxX = Math.max(...xs) + 8;
    const minY = Math.min(...ys) - 8;
    const maxY = Math.max(...ys) + 8;
    const maskPoly: [number, number][] = [
      [minX, minY],
      [maxX, minY],
      [maxX, maxY],
      [minX, maxY],
    ];
    return buildExtrudedPolygon(maskPoly, 0.01, false).flatGeometry;
  }, [block]);

  useFrame((_, delta) => {
    const target = isSelected && isFragmented ? 1 : 0;
    progressRef.current = THREE.MathUtils.damp(progressRef.current, target, 4.5, delta);

    if (maskMatRef.current) {
      const p = progressRef.current;
      maskMatRef.current.opacity = Math.min(1, p * 1.4);
      maskMatRef.current.visible = p > 0.005;
    }
  });

  const [cx, , cz] = block.position;
  const subModules = useMemo(() => block.subModules ?? [], [block.subModules]);
  const hasAnySubSelected = Boolean(
    selectedSubModuleId && subModules.some((s) => s.id === selectedSubModuleId)
  );

  // Calcula o resumo de cliente(s) atribuídos ao bloco ou aos seus sub-módulos para exibição na vista geral / 2D / Raio-X
  const blockLevelClient = blockClients[block.id];
  const summaryClientLabel = useMemo(() => {
    const names = new Set<string>();
    if (blockLevelClient && blockLevelClient.trim().length > 0) {
      names.add(blockLevelClient.trim());
    }
    subModules.forEach((s) => {
      const c = blockClients[s.id];
      if (c && c.trim().length > 0) names.add(c.trim());
    });
    const list = Array.from(names);
    if (list.length === 0) return null;
    if (list.length === 1) return list[0];
    return `${list[0]} +${list.length - 1}`;
  }, [blockLevelClient, subModules, blockClients]);

  const hasAssignedClients = Boolean(summaryClientLabel);

  return (
    <group>
      {/* MÁSCARA DE SOLO ANTI-FANTASMA (ATIVADA SUAVEMENTE DURANTE A FRAGMENTAÇÃO 3D) */}
      <mesh
        geometry={groundMaskGeo}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.014, 0]}
      >
        <meshBasicMaterial
          ref={maskMatRef}
          color={isLightBlueprint ? '#ffffff' : '#0b1120'}
          transparent
          opacity={0}
          toneMapped={false}
        />
      </mesh>

      {/* SUB-MÓDULOS 3D COM EFEITO DE FRAGMENTAÇÃO SUAVE */}
      {subModules.map((sub) => (
        <FragmentSubModuleMesh
          key={sub.id}
          sub={sub}
          parentBlock={block}
          isBlockSelected={isSelected}
          isFragmented={isFragmented}
          isSubSelected={selectedSubModuleId === sub.id}
          hasAnySubSelected={hasAnySubSelected}
          isSubHovered={hoveredSubId === sub.id}
          isOpenRoof={isOpenRoof}
          blueprintTexture={blueprintTexture}
          isLightBlueprint={isLightBlueprint}
          progressRef={progressRef}
          clientName={blockClients[sub.id] || blockLevelClient}
          onSelectBlock={onSelectBlock}
          onHoverSub={(id) => {
            setHoveredSubId(id);
            onHoverBlock(id ? block.id : null);
          }}
        />
      ))}

      {/* BADGE UNIFICADA DO BLOCO (VISÍVEL NO CAMPUS 3D, PLANTA 2D E RAIO-X) */}
      {(!isSelected || !isFragmented) && (
        <Html
          position={[cx, block.height3D + 2.2, cz]}
          center
          distanceFactor={65}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
            transition: 'transform 0.2s ease',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: isSelected
                ? 'rgba(15, 23, 42, 0.96)'
                : hasAssignedClients
                ? 'rgba(8, 47, 73, 0.92)'
                : 'rgba(15, 23, 42, 0.84)',
              border: `1.5px solid ${
                isSelected
                  ? '#38bdf8'
                  : isHovered
                  ? '#facc15'
                  : hasAssignedClients
                  ? '#22d3ee'
                  : block.borderColor
              }`,
              borderRadius: '6px',
              padding: '3px 8px',
              color: 'white',
              fontSize: '10px',
              fontWeight: 800,
              boxShadow: hasAssignedClients
                ? '0 0 14px rgba(34, 211, 238, 0.45)'
                : '0 4px 12px rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(6px)',
              whiteSpace: 'nowrap',
              transform: isHovered || isSelected ? 'scale(1.15)' : 'scale(1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: hasAssignedClients ? '#22d3ee' : block.fillColor,
                  boxShadow: `0 0 6px ${hasAssignedClients ? '#22d3ee' : block.fillColor}`,
                }}
              />
              <span>{block.name}</span>
              <span style={{ fontSize: '9px', color: '#94a3b8', fontWeight: 600 }}>
                • {subModules.length} Módulos
              </span>
            </div>
            {summaryClientLabel && (
              <span
                style={{
                  marginTop: '2px',
                  padding: '1px 6px',
                  borderRadius: '4px',
                  background: 'rgba(34, 211, 238, 0.18)',
                  border: '1px solid rgba(34, 211, 238, 0.55)',
                  fontSize: '9px',
                  fontWeight: 800,
                  color: '#67e8f9',
                }}
              >
                {summaryClientLabel}
              </span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

function ExtrudedBlockMesh({
  block,
  isSelected,
  isHovered,
  isDimmed,
  isOpenRoof,
  blueprintTexture,
  clientName,
  onSelectBlock,
  onHover,
}: {
  block: ComplexBlock;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  isOpenRoof: boolean;
  blueprintTexture: THREE.Texture;
  clientName?: string;
  onSelectBlock: (blockId: string) => void;
  onHover: (id: string | null) => void;
}) {
  const extrudeHeight = block.height3D;
  const isRoofTransparent = isOpenRoof || isSelected;
  const hasClient = Boolean(clientName && clientName.trim().length > 0);

  const { geometry, edgesGeometry } = useMemo(
    () => buildExtrudedPolygon(block.pixelPolygon, extrudeHeight, true),
    [block.pixelPolygon, extrudeHeight]
  );

  const [cx, , cz] = block.position;

  return (
    <group>
      {isRoofTransparent && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <planeGeometry args={[block.size[0] * 0.95, block.size[2] * 0.95]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.1} />
        </mesh>
      )}

      <mesh
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectBlock(block.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(block.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <meshBasicMaterial
          attach="material-0"
          map={blueprintTexture}
          color={
            isSelected
              ? '#ffffff'
              : isHovered
              ? '#fef08a'
              : hasClient
              ? '#cffafe'
              : '#ffffff'
          }
          toneMapped={false}
          transparent={isRoofTransparent || isDimmed}
          opacity={isDimmed ? 0.3 : isRoofTransparent ? 0.35 : 1}
        />

        <meshStandardMaterial
          attach="material-1"
          color={
            isSelected
              ? '#38bdf8'
              : isHovered
              ? '#facc15'
              : hasClient
              ? '#0e7490'
              : block.wallColor
          }
          emissive={hasClient ? '#0891b2' : '#000000'}
          emissiveIntensity={hasClient ? (isSelected ? 0.5 : 0.32) : 0}
          roughness={0.45}
          metalness={0.25}
          transparent={isRoofTransparent || isDimmed}
          opacity={isDimmed ? 0.3 : isRoofTransparent ? 0.75 : 1}
        />
      </mesh>

      <lineSegments
        geometry={edgesGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.03, 0]}
      >
        <lineBasicMaterial
          color={
            isSelected
              ? '#38bdf8'
              : isHovered
              ? '#fde047'
              : hasClient
              ? '#22d3ee'
              : block.borderColor
          }
          transparent={isDimmed}
          opacity={isDimmed ? 0.25 : 1}
        />
      </lineSegments>

      {!isDimmed && (
        <Html
          position={[cx, extrudeHeight + 2.2, cz]}
          center
          distanceFactor={65}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
            transition: 'transform 0.2s ease',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: isSelected
                ? 'rgba(15, 23, 42, 0.96)'
                : hasClient
                ? 'rgba(8, 47, 73, 0.92)'
                : 'rgba(15, 23, 42, 0.82)',
              border: `1.5px solid ${
                isSelected
                  ? '#38bdf8'
                  : isHovered
                  ? '#facc15'
                  : hasClient
                  ? '#22d3ee'
                  : block.borderColor
              }`,
              borderRadius: '6px',
              padding: '3px 8px',
              color: 'white',
              fontSize: '10px',
              fontWeight: 800,
              boxShadow: hasClient
                ? '0 0 14px rgba(34, 211, 238, 0.45)'
                : '0 4px 12px rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(6px)',
              whiteSpace: 'nowrap',
              transform: isHovered || isSelected ? 'scale(1.15)' : 'scale(1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: hasClient ? '#22d3ee' : block.fillColor,
                  boxShadow: `0 0 6px ${hasClient ? '#22d3ee' : block.fillColor}`,
                }}
              />
              <span>{block.name}</span>
            </div>
            {hasClient && (
              <span
                style={{
                  marginTop: '2px',
                  padding: '1px 6px',
                  borderRadius: '4px',
                  background: 'rgba(34, 211, 238, 0.18)',
                  border: '1px solid rgba(34, 211, 238, 0.55)',
                  fontSize: '9px',
                  fontWeight: 800,
                  color: '#67e8f9',
                }}
              >
                {clientName}
              </span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function ComplexModel({
  selectedBlockId,
  onSelectBlock,
  selectedSubModuleId = null,
  isFragmented = true,
  isOpenRoof,
  isLightBlueprint = false,
  blockClients,
}: ComplexModelProps) {
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const { gl } = useThree();

  const [darkTex, lightTex] = useTexture([
    '/planta-clrc-dark.png',
    '/planta-clrc.png',
  ]);

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    [darkTex, lightTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    });
  }, [darkTex, lightTex, gl]);

  const activeTexture = isLightBlueprint ? lightTex : darkTex;

  // Verifica se algum bloco com fragmentação 3D está selecionado e ativo
  const activeFragmentedBlock = useMemo(
    () =>
      COMPLEX_BLOCKS.find(
        (b) => b.id === selectedBlockId && b.subModules && b.subModules.length > 0
      ) || null,
    [selectedBlockId]
  );

  return (
    <group>
      {/* 1. PRANCHA OFICIAL DO CENTRO LOGÍSTICO (ESCALA 1:1 FIEL AO PDF REV 05) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <planeGeometry args={[WORLD_WIDTH, WORLD_DEPTH]} />
        <meshBasicMaterial map={activeTexture} toneMapped={false} />
      </mesh>

      {/* Moldura Arquitetônica Externa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <planeGeometry args={[WORLD_WIDTH + 6, WORLD_DEPTH + 6]} />
        <meshStandardMaterial
          color={isLightBlueprint ? '#cbd5e1' : '#060a14'}
          roughness={0.9}
        />
      </mesh>

      {/* 2. EXTRUSÃO 3D POLIGONAL DE TODOS OS BLOCOS (COM SUPORTE A FRAGMENTAÇÃO 3D INDIVIDUAL) */}
      {COMPLEX_BLOCKS.map((block) => {
        const isSelected = selectedBlockId === block.id;
        const isHovered = hoveredBlockId === block.id;
        const isDimmed = Boolean(activeFragmentedBlock && activeFragmentedBlock.id !== block.id);

        if (block.subModules && block.subModules.length > 0) {
          return (
            <FragmentableBlockGroup
              key={block.id}
              block={block}
              isSelected={isSelected}
              isHovered={isHovered}
              isFragmented={isFragmented}
              selectedSubModuleId={selectedSubModuleId}
              isOpenRoof={isOpenRoof}
              blueprintTexture={activeTexture}
              isLightBlueprint={isLightBlueprint}
              blockClients={blockClients}
              onSelectBlock={onSelectBlock}
              onHoverBlock={setHoveredBlockId}
            />
          );
        }

        return (
          <ExtrudedBlockMesh
            key={block.id}
            block={block}
            isSelected={isSelected}
            isHovered={isHovered}
            isDimmed={isDimmed}
            isOpenRoof={isOpenRoof}
            blueprintTexture={activeTexture}
            clientName={blockClients[block.id]}
            onSelectBlock={onSelectBlock}
            onHover={setHoveredBlockId}
          />
        );
      })}
    </group>
  );
}
