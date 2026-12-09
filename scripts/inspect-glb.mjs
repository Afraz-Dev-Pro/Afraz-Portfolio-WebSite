import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const file = path.resolve('public/models/gaming-laptop-exploded.glb');
const info = await stat(file).catch(() => null);
if (!info) {
  console.error(`No GLB found at ${file}`);
  process.exitCode = 1;
} else {
  const bytes = await readFile(file);
  if (bytes.toString('utf8', 0, 4) !== 'glTF') throw new Error('File does not have a valid glTF binary header.');
  const version = bytes.readUInt32LE(4);
  const declaredLength = bytes.readUInt32LE(8);
  if (version !== 2 || declaredLength !== bytes.length) throw new Error(`Invalid GLB v${version} length: header ${declaredLength}, actual ${bytes.length}.`);
  const jsonLength = bytes.readUInt32LE(12);
  const jsonType = bytes.readUInt32LE(16);
  if (jsonType !== 0x4e4f534a) throw new Error('GLB JSON chunk is missing.');
  const document = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength).trim());
  const names = (document.nodes ?? []).map((node) => node.name).filter(Boolean);
  const required = ['Lid_Screen', 'Screen_Plane', 'Keyboard_Deck', 'Motherboard_Core', 'GPU_RTX_4050', 'CPU_Chip', 'RAM_Modules', 'NVMe_Drives', 'Cooling_Pipes', 'Bottom_Chassis'];
  const missing = required.filter((name) => !names.includes(name));
  const mb = (info.size / 1024 / 1024).toFixed(2);
  console.log(`GLB v${version}: ${mb} MB, ${names.length} named nodes`);
  console.log(`Nodes: ${names.join(', ') || '(none)'}`);
  if (missing.length) console.warn(`Expected model nodes not found: ${missing.join(', ')}`);
}
