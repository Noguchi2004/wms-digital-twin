'use client';
import { Canvas } from '@react-three/fiber';
import { CameraControls, Grid } from '@react-three/drei';
import { useRef, useEffect, Suspense } from 'react';
import ComplexModel from './ComplexModel';
import { ComplexBlock, BlockSubModule } from '../data/complex-data';

interface SceneProps {
  selectedBlock: ComplexBlock | null;
  onSelectBlock: (block: ComplexBlock | null) => void;
  selectedSubModule?: BlockSubModule | null;
  onSelectSubModule?: (sub: BlockSubModule | null, parent: ComplexBlock) => void;
  isFragmented?: boolean;
  resetTrigger: number;
  viewMode: 'Campus' | '2D' | 'Rodovia' | 'Patio';
  isOpenRoof: boolean;
  isLightBlueprint?: boolean;
}

function CameraRig({
  selectedBlock,
  selectedSubModule,
  isFragmented,
  resetTrigger,
  viewMode,
}: {
  selectedBlock: ComplexBlock | null;
  selectedSubModule?: BlockSubModule | null;
  isFragmented?: boolean;
  resetTrigger: number;
  viewMode: string;
}) {
  const controlsRef = useRef<any>(null);

  // FOCO NO SUB-MÓDULO FRAGMENTADO OU NO BLOCO SELECIONADO
  useEffect(() => {
    if (!controlsRef.current) return;

    if (selectedBlock && selectedSubModule) {
      const [sx, sy, sz] = selectedSubModule.position;
      const [ox, oy, oz] = isFragmented ? selectedSubModule.fragmentOffset : [0, 0, 0];
      const tx = sx + ox;
      const ty = sy + oy;
      const tz = sz + oz;
      const [sw, , sd] = selectedSubModule.size;
      const maxSubDim = Math.max(sw, sd, 9);

      controlsRef.current.setLookAt(
        tx + maxSubDim * 0.45,
        ty + maxSubDim * 1.15,
        tz + maxSubDim * 1.15,
        tx,
        ty,
        tz,
        true
      );
      return;
    }

    if (selectedBlock) {
      const [bx, by, bz] = selectedBlock.position;
      const [bw, , bd] = selectedBlock.size;
      const subModules = selectedBlock.subModules;
      const hasSubModules = Boolean(subModules && subModules.length > 0);
      const maxDim = Math.max(bw, bd) * (hasSubModules && isFragmented ? 1.24 : 1.0);

      let targetX = bx;
      let targetY = by;
      let targetZ = bz;

      // Centraliza a câmera exatamente no centro geométrico dos fragmentos quando expandidos (ex: Bloco G para Noroeste)
      if (hasSubModules && isFragmented && subModules) {
        const sum = subModules.reduce(
          (acc, s) => [
            acc[0] + s.fragmentOffset[0],
            acc[1] + s.fragmentOffset[1],
            acc[2] + s.fragmentOffset[2],
          ],
          [0, 0, 0]
        );
        targetX += sum[0] / subModules.length;
        targetY += sum[1] / subModules.length;
        targetZ += sum[2] / subModules.length;
      }

      controlsRef.current.setLookAt(
        targetX + maxDim * 0.22,
        targetY + maxDim * 0.88,
        targetZ + maxDim * 0.92,
        targetX,
        targetY,
        targetZ,
        true
      );
    }
  }, [selectedBlock, selectedSubModule, isFragmented]);

  // CONTROLE DOS MODOS DE VISÃO DO COMPLEXO
  useEffect(() => {
    if (!controlsRef.current) return;

    // Bloqueia o horizonte estritamente para não permitir girar como um globo e ver por baixo do chão
    controlsRef.current.maxPolarAngle = Math.PI / 2 - 0.05;
    controlsRef.current.minPolarAngle = 0;

    if (viewMode === '2D') {
      // PLANTA BAIXA OFICIAL (VISTA ORTOGONAL SUPERIOR DA PRANCHA A1)
      controlsRef.current.setLookAt(-4, 118, 0.01, -4, 0, 0, true);
    } else if (viewMode === 'Rodovia') {
      // ACESSO RODOVIA FAUSTO SANTO MAURO (LESTE)
      controlsRef.current.setLookAt(68, 22, 32, 10, 2, 2, true);
    } else if (viewMode === 'Patio') {
      // PÁTIO CENTRAL E ESTACIONAMENTO DE CARRETAS
      controlsRef.current.setLookAt(38, 14, 20, -6, 2, -4, true);
    } else {
      // VISÃO PANORÂMICA 3D DO COMPLEXO LOGÍSTICO
      controlsRef.current.setLookAt(-4, 65, 72, -4, 0, 2, true);
    }
  }, [resetTrigger, viewMode]);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      dollySpeed={1.4}
      truckSpeed={1.4}
      minDistance={1.5}
      maxDistance={260}
      minPolarAngle={0}
      maxPolarAngle={Math.PI / 2 - 0.05}
      mouseButtons={{ left: 1, right: 2, wheel: 4, middle: 0 }}
    />
  );
}

export default function Scene({
  selectedBlock,
  onSelectBlock,
  selectedSubModule = null,
  onSelectSubModule,
  isFragmented = true,
  resetTrigger,
  viewMode,
  isOpenRoof,
  isLightBlueprint = false,
}: SceneProps) {
  const bgColor = isLightBlueprint ? '#e2e8f0' : '#060a14';

  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ powerPreference: 'high-performance', antialias: true }}
      camera={{ position: [-4, 65, 72], fov: 42 }}
      shadows
      style={{ width: '100%', height: '100%', touchAction: 'none', background: bgColor }}
    >
      <fog attach="fog" args={[bgColor, 130, 320]} />

      <ambientLight intensity={0.85} />
      <directionalLight
        position={[60, 100, 50]}
        intensity={1.3}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={300}
        shadow-camera-left={-140}
        shadow-camera-right={140}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      <directionalLight position={[-60, 40, -40]} intensity={0.4} color="#93c5fd" />

      <Suspense fallback={null}>
        <ComplexModel
          selectedBlockId={selectedBlock?.id || null}
          onSelectBlock={onSelectBlock}
          selectedSubModuleId={selectedSubModule?.id || null}
          onSelectSubModule={onSelectSubModule}
          isFragmented={isFragmented}
          isOpenRoof={isOpenRoof}
          isLightBlueprint={isLightBlueprint}
        />
      </Suspense>

      <CameraRig
        selectedBlock={selectedBlock}
        selectedSubModule={selectedSubModule}
        isFragmented={isFragmented}
        resetTrigger={resetTrigger}
        viewMode={viewMode}
      />

      <Grid
        position={[0, -0.1, 0]}
        infiniteGrid
        fadeDistance={220}
        sectionColor={isLightBlueprint ? '#94a3b8' : '#1e293b'}
        cellColor={isLightBlueprint ? '#cbd5e1' : '#0f172a'}
        sectionSize={20}
        cellSize={5}
      />
    </Canvas>
  );
}
