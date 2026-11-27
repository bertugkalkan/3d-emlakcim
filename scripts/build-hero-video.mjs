#!/usr/bin/env node
/**
 * Vespera Bosphorus v3 — Reproducible Living Video Hero Build Pipeline
 *
 * Modes:
 * - `--local-water` (Path B, 0 external APIs): Synthesizes a mathematically seamless
 *   8.0s (192-frame @ 24fps, `theta = 2π * f / 192`) Beaufort-1 Bosphorus capillary wave
 *   + 2700K Fresnel reflection shimmer strictly below `waterlineY` (default: 1006px in 1080p)
 *   while keeping rows `0..waterlineY-1` (7-story tower, VESPERA lobby, promenade, railings,
 *   and stone quay masonry) 100% bit-exact static (`SSIM = 1.0000`, `0.00px` polygon drift).
 * - `--input <source.mp4>` or `--generate` (Path A, Gemini Omni 1.2 Flash): Verifies building
 *   facade ROI SSIM (>= 0.985) and composites upper facade lock mask if needed.
 *
 * Outputs 4 silent `+faststart` streams into `public/assets/tower/` within V3 byte budgets:
 *   - tower-hero-1080p.webm (<= 2.5 MB) & tower-hero-1080p.mp4 (<= 3.5 MB)
 *   - tower-hero-720p.webm  (<= 1.2 MB) & tower-hero-720p.mp4  (<= 1.6 MB)
 */
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';

const execFileAsync = promisify(execFile);

const FRAME_W = 1920;
const FRAME_H = 1080;

const DEFAULTS = {
  heroImage: 'assets-raw/tower/tower-hero.jpg',
  keyframeOut: 'assets-raw/tower/tower-keyframe-1080p.png',
  inputVideo: 'assets-raw/video/tower-hero-source.mp4',
  outputDir: 'public/assets/tower',
  manifestPath: 'public/data/vespera-bosphorus.v1.json',
  ssimThreshold: 0.985,
  maskY: 760,
  featherPx: 40,
  waterlineY: 1006,
  waterFeatherPx: 6,
  durationSec: 8,
  fps: 24,
  localWater: false,
  generate: false,
  keyframeOnly: false,
  enableManifest: false,
  dryRun: false,
  help: false,
};

const VIDEO_BUDGETS = {
  desktopWebm: Math.round(2.5 * 1024 * 1024),
  desktopMp4: Math.round(3.5 * 1024 * 1024),
  mobileWebm: Math.round(1.2 * 1024 * 1024),
  mobileMp4: Math.round(1.6 * 1024 * 1024),
};

const OMNI_FLASH_PROMPT =
  'Locked-off architectural tripod shot at twilight, zero camera movement, zero pan, zero zoom. ' +
  'Subtle micro-motion ONLY: tiny pedestrians strolling slowly along the foreground stone Bebek ' +
  'promenade, gentle dark Bosphorus water ripples reflecting warm 2700K bollard lights at the ' +
  'bottom edge, and faint soft breeze in foreground pine and cypress foliage. The 7-story ' +
  'travertine and glass VESPERA building facade, balcony slabs, VESPERA sign, surrounding hills, ' +
  'and horizon remain 100% rigid and stationary.';

function parseArgs(argv) {
  const args = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--hero' && argv[i + 1]) args.heroImage = argv[++i];
    else if (token === '--keyframe' && argv[i + 1]) args.keyframeOut = argv[++i];
    else if (token === '--input' && argv[i + 1]) args.inputVideo = argv[++i];
    else if (token === '--output-dir' && argv[i + 1]) args.outputDir = argv[++i];
    else if (token === '--manifest' && argv[i + 1]) args.manifestPath = argv[++i];
    else if (token === '--ssim-threshold' && argv[i + 1]) args.ssimThreshold = Number(argv[++i]);
    else if (token === '--mask-y' && argv[i + 1]) args.maskY = Number(argv[++i]);
    else if (token === '--waterline-y' && argv[i + 1]) args.waterlineY = Number(argv[++i]);
    else if (token === '--duration' && argv[i + 1]) args.durationSec = Number(argv[++i]);
    else if (token === '--local-water') args.localWater = true;
    else if (token === '--generate') args.generate = true;
    else if (token === '--keyframe-only') args.keyframeOnly = true;
    else if (token === '--enable-manifest') args.enableManifest = true;
    else if (token === '--dry-run') args.dryRun = true;
    else if (token === '--help' || token === '-h') args.help = true;
  }
  return args;
}

