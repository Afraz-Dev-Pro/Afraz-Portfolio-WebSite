import * as THREE from 'three';

function canvasTexture(draw, colorSpace = THREE.SRGBColorSpace) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  draw(context, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = colorSpace;
  texture.anisotropy = 8;
  return texture;
}

function lineTexture(background, line, spacing, horizontal = false, colorSpace = THREE.SRGBColorSpace) {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    for (let offset = 0; offset < width + height; offset += spacing) {
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(0, offset);
        ctx.lineTo(width, offset + 2);
      } else {
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset + 1, height);
      }
      ctx.stroke();
    }
  }, colorSpace);
}

function pcbTexture() {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = '#10271D';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#9A6A28';
    ctx.lineWidth = 3;
    for (let y = 24; y < height; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(110, y);
      ctx.lineTo(150, y + 36);
      ctx.lineTo(310, y + 36);
      ctx.lineTo(350, y + 2);
      ctx.lineTo(width, y + 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#D7AE55';
    for (let x = 20; x < width; x += 64) {
      for (let y = 20; y < height; y += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#D7AE55';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('AFRAZ.SYS  /  PCB REV 04', 24, height - 22);
  });
}

function labelTexture(label) {
  return canvasTexture((ctx, width, height) => {
    ctx.fillStyle = '#111316';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#D8DDE3';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, width - 10, height - 10);
    ctx.fillStyle = '#E2E8F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 48px monospace';
    ctx.fillText(label, width / 2, height / 2);
  });
}

export function createPbrTextureSet() {
  const aluminum = lineTexture('#73777C', 'rgba(235,240,245,.12)', 3, true);
  const pcb = pcbTexture();
  const carbon = canvasTexture((ctx, width, height) => {
    ctx.fillStyle = '#17191B';
    ctx.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 8) {
      for (let x = 0; x < width; x += 8) {
        ctx.fillStyle = (x / 8 + y / 8) % 2 ? '#282B2E' : '#101214';
        ctx.fillRect(x, y, 7, 7);
      }
    }
  });
  return {
    aluminum,
    pcb,
    carbon,
    labels: {
      gpu: labelTexture('RTX 4050'),
      cpu: labelTexture('CORE ARCH'),
      ram: labelTexture('DDR5'),
      nvme: labelTexture('NVMe GEN4'),
    },
    roughness: lineTexture('#CFCFCF', '#A8A8A8', 5, true, THREE.NoColorSpace),
    bump: lineTexture('#808080', '#A0A0A0', 4, false, THREE.NoColorSpace),
    emissive: canvasTexture((ctx, width, height) => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#12482A';
      ctx.lineWidth = 2;
      for (let y = 20; y < height; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }),
  };
}

export function disposePbrTextureSet(textureSet) {
  Object.values(textureSet ?? {}).forEach((value) => {
    if (value?.isTexture) value.dispose();
    else if (value && typeof value === 'object') {
      Object.values(value).forEach((texture) => texture?.dispose?.());
    }
  });
}
