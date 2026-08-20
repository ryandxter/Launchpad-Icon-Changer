import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  ExportService,
  createIcnsBinary,
  dataUrlToUint8Array,
  generateMultiResolutionPngs,
  ICNS_TIERS,
} from '@/services/exportService';

describe('ExportService & Binary .icns Generator', () => {
  let mockCanvas: HTMLCanvasElement;

  beforeEach(() => {
    mockCanvas = document.createElement('canvas');
    mockCanvas.width = 1024;
    mockCanvas.height = 1024;
    const ctx = mockCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#8B5CF6';
      ctx.fillRect(0, 0, 1024, 1024);
    }
  });

  it('should convert data URL to Uint8Array', () => {
    const dataUrl = 'data:image/png;base64,aGVsbG8=';
    const bytes = dataUrlToUint8Array(dataUrl);
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBe(5); // 'hello' length
  });

  it('should generate a valid pure binary .icns package with correct header and chunks', async () => {
    const icnsBlob = await createIcnsBinary(mockCanvas);
    expect(icnsBlob).toBeInstanceOf(Blob);
    expect(icnsBlob.type).toBe('image/x-icns');

    const buffer = await icnsBlob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);

    // 1. Verify 4-byte ASCII header 'icns' (0x69, 0x63, 0x6e, 0x73)
    expect(bytes[0]).toBe(0x69); // 'i'
    expect(bytes[1]).toBe(0x63); // 'c'
    expect(bytes[2]).toBe(0x6e); // 'n'
    expect(bytes[3]).toBe(0x73); // 's'

    // 2. Verify total file length header matches buffer byte length
    const totalLength = view.getUint32(4, false);
    expect(totalLength).toBe(buffer.byteLength);

    // 3. Verify OSType chunks are present
    let offset = 8;
    for (const tier of ICNS_TIERS) {
      let osType = '';
      for (let i = 0; i < 4; i++) {
        osType += String.fromCharCode(bytes[offset + i]!);
      }
      expect(osType).toBe(tier.osType);

      const chunkLength = view.getUint32(offset + 4, false);
      expect(chunkLength).toBeGreaterThanOrEqual(8);
      offset += chunkLength;
    }
    expect(offset).toBe(totalLength);
  });

  it('should generate all 7 standard Apple PNG resolutions (16 to 1024px)', async () => {
    const pngs = await generateMultiResolutionPngs(mockCanvas);
    const expectedSizes = [16, 32, 64, 128, 256, 512, 1024];

    for (const size of expectedSizes) {
      expect(pngs[size]).toBeDefined();
      expect(typeof pngs[size]).toBe('string');
    }
  });

  it('should handle copyFilesToClipboard with empty array', async () => {
    const res = await ExportService.copyFilesToClipboard([]);
    expect(res).toBe(false);
  });

  it('should trigger PNG downloads without error', () => {
    expect(() => ExportService.downloadCanvasPng(mockCanvas, 'test.png')).not.toThrow();
    expect(() => ExportService.downloadScaledCanvasPng(mockCanvas, 128, 'test-128.png')).not.toThrow();
  });
});
