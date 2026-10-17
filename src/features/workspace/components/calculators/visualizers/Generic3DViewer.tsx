import React, { useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvasContainer } from './ThreeCanvasContainer';
import { parseNum } from '../RebarCalculator';
import { decimalId } from '@/shared/lib/format';

export interface Generic3DViewerProps {
  inputs: Record<string, any>;
}

export const Generic3DViewer: React.FC<Generic3DViewerProps> = ({ inputs }) => {
  const preset = inputs.preset || 'box';

  const dimensionBadges = useMemo(() => {
    switch (preset) {
      case 'box':
        return [
          { label: 'Bentuk', value: 'Balok / Galian (m³)' },
          { label: 'P×L×T', value: `${inputs.boxP || '0'}×${inputs.boxL || '0'}×${inputs.boxT || '0'} m` },
          { label: 'Jml N', value: inputs.boxN || '1' },
        ];
      case 'area':
        return [
          { label: 'Bentuk', value: 'Luas Bidang (m²)' },
          { label: 'P×L', value: `${inputs.areaP || '0'}×${inputs.areaL || '0'} m` },
          { label: 'Jml N', value: inputs.areaN || '1' },
        ];
      case 'cylinder':
        return [
          { label: 'Bentuk', value: 'Silinder (m³)' },
          { label: inputs.cylMode === 'radius' ? 'Jari-jari' : 'Diameter', value: `${inputs.cylD || '0'} m` },
          { label: 'Tinggi', value: `${inputs.cylT || '0'} m` },
        ];
      case 'trapezoid':
        return [
          { label: 'Bentuk', value: 'Trapesium (m³)' },
          { label: 'a & b', value: `${inputs.trapA || '0'} & ${inputs.trapB || '0'} m` },
          { label: 'T & P', value: `${inputs.trapT || '0'} & ${inputs.trapP || '0'} m` },
        ];
      default:
        return [
          { label: 'Bentuk', value: 'Segmen Linier (m\')' },
          { label: 'Segmen', value: `${inputs.segments?.length || 1} titik` },
        ];
    }
  }, [preset, inputs]);

  const setupScene = useCallback(
    (scene: THREE.Scene) => {
      const group = new THREE.Group();

      const geomMat = new THREE.MeshStandardMaterial({
        color: 0x0e7490, // Cyan/Teal
        roughness: 0.4,
        metalness: 0.2,
        transparent: true,
        opacity: 0.75,
      });

      const edgeMat = new THREE.LineBasicMaterial({
        color: 0x67e8f9,
        linewidth: 2,
      });

      if (preset === 'cylinder') {
        const dOrR = parseNum(inputs.cylD) || 0.6;
        const radius = inputs.cylMode === 'radius' ? dOrR : dOrR / 2;
        const height = parseNum(inputs.cylT) || 3.0;

        const maxDim = Math.max(radius * 2, height);
        const scale = 4.5 / (maxDim || 1);

        const sR = radius * scale;
        const sH = height * scale;

        const cylGeo = new THREE.CylinderGeometry(sR, sR, sH, 24);
        const mesh = new THREE.Mesh(cylGeo, geomMat);
        mesh.position.y = sH / 2;
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(cylGeo), edgeMat));
        group.add(mesh);
      } else if (preset === 'area') {
        const p = parseNum(inputs.areaP) || 8.0;
        const l = parseNum(inputs.areaL) || 5.0;
        const maxDim = Math.max(p, l);
        const scale = 5.0 / (maxDim || 1);

        const sP = p * scale;
        const sL = l * scale;
        const sT = 0.05; // Thin plane

        const areaGeo = new THREE.BoxGeometry(sP, sT, sL);
        const mesh = new THREE.Mesh(areaGeo, geomMat);
        mesh.position.y = sT / 2;
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(areaGeo), edgeMat));
        group.add(mesh);
      } else {
        // Box / Galian default
        const p = parseNum(inputs.boxP) || 5.0;
        const l = parseNum(inputs.boxL) || 3.0;
        const t = parseNum(inputs.boxT) || 1.5;

        const maxDim = Math.max(p, l, t);
        const scale = 4.8 / (maxDim || 1);

        const sP = p * scale;
        const sL = l * scale;
        const sT = t * scale;

        const boxGeo = new THREE.BoxGeometry(sP, sT, sL);
        const mesh = new THREE.Mesh(boxGeo, geomMat);
        mesh.position.y = sT / 2;
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), edgeMat));
        group.add(mesh);
      }

      scene.add(group);

      return () => {
        scene.remove(group);
        geomMat.dispose();
        edgeMat.dispose();
      };
    },
    [preset, inputs]
  );

  return (
    <ThreeCanvasContainer
      title="Visual 3D Geometri"
      dimensionBadges={dimensionBadges}
      onSetupScene={setupScene}
    />
  );
};

