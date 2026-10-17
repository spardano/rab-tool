import React, { useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvasContainer } from './ThreeCanvasContainer';
import { parseNum } from '../RebarCalculator';
import { decimalId } from '@/shared/lib/format';

export interface Roof3DViewerProps {
  inputs: Record<string, any>;
}

export const Roof3DViewer: React.FC<Roof3DViewerProps> = ({ inputs }) => {
  const shape = inputs.shape || 'pelana';
  const P = Math.max(3, Math.min(30, parseNum(inputs.buildingLength) || 10.0));
  const L = Math.max(2, Math.min(25, parseNum(inputs.buildingWidth) || 7.0));
  const O = Math.max(0.2, Math.min(2.0, parseNum(inputs.overhang) || 0.8));
  const alphaDeg = Math.max(15, Math.min(60, parseNum(inputs.angleDeg) || 30));

  // Normalization scale factor to fit camera nicely
  const effLength = P + 2 * O;
  const effWidth = L + 2 * O;
  const maxDim = Math.max(effLength, effWidth);
  const scale = 5.5 / maxDim;

  const sP = P * scale;
  const sL = L * scale;
  const sO = O * scale;
  const sEffP = effLength * scale;
  const sEffL = effWidth * scale;

  // Wall height (e.g. 3.2m scaled)
  const sWallH = 3.2 * scale;

  // Ridge height based on pitch angle
  const alphaRad = (alphaDeg * Math.PI) / 180;
  const sRidgeH = (sEffL / 2) * Math.tan(alphaRad);

  const dimensionBadges = useMemo(
    () => [
      { label: 'Bentuk', value: shape === 'pelana' ? 'Pelana (Gable)' : shape === 'limasan' ? 'Perisai (Hip)' : 'Miring (Shed)' },
      { label: 'Denah', value: `${decimalId(P, 0, 1)}×${decimalId(L, 0, 1)} m` },
      { label: 'Overstek', value: `${decimalId(O, 0, 2)} m` },
      { label: 'Sudut', value: `${decimalId(alphaDeg, 0, 0)}°` },
    ],
    [shape, P, L, O, alphaDeg]
  );

  const setupScene = useCallback(
    (scene: THREE.Scene) => {
      const group = new THREE.Group();

      // Materials
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0, // Clean architectural off-white
        roughness: 0.8,
        metalness: 0.1,
      });

      const wallEdgeMat = new THREE.LineBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.6,
      });

      const roofMat = new THREE.MeshStandardMaterial({
        color: 0xb45309, // Terracotta roof tile color
        roughness: 0.5,
        metalness: 0.15,
        side: THREE.DoubleSide,
      });

      const roofEdgeMat = new THREE.LineBasicMaterial({
        color: 0xfef08a, // Soft warm highlight for roof ridges & edges
        linewidth: 2,
      });

      // 1. Building Base Walls (P x L x H)
      const wallGeo = new THREE.BoxGeometry(sP, sWallH, sL);
      const wallMesh = new THREE.Mesh(wallGeo, wallMat);
      wallMesh.position.y = sWallH / 2;
      const wallEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(wallGeo),
        wallEdgeMat
      );
      wallMesh.add(wallEdges);
      group.add(wallMesh);

      // 2. Parametric Roof Geometry
      const roofGeom = new THREE.BufferGeometry();
      const vertices: number[] = [];
      const yBase = sWallH;
      const yRidge = sWallH + sRidgeH;

      const halfEffP = sEffP / 2;
      const halfEffL = sEffL / 2;

      if (shape === 'pelana') {
        // Pelana (Gable Roof): 2 slopes + 2 triangular gable ends
        // Sloped Plane 1 (Right slope: z from 0 to halfEffL)
        vertices.push(
          -halfEffP, yRidge, 0,
          halfEffP, yRidge, 0,
          halfEffP, yBase, halfEffL,

          -halfEffP, yRidge, 0,
          halfEffP, yBase, halfEffL,
          -halfEffP, yBase, halfEffL
        );

        // Sloped Plane 2 (Left slope: z from 0 to -halfEffL)
        vertices.push(
          -halfEffP, yRidge, 0,
          halfEffP, yBase, -halfEffL,
          halfEffP, yRidge, 0,

          -halfEffP, yRidge, 0,
          -halfEffP, yBase, -halfEffL,
          halfEffP, yBase, -halfEffL
        );

        // Triangular Gable Ends (Front & Back)
        vertices.push(
          -sP / 2, yBase, -sL / 2,
          -sP / 2, yRidge, 0,
          -sP / 2, yBase, sL / 2,

          sP / 2, yBase, sL / 2,
          sP / 2, yRidge, 0,
          sP / 2, yBase, -sL / 2
        );
      } else if (shape === 'limasan') {
        // Limasan / Perisai (Hip Roof): 4 slopes meeting at shortened ridge
        const ridgeLength = Math.max(0.2, sEffP - sEffL);
        const halfRidge = ridgeLength / 2;

        // Long Slope 1 (+Z)
        vertices.push(
          -halfRidge, yRidge, 0,
          halfRidge, yRidge, 0,
          halfEffP, yBase, halfEffL,

          -halfRidge, yRidge, 0,
          halfEffP, yBase, halfEffL,
          -halfEffP, yBase, halfEffL
        );

        // Long Slope 2 (-Z)
        vertices.push(
          -halfRidge, yRidge, 0,
          halfEffP, yBase, -halfEffL,
          halfRidge, yRidge, 0,

          -halfRidge, yRidge, 0,
          -halfEffP, yBase, -halfEffL,
          halfEffP, yBase, -halfEffL
        );

        // Triangular Hip 1 (+X)
        vertices.push(
          halfRidge, yRidge, 0,
          halfEffP, yBase, -halfEffL,
          halfEffP, yBase, halfEffL
        );

        // Triangular Hip 2 (-X)
        vertices.push(
          -halfRidge, yRidge, 0,
          -halfEffP, yBase, halfEffL,
          -halfEffP, yBase, -halfEffL
        );
      } else {
        // Miring Tunggal (Shed / Mono-pitch): 1 continuous slope from -Z to +Z
        vertices.push(
          -halfEffP, yRidge, -halfEffL,
          halfEffP, yRidge, -halfEffL,
          halfEffP, yBase, halfEffL,

          -halfEffP, yRidge, -halfEffL,
          halfEffP, yBase, halfEffL,
          -halfEffP, yBase, halfEffL
        );
      }

      roofGeom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      roofGeom.computeVertexNormals();

      const roofMesh = new THREE.Mesh(roofGeom, roofMat);
      const roofEdges = new THREE.LineSegments(
        new THREE.WireframeGeometry(roofGeom),
        roofEdgeMat
      );
      group.add(roofMesh);
      group.add(roofEdges);

      scene.add(group);

      return () => {
        scene.remove(group);
        wallGeo.dispose();
        roofGeom.dispose();
        wallMat.dispose();
        wallEdgeMat.dispose();
        roofMat.dispose();
        roofEdgeMat.dispose();
      };
    },
    [shape, sP, sL, sEffP, sEffL, sWallH, sRidgeH]
  );

  return (
    <ThreeCanvasContainer
      title="Visual 3D Rangka & Kemiringan Atap"
      dimensionBadges={dimensionBadges}
      onSetupScene={setupScene}
    />
  );
};

