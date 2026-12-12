
import fs from 'node:fs';
import path from 'node:path';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

const folder = 'public/assets/Gallery/QuestQRLocations/QuestQR';

const files = fs.readdirSync(folder)
  .filter(name => /^QR.*\.png$/i.test(name))
  .sort();

for (const file of files) {
  const fullPath = path.join(folder, file);
  const png = PNG.sync.read(fs.readFileSync(fullPath));

  const result = jsQR(
    new Uint8ClampedArray(png.data),
    png.width,
    png.height,
    { inversionAttempts: 'attemptBoth' }
  );

  console.log(`\n${file}`);
  console.log(result ? result.data : 'QR NOT DECODED');
}
