#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SUPPORTED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.tiff', '.avif']);

const RETINA_2K_MIN_SOURCE_WIDTH = 2400;

/**
 * Architectural unsharp-mask tuned for fine mullions, travertine veins, and
 * isometric cutaway caps without introducing ringing or haloing.
 */
const ARCHITECTURAL_SHARPEN = {
  sigma: 0.5,
  m1: 0.6,
  m2: 1.2,
};

const TIERS = [
  {
    key: 'w960',
    suffix: '960w',
    width: 960,
    minSourceWidth: 0,
    webp: { qualities: [88, 84, 80], effort: 6, maxBytes: 180 * 1024 },
    avif: { qualities: [70, 64], effort: 5, maxBytes: 130 * 1024 },
  },
  {
    key: 'w1920',
    suffix: '1920w',
    width: 1920,
    minSourceWidth: 0,
    webp: { qualities: [90, 88, 84], effort: 6, maxBytes: 520 * 1024 },
    avif: { qualities: [72, 68, 62], effort: 5, maxBytes: 360 * 1024 },
  },
  {
    key: 'w2560',
    suffix: '2560w',
    width: 2560,
    minSourceWidth: RETINA_2K_MIN_SOURCE_WIDTH,
    webp: { qualities: [88, 85, 82], effort: 6, maxBytes: 820 * 1024 },
    avif: { qualities: [70, 66, 60], effort: 5, maxBytes: 580 * 1024 },
  },
];

function parseArgs(argv) {
  const args = {
    inputDir: 'assets-raw',
    outputDir: 'public/assets',
    dryRun: false,
    jsonSummary: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--input' && argv[i + 1]) {
      args.inputDir = argv[++i];
    } else if (token === '--output' && argv[i + 1]) {
      args.outputDir = argv[++i];
    } else if (token === '--dry-run') {
      args.dryRun = true;
    } else if (token === '--json') {
      args.jsonSummary = true;
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    }
  }
  return args;
}

async function collectImages(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectImages(fullPath)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTENSIONS.has(ext)) {
        files.push(fullPath);
      }
    }
  }
  return files.sort();
}

function createPreparedPipeline(inputPath, width) {
  return sharp(inputPath)
    .resize({
      width,
      fit: 'inside',
      kernel: sharp.kernel.lanczos3,
      withoutEnlargement: true,
    })
    .sharpen(ARCHITECTURAL_SHARPEN);
}

async function encodeWithinBudget(inputPath, width, format, codecCfg) {
  const { qualities, effort, maxBytes } = codecCfg;

  for (const quality of qualities) {
    const pipeline = createPreparedPipeline(inputPath, width);
    const encoded =
      format === 'avif'
        ? await pipeline
            .avif({ quality, effort, chromaSubsampling: '4:2:0' })
            .toBuffer({ resolveWithObject: true })
        : await pipeline
            .webp({ quality, effort, smartSubsample: true })
            .toBuffer({ resolveWithObject: true });

    if (encoded.data.byteLength <= maxBytes) {
      return {
        buffer: encoded.data,
        info: encoded.info,
        quality,
        withinBudget: true,
      };
    }
  }

  const lowestQuality = qualities[qualities.length - 1];
  const fallbackPipeline = createPreparedPipeline(inputPath, width);
  const fallback =
    format === 'avif'
      ? await fallbackPipeline
          .avif({ quality: lowestQuality, effort: Math.min(effort + 1, 9), chromaSubsampling: '4:2:0' })
          .toBuffer({ resolveWithObject: true })
      : await fallbackPipeline
          .webp({ quality: lowestQuality, effort: 6, smartSubsample: true })
          .toBuffer({ resolveWithObject: true });

  return {
    buffer: fallback.data,
    info: fallback.info,
    quality: lowestQuality,
    withinBudget: fallback.data.byteLength <= maxBytes,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Usage: node scripts/optimize-assets.mjs [--input assets-raw] [--output public/assets] [--dry-run] [--json]',
    );
    process.exit(0);
  }

  const inputRoot = path.resolve(process.cwd(), args.inputDir);
  const outputRoot = path.resolve(process.cwd(), args.outputDir);

  let sourceFiles;
  try {
    sourceFiles = await collectImages(inputRoot);
  } catch (err) {
    console.error(`Input directory not readable: ${inputRoot}`);
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }

  if (sourceFiles.length === 0) {
    console.error(`No source images found under ${inputRoot}`);
    process.exit(1);
  }

  let budgetFailures = 0;
  let totalOutputs = 0;
  const summary = [];

  for (const sourcePath of sourceFiles) {
    const relPath = path.relative(inputRoot, sourcePath);
    const parsed = path.parse(relPath);
    const targetSubdir = path.join(outputRoot, parsed.dir);
    const meta = await sharp(sourcePath).metadata();
    const sourceWidth = meta.width ?? 0;
    const sourceHeight = meta.height ?? 0;

    if (!args.dryRun) {
      await fs.mkdir(targetSubdir, { recursive: true });
    }

    const assetRecord = {
      source: relPath,
      intrinsicWidth: sourceWidth,
      intrinsicHeight: sourceHeight,
      outputs: {},
    };

    for (const tier of TIERS) {
      if (sourceWidth < tier.minSourceWidth) {
        continue;
      }

      for (const format of ['webp', 'avif']) {
        const codecCfg = tier[format];
        const outFile = path.join(targetSubdir, `${parsed.name}-${tier.suffix}.${format}`);
        const result = await encodeWithinBudget(sourcePath, tier.width, format, codecCfg);
        const kb = (result.buffer.byteLength / 1024).toFixed(1);
        const maxKb = (codecCfg.maxBytes / 1024).toFixed(0);
        const status = result.withinBudget ? 'PASS' : 'FAIL';

        if (!result.withinBudget) {
          budgetFailures += 1;
        }

        if (!args.dryRun) {
          await fs.writeFile(outFile, result.buffer);
        }

        totalOutputs += 1;
        assetRecord.outputs[`${tier.key}_${format}`] = {
          path: `/${path.relative(path.resolve(process.cwd(), 'public'), outFile).replace(/\\/g, '/')}`,
          width: result.info.width,
          height: result.info.height,
          bytes: result.buffer.byteLength,
          kb: Number(kb),
          quality: result.quality,
        };

        if (!args.jsonSummary) {
          console.log(
            `[${status}] ${path.relative(process.cwd(), outFile)} | ${result.info.width}x${result.info.height} | ${kb} KB / ${maxKb} KB | q=${result.quality}`,
          );
        }
      }
    }

    summary.push(assetRecord);
  }

  if (args.jsonSummary) {
    console.log(JSON.stringify(summary, null, 2));
  }

  if (budgetFailures > 0) {
    console.error(`\nAsset optimization failed: ${budgetFailures} output(s) exceeded byte budget.`);
    process.exit(1);
  }

  if (!args.jsonSummary) {
    console.log(
      `\nOptimized ${sourceFiles.length} source image(s) into ${totalOutputs} WebP+AVIF outputs (0 fake upscales).`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
