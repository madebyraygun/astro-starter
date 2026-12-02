import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import { isGlobbedImage } from "../integrations/content-reload.js";

// import.meta.glob needs a literal pattern, so read it from the source. Vite's
// glob is case-sensitive on every OS (path.matchesGlob is not on macOS), so the
// extension list is checked as the equivalent case-sensitive regex.
const source = fs.readFileSync("src/lib/images.ts", "utf8");
const pattern = source.match(/import\.meta\.glob<[^>]*>\(\s*"([^"]+)"/)[1];
const [, extensions] = pattern.match(/^\/src\/assets\/uploads\/\*\*\/\*\.\{([\w,[\]]+)\}$/);
const extensionRe = new RegExp(`^(?:${extensions.split(",").join("|")})$`);
const globbed = (file) =>
  file.startsWith("/src/assets/uploads/") && extensionRe.test(file.split(".").pop());

const IMAGES = [
  "/src/assets/uploads/photo.jpg",
  "/src/assets/uploads/photo.JPG",
  "/src/assets/uploads/IMG_0042.Jpg",
  "/src/assets/uploads/photo.jpeg",
  "/src/assets/uploads/photo.JPEG",
  "/src/assets/uploads/shot.png",
  "/src/assets/uploads/shot.Png",
  "/src/assets/uploads/shot.PNG",
  "/src/assets/uploads/anim.gif",
  "/src/assets/uploads/anim.GIF",
  "/src/assets/uploads/camera.webp",
  "/src/assets/uploads/camera.WEBP",
  "/src/assets/uploads/posts/welcome/cover.Webp",
];

const NOT_IMAGES = [
  "/src/assets/uploads/logo.svg",
  "/src/assets/uploads/notes.txt",
  "/src/assets/uploads/photo.jpg.bak",
  "/src/assets/other/photo.jpg",
  "/public/uploads/photo.jpg",
];

test("upload glob matches image extensions in any letter case", () => {
  for (const file of IMAGES) {
    assert.ok(globbed(file), `${file} should be optimized`);
  }
});

test("upload glob skips non-image files and paths outside uploads", () => {
  for (const file of NOT_IMAGES) {
    assert.ok(!globbed(file), `${file} should not be globbed`);
  }
});

test("content-reload re-indexes exactly the files the upload glob picks up", () => {
  for (const file of [...IMAGES, ...NOT_IMAGES]) {
    assert.strictEqual(isGlobbedImage(file), globbed(file), file);
  }
});
