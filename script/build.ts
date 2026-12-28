import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { mkdir, readFile, rename, rm, stat } from "fs/promises";
import { resolve } from "path";

// server deps to bundle to reduce openat(2) syscalls
// which helps cold start times
const allowlist = [
  "@google/generative-ai",
  "axios",
  "connect-pg-simple",
  "cors",
  "date-fns",
  "drizzle-orm",
  "drizzle-zod",
  "express",
  "express-rate-limit",
  "express-session",
  "helmet",
  "libphonenumber-js",
  "jsonwebtoken",
  "bcryptjs",
  "memorystore",
  "multer",
  "nanoid",
  "@nowpaymentsio/nowpayments-sdk-nodejs",
  "nodemailer",
  "openai",
  "passport",
  "passport-local",
  "pg",
  "qrcode",
  "stripe",
  "uuid",
  "ws",
  "xlsx",
  "zod",
  "zod-validation-error",
];

const outputDirectory = resolve("dist");
const stagingDirectory = resolve(".dist-build-staging");
const previousDirectory = resolve(".dist-previous");

async function pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

async function buildAll() {
  // Recover the previous bundle if a deployment process was interrupted
  // between moving dist aside and promoting the completed staging build.
  if (!(await pathExists(outputDirectory)) && await pathExists(previousDirectory)) {
    await rename(previousDirectory, outputDirectory);
  } else {
    await rm(previousDirectory, { recursive: true, force: true });
  }

  await rm(stagingDirectory, { recursive: true, force: true });
  await mkdir(stagingDirectory, { recursive: true });

  try {
    console.log("building client...");
    await viteBuild({
      build: {
        outDir: resolve(stagingDirectory, "public"),
        emptyOutDir: true,
      },
    });

    console.log("building server...");
    const pkg = JSON.parse(await readFile("package.json", "utf-8"));
    const allDeps = [
      ...Object.keys(pkg.dependencies || {}),
      ...Object.keys(pkg.devDependencies || {}),
    ];
    const externals = allDeps.filter((dep) => !allowlist.includes(dep));

    const stagedServerBundle = resolve(stagingDirectory, "index.cjs");
    await esbuild({
      entryPoints: ["server/index.ts"],
      platform: "node",
      bundle: true,
      format: "cjs",
      outfile: stagedServerBundle,
      define: {
        "process.env.NODE_ENV": '"production"',
      },
      minify: true,
      external: externals,
      logLevel: "info",
    });

    const [serverStats, clientStats] = await Promise.all([
      stat(stagedServerBundle),
      stat(resolve(stagingDirectory, "public", "index.html")),
    ]);
    if (!serverStats.isFile() || serverStats.size === 0) {
      throw new Error("The staged server bundle is missing or empty.");
    }
    if (!clientStats.isFile() || clientStats.size === 0) {
      throw new Error("The staged client entry point is missing or empty.");
    }

    const hadPreviousBuild = await pathExists(outputDirectory);
    if (hadPreviousBuild) await rename(outputDirectory, previousDirectory);

    try {
      await rename(stagingDirectory, outputDirectory);
    } catch (error) {
      if (hadPreviousBuild && !(await pathExists(outputDirectory))) {
        await rename(previousDirectory, outputDirectory);
      }
      throw error;
    }

    await rm(previousDirectory, { recursive: true, force: true });
    console.log(`production bundle ready: dist/index.cjs (${serverStats.size} bytes)`);
  } finally {
    await rm(stagingDirectory, { recursive: true, force: true });
  }
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
