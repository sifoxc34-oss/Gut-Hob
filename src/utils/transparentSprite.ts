const spriteCache = new Map<string, string>();

function isBackgroundPixel(r: number, g: number, b: number): boolean {
  const min = Math.min(r, g, b);
  const max = Math.max(r, g, b);
  // Strict near-pure-white exterior studio backdrop so white outfits/clouds stay intact inside outlines
  return min > 235 && max - min < 22;
}

export function getCachedTransparentSpriteUrl(src: string): string | undefined {
  if (!src) return undefined;
  if (src.startsWith('data:image/png')) return src;
  return spriteCache.get(src);
}

export async function getTransparentSpriteUrl(src: string): Promise<string> {
  if (!src) return src;
  if (src.startsWith('data:image/png')) return src;
  const cached = spriteCache.get(src);
  if (cached) return cached;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxH = 480;
        const scale = img.height > maxH ? maxH / img.height : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const visited = new Uint8Array(w * h);
        const cleared = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const pushIfBg = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          visited[idx] = 1;
          const p = idx * 4;
          if (isBackgroundPixel(data[p], data[p + 1], data[p + 2])) {
            queue[tail++] = idx;
          }
        };

        // Seed flood-fill from all 4 borders so inner whites (Gojo hair/teeth/shirt) stay intact
        for (let x = 0; x < w; x++) {
          pushIfBg(x, 0);
          pushIfBg(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          pushIfBg(0, y);
          pushIfBg(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          cleared[idx] = 1;
          data[idx * 4 + 3] = 0;

          const x = idx % w;
          const y = (idx - x) / w;
          pushIfBg(x + 1, y);
          pushIfBg(x - 1, y);
          pushIfBg(x, y + 1);
          pushIfBg(x, y - 1);
        }

        // Soft 1px anti-halo edge feathering
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (cleared[idx]) continue;
            const touchesCleared =
              cleared[idx - 1] ||
              cleared[idx + 1] ||
              cleared[idx - w] ||
              cleared[idx + w];
            if (!touchesCleared) continue;

            const p = idx * 4;
            const min = Math.min(data[p], data[p + 1], data[p + 2]);
            const max = Math.max(data[p], data[p + 1], data[p + 2]);
            if (min > 195 && max - min < 32) {
              data[p + 3] = Math.round(data[p + 3] * 0.35);
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        // Compute tight bounding box of non-transparent 3D character body so all mascots align cleanly
        let minX = w;
        let minY = h;
        let maxX = -1;
        let maxY = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const alpha = data[(y * w + x) * 4 + 3];
            if (alpha > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX > minX && maxY > minY) {
          const pad = 4;
          const cropX = Math.max(0, minX - pad);
          const cropY = Math.max(0, minY - pad);
          const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
          const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

          const trimmedCanvas = document.createElement('canvas');
          trimmedCanvas.width = cropW;
          trimmedCanvas.height = cropH;
          const tCtx = trimmedCanvas.getContext('2d');
          if (tCtx) {
            tCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
            const pngUrl = trimmedCanvas.toDataURL('image/png');
            spriteCache.set(src, pngUrl);
            resolve(pngUrl);
            return;
          }
        }

        const pngUrl = canvas.toDataURL('image/png');
        spriteCache.set(src, pngUrl);
        resolve(pngUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}
