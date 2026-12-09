import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { Matrix4, Quaternion, Vector3 } from 'three';

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['public/models/gaming-laptop-exploded.glb'];

function nodeMatrix(node) {
  if (node.matrix) return new Matrix4().fromArray(node.matrix);
  const position = new Vector3(...(node.translation ?? [0, 0, 0]));
  const rotation = new Quaternion(...(node.rotation ?? [0, 0, 0, 1]));
  const scale = new Vector3(...(node.scale ?? [1, 1, 1]));
  return new Matrix4().compose(position, rotation, scale);
}

function parseGlb(buffer) {
  if (buffer.toString('utf8', 0, 4) !== 'glTF') throw new Error('Invalid GLB header');
  const version = buffer.readUInt32LE(4);
  if (version !== 2 || buffer.readUInt32LE(8) !== buffer.length) throw new Error('Invalid GLB v2 length');
  let offset = 12;
  let document;
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    offset += 8;
    if (type === 0x4e4f534a) {
      document = JSON.parse(buffer.toString('utf8', offset, offset + length).trim());
      break;
    }
    offset += length;
  }
  if (!document) throw new Error('GLB JSON chunk is missing');
  return document;
}

function inspectBounds(document) {
  const nodes = document.nodes ?? [];
  const scenes = document.scenes ?? [];
  const roots = scenes[document.scene ?? 0]?.nodes ?? nodes.map((_, index) => index).filter((index) => !nodes.some((node) => node.children?.includes(index)));
  const bounds = { min: new Vector3(Infinity, Infinity, Infinity), max: new Vector3(-Infinity, -Infinity, -Infinity) };
  const namedMeshes = [];

  function visit(index, parentMatrix) {
    const node = nodes[index];
    if (!node) return;
    const matrix = parentMatrix.clone().multiply(nodeMatrix(node));
    if (node.mesh !== undefined) {
      const nodeBounds = { min: new Vector3(Infinity, Infinity, Infinity), max: new Vector3(-Infinity, -Infinity, -Infinity) };
      const materialNames = new Set();
      for (const primitive of document.meshes?.[node.mesh]?.primitives ?? []) {
        const material = document.materials?.[primitive.material];
        if (material) materialNames.add(material.name || `material_${primitive.material}`);
        const accessor = document.accessors?.[primitive.attributes?.POSITION];
        if (!accessor?.min || !accessor?.max) continue;
        for (const x of [accessor.min[0], accessor.max[0]]) {
          for (const y of [accessor.min[1], accessor.max[1]]) {
            for (const z of [accessor.min[2], accessor.max[2]]) {
              const point = new Vector3(x, y, z).applyMatrix4(matrix);
              bounds.min.min(point);
              bounds.max.max(point);
              nodeBounds.min.min(point);
              nodeBounds.max.max(point);
            }
          }
        }
      }
      namedMeshes.push({
        node: node.name ?? `node_${index}`,
        mesh: node.mesh,
        materials: [...materialNames],
        bounds: Number.isFinite(nodeBounds.min.x) ? {
          min: nodeBounds.min.toArray().map((value) => +value.toFixed(3)),
          max: nodeBounds.max.toArray().map((value) => +value.toFixed(3)),
          size: nodeBounds.max.clone().sub(nodeBounds.min).toArray().map((value) => +value.toFixed(3)),
        } : null,
      });
    }
    (node.children ?? []).forEach((child) => visit(child, matrix));
  }
  roots.forEach((root) => visit(root, new Matrix4()));
  const hasBounds = Number.isFinite(bounds.min.x);
  return {
    bounds: hasBounds ? { min: bounds.min.toArray().map((value) => +value.toFixed(4)), max: bounds.max.toArray().map((value) => +value.toFixed(4)), size: bounds.max.clone().sub(bounds.min).toArray().map((value) => +value.toFixed(4)) } : null,
    namedMeshes,
  };
}

for (const file of files) {
  const resolved = path.resolve(file);
  const info = await stat(resolved).catch(() => null);
  if (!info) {
    console.error(`MISSING ${file}`);
    process.exitCode = 1;
    continue;
  }
  try {
    const document = parseGlb(await readFile(resolved));
    const { bounds, namedMeshes } = inspectBounds(document);
    console.log(`\n${file} — ${(info.size / 1024 / 1024).toFixed(2)} MiB`);
    console.log(`Nodes: ${(document.nodes ?? []).map((node) => node.name).filter(Boolean).join(', ') || '(unnamed)'}`);
    console.log(`Meshes: ${namedMeshes.map(({ node, materials, bounds }) => `${node} [${materials.join('|') || 'no material'}] ${JSON.stringify(bounds)}`).join('\n  ') || '(none)'}`);
    console.log(`Materials: ${(document.materials ?? []).map((material) => material.name || '(unnamed)').join(', ') || '(none)'}`);
    console.log(`World bounds: ${JSON.stringify(bounds)}`);
    console.log(`Extensions: ${(document.extensionsUsed ?? []).join(', ') || '(none)'}`);
  } catch (error) {
    console.error(`INVALID ${file}: ${error.message}`);
    process.exitCode = 1;
  }
}
