#!/usr/bin/env node
/**
 * Vespera Bosphorus v3 — Reproducible Living Video Hero Build Pipeline
 *
 * Pipeline stages:
 * 1. Normalizes `assets-raw/tower/tower-hero.jpg` to exact 1920x1080 (non-cropped
 *    Lanczos3 scale matching `<image width="1600" height="900" preserveAspectRatio="none" />`).
 * 2. Accepts an existing source video (`--input assets-raw/video/tower-hero-source.mp4`)
 *    OR generates one via `gemini-omni-1.2-flash` (`--generate`) with dual-keyframe lock.
 * 3. Measures structural SSIM on the 7-story building facade ROI (`x=504..1416, y=114..780`).
 *    If SSIM < 0.985, composites the locked upper facade (`y=0..760`, feathered alpha ramp
 *    `y=740..790`) atop the generated video to guarantee mathematical 0.00px polygon alignment
 *    while preserving live Bebek promenade pedestrians and Bosphorus water ripples.
 * 4. Trims duplicate loop-end frame (`trim=end_frame=191` for 8s@24fps) to avoid stutter.
 * 5. Encodes 4 silent `+faststart` streams (`1080p` & `720p`, WebM VP9 + MP4 H.264) into
 *    `public/assets/tower/` and enforces V3 byte budgets.
 * 6. Optionally enables `exteriorStage.ambientVideo.enabled = true` in the manifest.
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const DEFAULTS = {
  heroImage: 'assets-raw/tower/tower-hero.jpg',
  keyframeOut: 'assets-raw/tower/tower-keyframe-1080p.png',
  inputVideo: 'assets-raw/video/tower-hero-source.mp4',
  outputDir: 'public/assets/tower',
  manifestPath: 'public/data/vespera-bosphorus.v1.json',
  ssimThreshold: 0.985,
  maskY: 760,
  featherPx: 40,
  durationSec: 8,
  fps: 24,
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
    else if (token === '--duration' && argv[i + 1]) args.durationSec = Number(argv[++i]);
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
      'scale=1920:1080:flags=lanczos',
      '-frames:v',
      '1',
      keyframeAbs,
    ],
    dryRun,
  );
  console.log(`[OK] Keyframe ready: ${path.relative(process.cwd(), keyframeAbs)} (1920x1080)`);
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
    return 0.99;
  }
  const { stderr } = await execFileAsync(
    'ffmpeg',
    [
      '-i',
      sourceAbs,
      '-loop',
      '1',
      '-i',
      keyframeAbs,
      '-filter_complex',
      '[0:v]scale=1920:1080:flags=lanczos,crop=912:666:504:114[vid];' +
        '[1:v]crop=912:666:504:114[ref];' +
        '[vid][ref]ssim=stats_file=-',
      '-shortest',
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
  const baseTrim = `scale=1920:1080:flags=lanczos,fps=24,trim=start_frame=0:end_frame=${endFrame},setpts=PTS-STARTPTS`;
  if (!useFacadeMask) {
    return `[0:v]${baseTrim}[vout]`;
  }
  const rampStart = Math.max(0, maskY - featherPx);
  const rampEnd = Math.min(1080, maskY + featherPx);
  const rampSpan = Math.max(1, rampEnd - rampStart);
  // Alpha = 255 above rampStart, linear feather rampStart..rampEnd, 0 below rampEnd
  return (
    `[0:v]${baseTrim}[vid];` +
    `[1:v]format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':` +
    `a='if(lt(Y,${rampStart}),255,if(gt(Y,${rampEnd}),0,255*(${rampEnd}-Y)/${rampSpan}))'[mask];` +
    `[vid][mask]overlay=0:0:shortest=1,format=yuv420p[vout]`
  );
}

async function encodeAllStreams({ sourceAbs, keyframeAbs, outputDirAbs, useFacadeMask, args }) {
  await fs.mkdir(outputDirAbs, { recursive: true });
  const endFrame = Math.max(1, args.durationSec * args.fps - 1); // 191 for 8s@24fps
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vespera-video-'));
  const master1080 = path.join(tmpDir, 'master-1080p.mp4');

  try {
    // Stage 1: Produce lossless-intermediate trimmed (+ optionally facade-locked) 1080p master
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

    // Stage 2: Desktop 1080p H.264 MP4 (Safari/iOS hardware decode)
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
        '24',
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

    // Stage 3: Desktop 1080p WebM VP9 (2-pass)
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
        '0',
        '-crf',
        '32',
        '-row-mt',
        '1',
        '-g',
        '48',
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
        '0',
        '-crf',
        '32',
        '-row-mt',
        '1',
        '-g',
        '48',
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

    // Stage 4: Mobile 720p H.264 MP4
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
        '25',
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

    // Stage 5: Mobile 720p WebM VP9 (2-pass)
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
        '0',
        '-crf',
        '34',
        '-row-mt',
        '1',
        '-g',
        '48',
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
        '0',
        '-crf',
        '34',
        '-row-mt',
        '1',
        '-g',
        '48',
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
        const mb = (st.size / (1024 * 1024)).toFixed(2);
        const maxMb = (check.budget / (1024 * 1024)).toFixed(2);
        const pass = st.size <= check.budget;
        if (!pass) overBudget += 1;
        console.log(
          `[${pass ? 'PASS' : 'FAIL'}] ${path.relative(process.cwd(), check.file)} | ${mb} MB / ${maxMb} MB`,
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

async function enableVideoInManifest(manifestAbs, dryRun) {
  if (dryRun) {
    console.log(`[dry-run] Would set exteriorStage.ambientVideo.enabled = true in ${manifestAbs}`);
    return;
  }
  const raw = JSON.parse(await fs.readFile(manifestAbs, 'utf8'));
  if (!raw.exteriorStage?.ambientVideo) {
    throw new Error('Manifest missing exteriorStage.ambientVideo block.');
  }
  raw.exteriorStage.ambientVideo.enabled = true;
  await fs.writeFile(manifestAbs, `${JSON.stringify(raw, null, 2)}\n`, 'utf8');
  console.log(`[OK] Enabled exteriorStage.ambientVideo.enabled = true in ${path.relative(process.cwd(), manifestAbs)}`);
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

  if (args.generate) {
    await generateSourceViaOmniFlash(keyframeAbs, sourceAbs, args.durationSec, args.dryRun);
  }

  if (!args.dryRun && !(await fileExists(sourceAbs))) {
    console.error(`Source hero video not found at ${sourceAbs}.`);
    console.error('Provide an existing clip via --input <path> or pass --generate to synthesize via gemini-omni-1.2-flash.');
    process.exit(1);
  }

  const ssim = await measureFacadeSsim(sourceAbs, keyframeAbs, args.dryRun);
  const useFacadeMask = ssim < args.ssimThreshold;
  console.log(
    `[SSIM] Facade ROI SSIM=${ssim.toFixed(4)} (threshold=${args.ssimThreshold}) -> ${
      useFacadeMask ? `Applying upper-facade lock mask (y <= ${args.maskY}px)` : 'Native pixel lock passed'
    }`,
  );

  await encodeAllStreams({ sourceAbs, keyframeAbs, outputDirAbs, useFacadeMask, args });

  if (args.enableManifest) {
    await enableVideoInManifest(manifestAbs, args.dryRun);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