function printHelp() {
  console.log(`Usage: node scripts/build-hero-video.mjs [options]

Options:
  --local-water             Synthesize 100% local seamless 8s Bosphorus water & 2700K reflection loop
  --waterline-y <px>        Exact 1080p waterline row where water meets quay (default: ${DEFAULTS.waterlineY})
  --hero <path>             Source hero still (default: ${DEFAULTS.heroImage})
  --keyframe <path>         Normalized 1920x1080 PNG output (default: ${DEFAULTS.keyframeOut})
  --input <path>            Source generated MP4 video (default: ${DEFAULTS.inputVideo})
  --output-dir <dir>        Encoded web outputs dir (default: ${DEFAULTS.outputDir})
  --manifest <path>         Manifest JSON path (default: ${DEFAULTS.manifestPath})
  --ssim-threshold <num>    Building facade SSIM threshold (default: ${DEFAULTS.ssimThreshold})
  --mask-y <px>             Upper facade lock Y in 1080p pixels (default: ${DEFAULTS.maskY})
  --duration <sec>          Loop duration in seconds (default: ${DEFAULTS.durationSec})
  --generate                Invoke gemini-omni-1.2-flash generate_video.py before encoding
  --keyframe-only           Only build the 1920x1080 Lanczos keyframe PNG and exit
  --enable-manifest         Flip exteriorStage.ambientVideo.enabled = true after verified build
  --dry-run                 Print commands and budgets without writing encoded video files
  -h, --help                Show this help text
`);
}

