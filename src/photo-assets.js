// Build-time image quality + public-rights gate. No package dependencies.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const MIN_WIDTH = 1000;
const MIN_HEIGHT = 540;

function imageDimensions(bytes) {
  if (bytes.length < 24) return null;
  if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    if (bytes.toString("ascii", 12, 16) !== "IHDR") return null;
    return {width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20)};
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  for (let offset = 2; offset + 4 <= bytes.length;) {
    if (bytes[offset++] !== 0xff) return null;
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xda || marker === 0xd9 || offset + 2 > bytes.length) return null;
    const length = bytes.readUInt16BE(offset);
    if (length < 2 || offset + length > bytes.length) return null;
    if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) {
      if (length < 8) return null;
      return {width: bytes.readUInt16BE(offset+5), height: bytes.readUInt16BE(offset+3)};
    }
    offset += length;
  }
  return null;
}

function selectPhotoAssets(root, data, {publicOnly = false} = {}) {
  const approved = new Map();
  const rejected = [];
  const sets = [
    {folder:"licensed", credits:data.publicPhotoCredits, licensed:true},
    ...(!publicOnly ? [{folder:"real", credits:data.photoCredits, licensed:false}] : [])
  ];
  for (const {folder, credits, licensed} of sets) {
    const dir = path.join(root, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).sort()) {
      if (!/^[a-z0-9-]+\.(jpg|png)$/.test(file)) continue;
      const key = path.basename(file, path.extname(file));
      const credit = credits[key];
      if (!credit) {rejected.push({file:`${folder}/${file}`,reason:"no approved credit"}); continue;}
      const bytes = fs.readFileSync(path.join(dir,file));
      const dimensions = imageDimensions(bytes);
      if (!dimensions || dimensions.width < MIN_WIDTH || dimensions.height < MIN_HEIGHT) {
        rejected.push({file:`${folder}/${file}`,reason:"insufficient resolution or invalid image"});continue;
      }
      if (licensed && (!credit.licenseUrl || !credit.license || crypto.createHash("sha256").update(bytes).digest("hex") !== credit.sha256)) {
        rejected.push({file:`${folder}/${file}`,reason:"license record or reviewed hash mismatch"});continue;
      }
      approved.set(key,{key,bytes,dimensions,credit,mime:file.endsWith(".png")?"image/png":"image/jpeg",licensed});
    }
  }
  return {assets:[...approved.values()].sort((a,b)=>a.key.localeCompare(b.key)),rejected};
}
module.exports = {MIN_WIDTH,MIN_HEIGHT,imageDimensions,selectPhotoAssets};
