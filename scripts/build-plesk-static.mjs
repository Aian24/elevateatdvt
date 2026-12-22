import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const stageDir = path.join(root, ".plesk-stage");
const outDest = path.join(root, "out");

function rmSafe(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function copyFiltered(src, dest, skipDir) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (skipDir && path.resolve(srcPath) === path.resolve(skipDir)) {
      continue;
    }
    if (entry.isDirectory()) {
      copyFiltered(srcPath, destPath, skipDir);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

rmSafe(stageDir);
rmSafe(outDest);
fs.mkdirSync(stageDir, { recursive: true });

try {
  // Copy source without src/app/api so static export succeeds alongside Next dev
  copyFiltered(
    path.join(root, "src"),
    path.join(stageDir, "src"),
    path.join(root, "src", "app", "api")
  );
  copyFiltered(path.join(root, "public"), path.join(stageDir, "public"));

  // Next.js static export requires force-static on metadata routes (incompatible with cacheComponents)
  for (const metaFile of ["robots.ts", "sitemap.ts", "manifest.ts"]) {
    const mp = path.join(stageDir, "src", "app", metaFile);
    if (fs.existsSync(mp)) {
      fs.writeFileSync(mp, `export const dynamic = "force-static";\n${fs.readFileSync(mp, "utf8")}`);
    }
  }

  for (const file of ["package.json", "tsconfig.json", "next.config.ts", "postcss.config.mjs"]) {
    const fp = path.join(root, file);
    if (fs.existsSync(fp)) {
      fs.copyFileSync(fp, path.join(stageDir, file));
    }
  }

  fs.symlinkSync(
    path.join(root, "node_modules"),
    path.join(stageDir, "node_modules"),
    process.platform === "win32" ? "junction" : "dir"
  );

  execSync("npx next build", {
    cwd: stageDir,
    stdio: "inherit",
    env: {
      ...process.env,
      PLESK_STATIC: "true",
      NEXT_PUBLIC_DEMO_MODE: process.env.NEXT_PUBLIC_DEMO_MODE || "false",
    },
  });

  fs.renameSync(path.join(stageDir, "out"), outDest);
  console.log("\nStatic + PHP Plesk export ready in ./out/");
} finally {
  // Unlink node_modules junction safely without deleting root node_modules
  const nmLink = path.join(stageDir, "node_modules");
  if (fs.existsSync(nmLink)) {
    fs.unlinkSync(nmLink);
  }
  rmSafe(stageDir);
}
