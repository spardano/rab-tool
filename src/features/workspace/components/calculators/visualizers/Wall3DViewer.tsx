import React, { useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvasContainer } from './ThreeCanvasContainer';
import { parseNum } from '../RebarCalculator';
import { decimalId } from '@/shared/lib/format';

export interface Wall3DViewerProps {
  inputs: Record<string, any>;
}

export const Wall3DViewer: React.FC<Wall3DViewerProps> = ({ inputs }) => {
  const P = Math.max(2, Math.min(30, parseNum(inputs.wallLength) || 12.0));
  const H = Math.max(1.5, Math.min(10, parseNum(inputs.wallHeight) || 3.5));
  const openings = (inputs.openings && Array.isArray(inputs.openings)) ? inputs.openings : [];
  const deductStructure = inputs.deductStructure !== false;
  const colCount = Math.max(0, Math.min(10, Math.round(parseNum(inputs.columnCount) || 3)));
  const colW = Math.max(0.1, Math.min(0.3, parseNum(inputs.columnWidth) || 0.12));
  const beamH = Math.max(0.1, Math.min(0.4, parseNum(inputs.beamHeight) || 0.15));
  const materialType = inputs.materialType || 'hebel_10';

  // Scale factor to fit 3D viewport
  const maxDim = Math.max(P, H);
  const scale = 5.0 / maxDim;

  const sP = P * scale;
  const sH = H * scale;
  const sThickness = 0.15 * scale; // 15cm wall thickness
  const sColW = colW * scale;
  const sBeamH = beamH * scale;

  const totalOpeningArea = openings.reduce((sum: number, op: any) => {
    const c = parseNum(op.count) || 1;
    const w = parseNum(op.width);
    const h = parseNum(op.height);
    return sum + c * w * h;
  }, 0);

  const dimensionBadges = useMemo(
    () => [
      { label: 'Dimensi', value: `${decimalId(P, 0, 1)}×${decimalId(H, 0, 1)} m` },
      { label: 'Bukaan', value: `${openings.length} tipe (${decimalId(totalOpeningArea, 0, 1)} m²)` },
      { label: 'Struktur', value: deductStructure ? `${colCount} kolom praktis` : 'Off' },
      { label: 'Bahan', value: materialType === 'bata_merah' ? 'Bata Merah' : materialType === 'hebel_10' ? 'Hebel 10cm' : 'Batako' },
    ],
    [P, H, openings.length, totalOpeningArea, deductStructure, colCount, materialType]
  );

  const setupScene = useCallback(
    (scene: THREE.Scene) => {
      const group = new THREE.Group();

      // Materials
      const brickColor =
        materialType === 'bata_merah'
          ? 0xc2410c // Terracotta Red
          : materialType === 'hebel_10'
          ? 0xf1f5f9 // Light Chalky White Hebel
          : 0x94a3b8; // Concrete Gray Batako

      const wallMat = new THREE.MeshStandardMaterial({
        color: brickColor,
        roughness: 0.85,
        metalness: 0.1,
      });

      const wallEdgeMat = new THREE.LineBasicMaterial({
        color: 0x475569,
        transparent: true,
        opacity: 0.4,
      });

      const concreteMat = new THREE.MeshStandardMaterial({
        color: 0x64748b, // Solid concrete gray for columns & beam
        roughness: 0.7,
        metalness: 0.2,
      });

      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b, // Dark modern aluminum frame for doors/windows
        roughness: 0.3,
        metalness: 0.6,
      });

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.4,
        roughness: 0.1,
        transmission: 0.8,
      });

      // 1. Base Wall Mesh (scaled)
      const wallGeo = new THREE.BoxGeometry(sP, sH, sThickness);
      const wallMesh = new THREE.Mesh(wallGeo, wallMat);
      wallMesh.position.y = sH / 2;
      const wallEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(wallGeo),
        wallEdgeMat
      );
      wallMesh.add(wallEdges);
      group.add(wallMesh);

      // 2. Openings Cutouts & Frames
      let accumulatedX = -sP / 2 + 0.6 * scale;

      openings.forEach((op: any) => {
        const count = Math.min(4, Math.max(1, Math.round(parseNum(op.count) || 1)));
        const opW = (parseNum(op.width) || 0.9) * scale;
        const opH = (parseNum(op.height) || 2.1) * scale;
        const isDoor = (parseNum(op.height) || 2.1) >= 2.0;

        for (let i = 0; i < count; i++) {
          if (accumulatedX + opW > sP / 2 - 0.2 * scale) break;

          const centerX = accumulatedX + opW / 2;
          const centerY = isDoor ? opH / 2 : Math.min(sH - opH / 2 - 0.2, 0.9 * scale + opH / 2);

          // Opening Frame
          const frameGeo = new THREE.BoxGeometry(opW, opH, sThickness * 1.15);
          const frameMesh = new THREE.Mesh(frameGeo, frameMat);
          frameMesh.position.set(centerX, centerY, 0);

          // Glass Pane inside
          const glassGeo = new THREE.BoxGeometry(opW * 0.88, opH * 0.88, sThickness * 0.3);
          const glassMesh = new THREE.Mesh(glassGeo, glassMat);
          frameMesh.add(glassMesh);

          group.add(frameMesh);
          accumulatedX += opW + 0.8 * scale; // Spacing between openings
        }
      });

      // 3. Structural Elements (Kolom Praktis & Ring Balok)
      if (deductStructure && colCount > 0) {
        // Vertical practical columns distributed along the wall
        const colGeo = new THREE.BoxGeometry(sColW, sH, sThickness * 1.08);
        const colStep = sP / (colCount + 1);

        for (let c = 1; c <= colCount; c++) {
          const colX = -sP / 2 + c * colStep;
          const colMesh = new THREE.Mesh(colGeo, concreteMat);
          colMesh.position.set(colX, sH / 2, 0);
          group.add(colMesh);
        }

        // Top horizontal ring beam
        const beamGeo = new THREE.BoxGeometry(sP, sBeamH, sThickness * 1.08);
        const beamMesh = new THREE.Mesh(beamGeo, concreteMat);
        beamMesh.position.set(0, sH - sBeamH / 2, 0);
        group.add(beamMesh);
      }

      scene.add(group);

      return () => {
        scene.remove(group);
        wallGeo.dispose();
        wallMat.dispose();
        wallEdgeMat.dispose();
        concreteMat.dispose();
        frameMat.dispose();
        glassMat.dispose();
      };
    },
    [sP, sH, sThickness, openings, deductStructure, colCount, sColW, sBeamH, materialType, scale]
  );

  return (
    <ThreeCanvasContainer
      title="Visual 3D Pasangan Dinding & Bukaan"
      dimensionBadges={dimensionBadges}
      onSetupScene={setupScene}
    />
  );
};

