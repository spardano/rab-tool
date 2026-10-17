import React, { useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvasContainer } from './ThreeCanvasContainer';
import { parseNum } from '../RebarCalculator';
import { decimalId } from '@/shared/lib/format';

export interface Rebar3DViewerProps {
  inputs: Record<string, any>;
}

export const Rebar3DViewer: React.FC<Rebar3DViewerProps> = ({ inputs }) => {
  const isVertical = inputs.elementType === 'kolom';
  const L = Math.max(0.5, Math.min(10, parseNum(inputs.elementLength) || 3.5));
  const b = Math.max(0.1, Math.min(2, parseNum(inputs.elementWidth) || 0.2));
  const h = Math.max(0.1, Math.min(2, parseNum(inputs.elementHeight) || 0.3));
  const c = Math.max(0.01, Math.min(0.08, parseNum(inputs.coverThickness) || 0.025));
  const nMain = Math.max(2, Math.min(16, Math.round(parseNum(inputs.mainCount) || 4)));
  const dMainMm = Number(inputs.mainDiameter) || 13;
  const dMain = (dMainMm / 1000) * 1.5; // Visual scale factor for bar visibility
  const includeStirrups = inputs.includeStirrups !== false;
  const stirrupSpacing = Math.max(0.05, Math.min(0.5, parseNum(inputs.stirrupSpacing) || 0.15));
  const dStirrupMm = Number(inputs.stirrupDiameter) || 8;
  const dStirrup = (dStirrupMm / 1000) * 1.3;

  // Normalization scale factor to fit camera nicely
  const maxDim = Math.max(L, b, h);
  const scale = 5.0 / maxDim;

  const scaledL = L * scale;
  const scaledB = b * scale;
  const scaledH = h * scale;
  const scaledC = c * scale;
  const scaledDMain = Math.max(0.04, dMain * scale);
  const scaledDStirrup = Math.max(0.025, dStirrup * scale);

  const dimensionBadges = useMemo(
    () => [
      { label: 'Tipe', value: (inputs.elementType || 'kolom').toUpperCase() },
      { label: 'Ukuran', value: `${decimalId(b * 100, 0, 0)}×${decimalId(h * 100, 0, 0)} cm` },
      { label: 'Bentang L', value: `${decimalId(L, 0, 2)} m` },
      { label: 'Utama', value: `${nMain}×D${dMainMm}` },
      { label: 'Sengkang', value: includeStirrups ? `Ø${dStirrupMm}-${decimalId(stirrupSpacing * 100, 0, 0)}cm` : 'Off' },
    ],
    [inputs.elementType, b, h, L, nMain, dMainMm, includeStirrups, dStirrupMm, stirrupSpacing]
  );

  const setupScene = useCallback(
    (scene: THREE.Scene) => {
      const group = new THREE.Group();

      // Materials
      const concreteMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.18,
        roughness: 0.2,
        transmission: 0.6,
        depthWrite: false,
      });

      const concreteEdgeMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.5,
      });

      const mainRebarMat = new THREE.MeshStandardMaterial({
        color: 0x60a5fa, // Bright steel blue
        metalness: 0.85,
        roughness: 0.25,
      });

      const stirrupMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b, // Amber gold sengkang
        metalness: 0.8,
        roughness: 0.3,
      });

      // 1. Concrete Outer Envelope
      let concreteGeo: THREE.BoxGeometry;
      if (isVertical) {
        // Kolom runs vertically along Y
        concreteGeo = new THREE.BoxGeometry(scaledB, scaledL, scaledH);
        group.position.y = scaledL / 2;
      } else {
        // Balok / Sloof runs horizontally along Z
        concreteGeo = new THREE.BoxGeometry(scaledB, scaledH, scaledL);
        group.position.y = scaledH / 2 + 0.1;
      }

      const concreteMesh = new THREE.Mesh(concreteGeo, concreteMat);
      const concreteEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(concreteGeo),
        concreteEdgeMat
      );
      group.add(concreteMesh);
      group.add(concreteEdges);

      // Rebar core dimensions inside concrete cover
      const coreB = Math.max(0.05, scaledB - 2 * scaledC);
      const coreH = Math.max(0.05, scaledH - 2 * scaledC);
      const halfB = coreB / 2;
      const halfH = coreH / 2;

      // 2. Generate Longitudinal Rebar Bar Positions
      const barPositions: { x: number; z: number }[] = [];

      // 4 basic corners
      barPositions.push({ x: -halfB, z: -halfH });
      barPositions.push({ x: halfB, z: -halfH });
      barPositions.push({ x: halfB, z: halfH });
      barPositions.push({ x: -halfB, z: halfH });

      // If more bars (6, 8, etc.), distribute along edges
      const remainingBars = nMain - 4;
      if (remainingBars > 0) {
        const sideBars = Math.floor(remainingBars / 2);
        for (let i = 1; i <= sideBars; i++) {
          const ratio = (i / (sideBars + 1)) * 2 - 1; // -1 to 1
          if (coreH >= coreB) {
            // Add on left and right sides
            barPositions.push({ x: -halfB, z: ratio * halfH });
            barPositions.push({ x: halfB, z: ratio * halfH });
          } else {
            // Add on top and bottom sides
            barPositions.push({ x: ratio * halfB, z: -halfH });
            barPositions.push({ x: ratio * halfB, z: halfH });
          }
        }
      }

      // Rebar Bar Mesh Geometry
      const barGeo = new THREE.CylinderGeometry(scaledDMain, scaledDMain, scaledL * 1.02, 12);

      barPositions.slice(0, nMain).forEach((pos) => {
        const barMesh = new THREE.Mesh(barGeo, mainRebarMat);
        if (isVertical) {
          barMesh.position.set(pos.x, 0, pos.z);
        } else {
          barMesh.rotation.x = Math.PI / 2;
          barMesh.position.set(pos.x, pos.z, 0);
        }
        group.add(barMesh);
      });

      // 3. Stirrups (Sengkang) along the span
      if (includeStirrups) {
        const scaledSpacing = stirrupSpacing * scale;
        const stirrupCount = Math.max(2, Math.floor(scaledL / scaledSpacing));
        const startOffset = -scaledL / 2 + scaledSpacing / 2;

        for (let i = 0; i <= stirrupCount; i++) {
          const posAlongL = startOffset + i * scaledSpacing;
          if (posAlongL > scaledL / 2) break;

          // Rectangular tube ring for stirrup
          const ringGroup = new THREE.Group();
          const r = scaledDStirrup;

          // 4 sides of rectangular stirrup
          const sideXGeo = new THREE.CylinderGeometry(r, r, coreB, 8);
          const sideZGeo = new THREE.CylinderGeometry(r, r, coreH, 8);

          // Top & Bottom sides
          const top = new THREE.Mesh(sideXGeo, stirrupMat);
          top.rotation.z = Math.PI / 2;
          top.position.set(0, 0, halfH);
          ringGroup.add(top);

          const bottom = new THREE.Mesh(sideXGeo, stirrupMat);
          bottom.rotation.z = Math.PI / 2;
          bottom.position.set(0, 0, -halfH);
          ringGroup.add(bottom);

          // Left & Right sides
          const left = new THREE.Mesh(sideZGeo, stirrupMat);
          left.rotation.x = Math.PI / 2;
          left.position.set(-halfB, 0, 0);
          ringGroup.add(left);

          const right = new THREE.Mesh(sideZGeo, stirrupMat);
          right.rotation.x = Math.PI / 2;
          right.position.set(halfB, 0, 0);
          ringGroup.add(right);

          if (isVertical) {
            ringGroup.position.set(0, posAlongL, 0);
          } else {
            ringGroup.rotation.x = Math.PI / 2;
            ringGroup.position.set(0, 0, posAlongL);
          }
          group.add(ringGroup);
        }
      }

      scene.add(group);

      return () => {
        scene.remove(group);
        concreteGeo.dispose();
        barGeo.dispose();
        concreteMat.dispose();
        concreteEdgeMat.dispose();
        mainRebarMat.dispose();
        stirrupMat.dispose();
      };
    },
    [isVertical, scaledL, scaledB, scaledH, scaledC, scaledDMain, scaledDStirrup, nMain, includeStirrups, stirrupSpacing, scale]
  );

  return (
    <ThreeCanvasContainer
      title="Visual 3D Rangka Tulangan (SNI)"
      dimensionBadges={dimensionBadges}
      onSetupScene={setupScene}
    />
  );
};

