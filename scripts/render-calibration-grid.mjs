#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const WIDTH = 1600;
const HEIGHT = 900;
const MINOR_STEP = 50;
const MAJOR_STEP = 200;

function parseArgs(argv) {
  const args = {
    inputDir: 'public/assets',
    outputDir: 'output/calibration',
    singleFile: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--input' && argv[i + 1]) {
      args.inputDir = argv[++i];
    } else if (token === '--output' && argv[i + 1]) {
      args.outputDir = argv[++i];
    } else if (token === '--file' && argv[i + 1]) {
      args.singleFile = argv[++i];
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    }
  }
  return args;
}

function buildGridSvg() {
  const lines = [];
  const labels = [];

  for (let x = 0; x <= WIDTH; x += MINOR_STEP) {
    const isMajor = x % MAJOR_STEP === 0;
    const stroke = isMajor ? 'rgba(197, 168, 128, 0.72)' : 'rgba(245, 242, 235, 0.22)';
    const strokeWidth = isMajor ? 1.5 : 0.75;
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${HEIGHT}" stroke="${stroke}" stroke-width="${strokeWidth}" />`);
  }

  for (let y = 0; y <= HEIGHT; y += MINOR_STEP) {
    const isMajor = y % MAJOR_STEP === 0;
    const stroke = isMajor ? 'rgba(197, 168, 128, 0.72)' : 'rgba(245, 242, 235, 0.22)';
    const strokeWidth = isMajor ? 1.5 : 0.75;
    lines.push(`<line x1="0" y1="${y}" x2="${WIDTH}" y2="${y}" stroke="${stroke}" stroke-width="${strokeWidth}" />`);
  }

  // Center safe-zone marker for tower calibration (x: 520..1080)
  lines.push(
    `<rect x="520" y="0" width="560" height="${HEIGHT}" fill="none" stroke="rgba(110, 143, 120, 0.65)" stroke-width="2" stroke-dasharray="10 6" />`,
  );

  for (let x = MAJOR_STEP; x < WIDTH; x += MAJOR_STEP) {
    for (let y = MAJOR_STEP; y < HEIGHT; y += MAJOR_STEP) {
      labels.push(
        `<g transform="translate(${x + 4}, ${y - 6})">
          <rect x="-2" y="-12" width="66" height="15" rx="2" fill="rgba(18, 18, 17, 0.82)" />
          <text x="2" y="0" font-family="monospace" font-size="11" fill="#F5F2EB">${x},${y}</text>
        </g>`,
      );
    }
  }

  for (let x = 100; x < WIDTH; x += 100) {
    labels.push(
      `<text x="${x + 3}" y="14" font-family="monospace" font-size="11" fill="#C5A880">${x}</text>`,
    );
  }
  for (let y = 100; y < HEIGHT; y += 100) {
    labels.push(
      `<text x="4" y="${y - 4}" font-family="monospace" font-size="11" fill="#C5A880">${y}</text>`,
    );
  }

  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
      ${lines.join('\n')}
      ${labels.join('\n')}
    </svg>`,
  );
}

async function collectTargetImages(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectTargetImages(fullPath)));
    } else if (entry.isFile() && /-1920w\.webp$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files.sort();
}

async function renderGridOnImage(sourcePath, outputPath, gridSvg) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await sharp(sourcePath)
    .resize(WIDTH, HEIGHT, { fit: 'cover' })
    .composite([{ input: gridSvg, top: 0, left: 0 }])
    .png()
    .toFile(outputPath);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Usage: node scripts/render-calibration-grid.mjs [--input public/assets] [--output output/calibration] [--file <image>]',
    );
    process.exit(0);
  }

  const gridSvg = buildGridSvg();
  const outputRoot = path.resolve(process.cwd(), args.outputDir);

  if (args.singleFile) {
    const sourcePath = path.resolve(process.cwd(), args.singleFile);
    const outName = `${path.parse(sourcePath).name}-grid.png`;
    const outPath = path.join(outputRoot, outName);
    await renderGridOnImage(sourcePath, outPath, gridSvg);
    console.log(`Rendered calibration grid: ${path.relative(process.cwd(), outPath)}`);
    return;
  }

  const inputRoot = path.resolve(process.cwd(), args.inputDir);
  const files = await collectTargetImages(inputRoot);

  if (files.length === 0) {
    console.error(`No *-1920w.webp images found under ${inputRoot}`);
    process.exit(1);
  }

  for (const file of files) {
    const rel = path.relative(inputRoot, file);
    const parsed = path.parse(rel);
    const outPath = path.join(outputRoot, parsed.dir, `${parsed.name}-grid.png`);
    await renderGridOnImage(file, outPath, gridSvg);
    console.log(`Rendered calibration grid: ${path.relative(process.cwd(), outPath)}`);
  }

  console.log(`\nGenerated ${files.length} calibration grid image(s) at ${WIDTH}x${HEIGHT}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