async function runCmd(bin, cmdArgs, dryRun = false) {
  if (dryRun) {
    console.log(`[dry-run] ${bin} ${cmdArgs.map((a) => (a.includes(' ') ? `"${a}"` : a)).join(' ')}`);
    return { stdout: '', stderr: '' };
  }
  return execFileAsync(bin, cmdArgs, { maxBuffer: 20 * 1024 * 1024 });
}

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function generateNormalizedKeyframe(heroAbs, keyframeAbs, dryRun) {
  await fs.mkdir(path.dirname(keyframeAbs), { recursive: true });
  await runCmd(
    'ffmpeg',
    [
      '-y',
      '-i',
      heroAbs,
      '-vf',
      `scale=${FRAME_W}:${FRAME_H}:flags=lanczos`,
      '-frames:v',
      '1',
      keyframeAbs,
    ],
    dryRun,
  );
  console.log(`[OK] Keyframe ready: ${path.relative(process.cwd(), keyframeAbs)} (${FRAME_W}x${FRAME_H})`);
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Generates a mathematically periodic (zero-seam, `theta = 2π * frame / totalFrames`)
 * Beaufort-1 Bosphorus water ripple + 2700K Fresnel shimmer video strictly below
 * `waterlineY`, leaving rows `0..waterlineY-1` 100% bit-exact static.
 */
async function synthesizeLocalBosphorusWaterVideo({
  keyframeAbs,
  sourceAbs,
  waterlineY,
  waterFeatherPx,
  durationSec,
  fps,
  dryRun,
}) {
  const totalFrames = Math.round(durationSec * fps);
  if (dryRun) {
    console.log(
      `[dry-run] Synthesizing local Bosphorus water loop (${FRAME_W}x${FRAME_H}, ${totalFrames} frames @ ${fps}fps, waterlineY=${waterlineY}px) -> ${sourceAbs}`,
    );
    return;
  }

  await fs.mkdir(path.dirname(sourceAbs), { recursive: true });

  const { data: baseRgb, info } = await sharp(keyframeAbs)
    .resize(FRAME_W, FRAME_H, { fit: 'fill', kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (info.width !== FRAME_W || info.height !== FRAME_H || info.channels !== 3) {
    throw new Error(`Unexpected keyframe raw dimensions: ${info.width}x${info.height}x${info.channels}`);
  }

  const waterHeight = FRAME_H - waterlineY;
  if (waterHeight <= 4) {
    throw new Error(`Invalid waterlineY=${waterlineY} for ${FRAME_H}px frame height.`);
  }

  // Precompute per-row perspective, soft quay mask, and foreshortened wave phase coordinate
  const rowMask = new Float32Array(waterHeight);
  const rowPersp = new Float32Array(waterHeight);
  const rowYWarp = new Float32Array(waterHeight);

  for (let wy = 0; wy < waterHeight; wy += 1) {
    const u = wy / Math.max(1, waterHeight - 1);
    rowMask[wy] = smoothstep(0, waterFeatherPx, wy);
    rowPersp[wy] = 0.44 + 0.56 * Math.pow(u, 0.72);
    rowYWarp[wy] = Math.pow(u + 0.06, 0.65) * 48;
  }

  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-y',
      '-f',
      'rawvideo',
      '-vcodec',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      '-s',
      `${FRAME_W}x${FRAME_H}`,
      '-r',
      String(fps),
      '-i',
      'pipe:0',
      '-c:v',
      'libx264',
      '-crf',
      '14',
      '-preset',
      'fast',
      '-pix_fmt',
      'yuv420p',
      '-an',
      sourceAbs,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );

  let ffmpegStderr = '';
  ffmpeg.stderr.on('data', (chunk) => {
    ffmpegStderr += chunk.toString();
  });

  const ffmpegDone = new Promise((resolve, reject) => {
    ffmpeg.on('error', reject);
    ffmpeg.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg local-water encode failed (exit ${code}):\n${ffmpegStderr.slice(-1200)}`));
    });
  });

  // Reusable frame buffer: top `0..waterlineY-1` rows stay 100% bit-exact identical every frame
  const frameBuf = Buffer.from(baseRgb);
  const maxX = FRAME_W - 1;
  const maxY = FRAME_H - 1;
  const minWaterSrcY = waterlineY;

  for (let frame = 0; frame < totalFrames; frame += 1) {
    const theta = (2 * Math.PI * frame) / totalFrames;
    const t1 = theta;
    const t2 = 2 * theta;
    const t3 = 3 * theta;
    const t4 = 4 * theta;

    for (let wy = 0; wy < waterHeight; wy += 1) {
      const y = waterlineY + wy;
      const mask = rowMask[wy];
      const persp = rowPersp[wy];
      const yWarp = rowYWarp[wy];
      const amp = mask * persp;
      const rowOffset = y * FRAME_W * 3;

      for (let x = 0; x < FRAME_W; x += 1) {
        // Multi-harmonic Beaufort-1 capillary waves (integer temporal harmonics -> exact 0-seam loop)
        const w1 = Math.sin(0.022 * x + 1.35 * yWarp - t2);
        const w2 = Math.sin(-0.037 * x + 2.1 * yWarp - t3 + 1.1);
        const w3 = Math.sin(0.061 * x - 1.75 * yWarp + t4 + 2.4);
        const w4 = Math.sin(0.011 * x + 0.85 * yWarp - t1 + 0.6);

        const dx = amp * (2.6 * w1 + 1.6 * w2 + 0.8 * w3 + 1.1 * w4);
        const dy =
          amp *
          (0.9 * Math.cos(0.029 * x + 1.85 * yWarp - t2) +
            0.55 * Math.sin(-0.044 * x + 2.4 * yWarp - t3 + 0.7) +
            0.35 * w4);

        const sx = clamp(x + dx, 0, maxX);
        const sy = clamp(y + dy, minWaterSrcY, maxY);

        const x0 = sx | 0;
        const y0 = sy | 0;
        const x1 = x0 < maxX ? x0 + 1 : maxX;
        const y1 = y0 < maxY ? y0 + 1 : maxY;
        const fx = sx - x0;
        const fy = sy - y0;
        const fx1 = 1 - fx;
        const fy1 = 1 - fy;

        const w00 = fx1 * fy1;
        const w10 = fx * fy1;
        const w01 = fx1 * fy;
        const w11 = fx * fy;

        const i00 = (y0 * FRAME_W + x0) * 3;
        const i10 = (y0 * FRAME_W + x1) * 3;
        const i01 = (y1 * FRAME_W + x0) * 3;
        const i11 = (y1 * FRAME_W + x1) * 3;

        let r = baseRgb[i00] * w00 + baseRgb[i10] * w10 + baseRgb[i01] * w01 + baseRgb[i11] * w11;
        let g =
          baseRgb[i00 + 1] * w00 +
          baseRgb[i10 + 1] * w10 +
          baseRgb[i01 + 1] * w01 +
          baseRgb[i11 + 1] * w11;
        let b =
          baseRgb[i00 + 2] * w00 +
          baseRgb[i10 + 2] * w10 +
          baseRgb[i01 + 2] * w01 +
          baseRgb[i11 + 2] * w11;

        // Subtle Fresnel luminance modulation (±5.5% on warm 2700K bollard glints, ±1.8% on dark water)
        const warmth = clamp((r - b) / 60, 0, 1) * clamp(r / 110, 0, 1);
        const shimmer =
          0.55 * Math.sin(0.053 * x + 2.9 * yWarp - t3 + 0.4) +
          0.45 * Math.cos(-0.041 * x + 3.4 * yWarp + t4 + 1.9);
        const gain = 1 + mask * (0.018 * w1 + 0.055 * warmth * shimmer);

        r = clamp(Math.round(r * gain), 0, 255);
        g = clamp(Math.round(g * gain), 0, 255);
        b = clamp(Math.round(b * gain), 0, 255);

        const outIdx = rowOffset + x * 3;
        frameBuf[outIdx] = r;
        frameBuf[outIdx + 1] = g;
        frameBuf[outIdx + 2] = b;
      }
    }

    if (!ffmpeg.stdin.write(frameBuf)) {
      await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve));
    }
  }

  ffmpeg.stdin.end();
  await ffmpegDone;
  console.log(
    `[OK] Local Bosphorus water loop synthesized: ${path.relative(process.cwd(), sourceAbs)} (${totalFrames} frames @ ${fps}fps, waterlineY=${waterlineY}px)`,
  );
}

async function generateSourceViaOmniFlash(keyframeAbs, sourceAbs, durationSec, dryRun) {
  const scriptPath = path.join(
    os.homedir(),
    '.gemini/config/plugins/gemini-api/skills/gemini-omni-flash-api/scripts/video/generate_video.py',
  );
  if (!dryRun && !(await fileExists(scriptPath))) {
    throw new Error(`Gemini Omni Flash generator script not found at ${scriptPath}`);
  }
  await fs.mkdir(path.dirname(sourceAbs), { recursive: true });
  await runCmd(
    'python3',
    [
      scriptPath,
      OMNI_FLASH_PROMPT,
      '--first-frame',
      keyframeAbs,
      '--last-frame',
      keyframeAbs,
      '--aspect-ratio',
      '16:9',
      '--resolution',
      '1080p',
      '--duration',
      String(durationSec),
      '--strip-audio',
      '--output',
      sourceAbs,
    ],
    dryRun,
  );
}

/**
 * Evaluates structural similarity (SSIM) over the 7-story building facade ROI
 * (1600x900 coords x=420..1180, y=95..650 -> 1920x1080 coords 912x666 at 504:114).
 */
async function measureFacadeSsim(sourceAbs, keyframeAbs, dryRun) {
  if (dryRun) {
    console.log('[dry-run] Measuring facade ROI SSIM (crop=912:666:504:114)');
    return 1.0;
  }
  const { stderr } = await execFileAsync(
    'ffmpeg',
    [
      '-i',
      sourceAbs,
      '-loop',
      '1',
      '-framerate',
      '24',
      '-i',
      keyframeAbs,
      '-filter_complex',
      '[0:v]scale=1920:1080:flags=lanczos,crop=912:666:504:114[vid];' +
        '[1:v]crop=912:666:504:114[ref];' +
        '[vid][ref]ssim=shortest=1:eof_action=endall',
      '-f',
      'null',
      '-',
    ],
    { maxBuffer: 20 * 1024 * 1024 },
  );

  const match = stderr.match(/All:([0-9.]+)/);
  if (!match) {
    throw new Error('Could not parse SSIM score from ffmpeg stderr.');
  }
  return Number(match[1]);
}

function buildMasterFilterGraph({ useFacadeMask, maskY, featherPx, endFrame }) {
  const baseTrim = `scale=${FRAME_W}:${FRAME_H}:flags=lanczos,fps=24,trim=start_frame=0:end_frame=${endFrame},setpts=PTS-STARTPTS`;
  if (!useFacadeMask) {
    return `[0:v]${baseTrim}[vout]`;
  }
  const rampStart = Math.max(0, maskY - featherPx);
  const rampEnd = Math.min(FRAME_H, maskY + featherPx);
  const rampSpan = Math.max(1, rampEnd - rampStart);
  return (
    `[0:v]${baseTrim}[vid];` +
    `[1:v]format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':` +
    `a='if(lt(Y,${rampStart}),255,if(gt(Y,${rampEnd}),0,255*(${rampEnd}-Y)/${rampSpan}))'[mask];` +
    `[vid][mask]overlay=0:0:shortest=1,format=yuv420p[vout]`
  );
}

async function encodeAllStreams({ sourceAbs, keyframeAbs, outputDirAbs, useFacadeMask, args }) {
  await fs.mkdir(outputDirAbs, { recursive: true });
  // Local periodic water loop already generates exact 0..191 (192 frames); external dual-keyframe video trims duplicate 192nd frame
  const endFrame = args.localWater
    ? Math.round(args.durationSec * args.fps)
    : Math.max(1, args.durationSec * args.fps - 1);
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vespera-video-'));
  const master1080 = path.join(tmpDir, 'master-1080p.mp4');

  try {
    const filterGraph = buildMasterFilterGraph({
      useFacadeMask,
      maskY: args.maskY,
      featherPx: args.featherPx,
      endFrame,
    });

    const masterInputs = useFacadeMask
      ? ['-y', '-i', sourceAbs, '-loop', '1', '-i', keyframeAbs]
      : ['-y', '-i', sourceAbs];

    await runCmd(
      'ffmpeg',
      [
        ...masterInputs,
        '-filter_complex',
        filterGraph,
        '-map',
        '[vout]',
        '-c:v',
        'libx264',
        '-crf',
        '14',
        '-preset',
        'fast',
        '-pix_fmt',
        'yuv420p',
        '-an',
        master1080,
      ],
      args.dryRun,
    );

    const outDesktopWebm = path.join(outputDirAbs, 'tower-hero-1080p.webm');
    const outDesktopMp4 = path.join(outputDirAbs, 'tower-hero-1080p.mp4');
    const outMobileWebm = path.join(outputDirAbs, 'tower-hero-720p.webm');
    const outMobileMp4 = path.join(outputDirAbs, 'tower-hero-720p.mp4');

    // Desktop 1080p H.264 MP4 (Safari/iOS hardware decode)
    await runCmd(
      'ffmpeg',
      [
        '-y',
        '-i',
        master1080,
        '-c:v',
        'libx264',
        '-profile:v',
        'high',
        '-level',
        '4.1',
        '-preset',
        'slow',
        '-crf',
        '22',
        '-maxrate',
        '3.2M',
        '-bufsize',
        '6.4M',
        '-movflags',
        '+faststart',
        '-pix_fmt',
        'yuv420p',
        '-an',
        outDesktopMp4,
      ],
      args.dryRun,
    );

    // Desktop 1080p WebM VP9 (2-pass constrained-quality, 1 keyframe per 8s loop)
    const passLog1080 = path.join(tmpDir, 'vp9-1080');
    await runCmd(
      'ffmpeg',
      [
        '-y',
        '-i',
        master1080,
        '-c:v',
        'libvpx-vp9',
        '-b:v',
        '1400k',
        '-crf',
        '32',
        '-maxrate',
        '2000k',
        '-bufsize',
        '4000k',
        '-deadline',
        'good',
        '-cpu-used',
        '2',
        '-row-mt',
        '1',
        '-auto-alt-ref',
        '1',
        '-lag-in-frames',
        '25',
        '-g',
        '192',
        '-pass',
        '1',
        '-passlogfile',
        passLog1080,
        '-an',
        '-f',
        'null',
        '/dev/null',
      ],
      args.dryRun,
    );
    await runCmd(
      'ffmpeg',
      [
        '-y',
        '-i',
        master1080,
        '-c:v',
        'libvpx-vp9',
        '-b:v',
        '1400k',
        '-crf',
        '32',
        '-maxrate',
        '2000k',
        '-bufsize',
        '4000k',
        '-deadline',
        'good',
        '-cpu-used',
        '2',
        '-row-mt',
        '1',
        '-auto-alt-ref',
        '1',
        '-lag-in-frames',
        '25',
        '-g',
        '192',
        '-pass',
        '2',
        '-passlogfile',
        passLog1080,
        '-pix_fmt',
        'yuv420p',
        '-an',
        outDesktopWebm,
      ],
      args.dryRun,
    );

    // Mobile 720p H.264 MP4
    await runCmd(
      'ffmpeg',
      [
        '-y',
        '-i',
        master1080,
        '-vf',
        'scale=1280:720:flags=lanczos',
        '-c:v',
        'libx264',
        '-profile:v',
        'high',
        '-level',
        '3.1',
        '-preset',
        'slow',
        '-crf',
        '23',
        '-maxrate',
        '1.5M',
        '-bufsize',
        '3.0M',
        '-movflags',
        '+faststart',
        '-pix_fmt',
        'yuv420p',
        '-an',
        outMobileMp4,
      ],
      args.dryRun,
    );

    // Mobile 720p WebM VP9 (2-pass constrained-quality, 1 keyframe per 8s loop)
    const passLog720 = path.join(tmpDir, 'vp9-720');
    await runCmd(
      'ffmpeg',
      [
        '-y',
        '-i',
        master1080,
        '-vf',
        'scale=1280:720:flags=lanczos',
        '-c:v',
        'libvpx-vp9',
        '-b:v',
        '650k',
        '-crf',
        '34',
        '-maxrate',
        '950k',
        '-bufsize',
        '1900k',
        '-deadline',
        'good',
        '-cpu-used',
        '2',
        '-row-mt',
        '1',
        '-auto-alt-ref',
        '1',
        '-lag-in-frames',
        '25',
        '-g',
        '192',
        '-pass',
        '1',
        '-passlogfile',
        passLog720,
        '-an',
        '-f',
        'null',
        '/dev/null',
      ],
      args.dryRun,
    );
    await runCmd(
      'ffmpeg',
      [
        '-y',
        '-i',
        master1080,
        '-vf',
        'scale=1280:720:flags=lanczos',
        '-c:v',
        'libvpx-vp9',
        '-b:v',
        '650k',
        '-crf',
        '34',
        '-maxrate',
        '950k',
        '-bufsize',
        '1900k',
        '-deadline',
        'good',
        '-cpu-used',
        '2',
        '-row-mt',
        '1',
        '-auto-alt-ref',
        '1',
        '-lag-in-frames',
        '25',
        '-g',
        '192',
        '-pass',
        '2',
        '-passlogfile',
        passLog720,
        '-pix_fmt',
        'yuv420p',
        '-an',
        outMobileWebm,
      ],
      args.dryRun,
    );

    if (!args.dryRun) {
      const checks = [
        { label: 'desktop.webm', file: outDesktopWebm, budget: VIDEO_BUDGETS.desktopWebm },
        { label: 'desktop.mp4', file: outDesktopMp4, budget: VIDEO_BUDGETS.desktopMp4 },
        { label: 'mobile.webm', file: outMobileWebm, budget: VIDEO_BUDGETS.mobileWebm },
        { label: 'mobile.mp4', file: outMobileMp4, budget: VIDEO_BUDGETS.mobileMp4 },
      ];
      let overBudget = 0;
      for (const check of checks) {
        const st = await fs.stat(check.file);
        const kb = (st.size / 1024).toFixed(1);
        const maxMb = (check.budget / (1024 * 1024)).toFixed(2);
        const pass = st.size <= check.budget;
        if (!pass) overBudget += 1;
        console.log(
          `[${pass ? 'PASS' : 'FAIL'}] ${path.relative(process.cwd(), check.file)} | ${kb} KB / ${maxMb} MB`,
        );
      }
      if (overBudget > 0) {
        throw new Error(`${overBudget} encoded hero video stream(s) exceeded V3 byte budgets.`);
      }
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

async function enableVideoInManifest(manifestAbs, args) {
  // UnifiedSvgStage fades SVG upper-facade mask from (upperFacadeMaskY - 20) to (upperFacadeMaskY + 40).
  // Setting upperFacadeMaskY = round(waterlineY * 900 / 1080) - 40 ensures mask hits 0% opacity right at waterline!
  const computedUpperMaskY = args.localWater
    ? Math.max(0, Math.round((args.waterlineY * 900) / FRAME_H) - 40)
    : undefined;

  if (args.dryRun) {
    console.log(
      `[dry-run] Would set exteriorStage.ambientVideo.enabled = true${
        computedUpperMaskY !== undefined ? ` and upperFacadeMaskY = ${computedUpperMaskY}` : ''
      } in ${manifestAbs}`,
    );
    return;
  }
  const raw = JSON.parse(await fs.readFile(manifestAbs, 'utf8'));
  if (!raw.exteriorStage?.ambientVideo) {
    throw new Error('Manifest missing exteriorStage.ambientVideo block.');
  }
  raw.exteriorStage.ambientVideo.enabled = true;
  raw.exteriorStage.ambientVideo.durationSec = args.durationSec;
  if (computedUpperMaskY !== undefined) {
    raw.exteriorStage.ambientVideo.upperFacadeMaskY = computedUpperMaskY;
  }
  await fs.writeFile(manifestAbs, `${JSON.stringify(raw, null, 2)}\n`, 'utf8');
  console.log(
    `[OK] Enabled exteriorStage.ambientVideo.enabled = true (upperFacadeMaskY=${raw.exteriorStage.ambientVideo.upperFacadeMaskY}) in ${path.relative(process.cwd(), manifestAbs)}`,
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  const heroAbs = path.resolve(process.cwd(), args.heroImage);
  const keyframeAbs = path.resolve(process.cwd(), args.keyframeOut);
  const sourceAbs = path.resolve(process.cwd(), args.inputVideo);
  const outputDirAbs = path.resolve(process.cwd(), args.outputDir);
  const manifestAbs = path.resolve(process.cwd(), args.manifestPath);

  if (!(await fileExists(heroAbs))) {
    throw new Error(`Hero source image not found: ${heroAbs}`);
  }

  await generateNormalizedKeyframe(heroAbs, keyframeAbs, args.dryRun);
  if (args.keyframeOnly) {
    return;
  }

  if (args.localWater) {
    await synthesizeLocalBosphorusWaterVideo({
      keyframeAbs,
      sourceAbs,
      waterlineY: args.waterlineY,
      waterFeatherPx: args.waterFeatherPx,
      durationSec: args.durationSec,
      fps: args.fps,
      dryRun: args.dryRun,
    });
  } else if (args.generate) {
    await generateSourceViaOmniFlash(keyframeAbs, sourceAbs, args.durationSec, args.dryRun);
  }

  if (!args.dryRun && !(await fileExists(sourceAbs))) {
    console.error(`Source hero video not found at ${sourceAbs}.`);
    console.error(
      'Pass --local-water for zero-API local Bosphorus water synthesis, --input <path>, or --generate.',
    );
    process.exit(1);
  }

  const ssim = await measureFacadeSsim(sourceAbs, keyframeAbs, args.dryRun);
  const useFacadeMask = !args.localWater && ssim < args.ssimThreshold;
  console.log(
    `[SSIM] Facade ROI SSIM=${ssim.toFixed(6)} (threshold=${args.ssimThreshold}) -> ${
      useFacadeMask ? `Applying upper-facade lock mask (y <= ${args.maskY}px)` : 'Native pixel lock passed'
    }`,
  );

  await encodeAllStreams({ sourceAbs, keyframeAbs, outputDirAbs, useFacadeMask, args });

  if (args.enableManifest) {
    await enableVideoInManifest(manifestAbs, args);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
