import sharp from "sharp";
import { stat } from "node:fs/promises";

for (const name of ["Diva", "Atlass"]) {
  const input = `public/${name}.png`;
  const output = `public/${name}.webp`;

  const original = await stat(input);

  const result = await sharp(input)
    .webp({
      quality: 85,
      effort: 6,
      alphaQuality: 100
    })
    .toFile(output);

  const originalMeta = await sharp(input).metadata();
  const outputMeta = await sharp(output).metadata();

  const reduction = ((1 - result.size / original.size) * 100).toFixed(1);

  console.log(`\n${name}`);
  console.log(`Original: ${(original.size / 1024).toFixed(2)} KB`);
  console.log(`WebP: ${(result.size / 1024).toFixed(2)} KB`);
  console.log(`Penghematan: ${reduction}%`);
  console.log(`Dimensi: ${result.width}x${result.height}`);
  console.log(`Transparansi asli: ${originalMeta.hasAlpha}`);
  console.log(`Transparansi WebP: ${outputMeta.hasAlpha}`);
}
