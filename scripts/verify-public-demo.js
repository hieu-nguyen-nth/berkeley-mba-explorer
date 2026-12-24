// Inspect the actual distributable, not only its build inputs.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const {publicPhotoCredits} = require("../src/content");
const {selectPhotoAssets} = require("../src/photo-assets");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "demo/index.html"), "utf8");
const {assets} = selectPhotoAssets(path.join(root, "src/images"), require("../src/content"), {publicOnly:true});
const credits = JSON.parse(html.match(/const EMBEDDED_PHOTO_CREDITS = (.+);\n/)[1]);
const embedded = [...html.matchAll(/--photo-([\w-]+):url\(data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)\)/g)];
assert.equal(embedded.length, assets.length);
assert.deepEqual(embedded.map(([_,key]) => key).sort(), Object.keys(credits).sort());
assert.deepEqual(Object.keys(credits).sort(), assets.map(a => a.key).sort());
for (const [,key,base64] of embedded) {
  const approved = publicPhotoCredits[key];
  assert.ok(approved && approved.license && approved.licenseUrl, "Only reviewed assets may be embedded");
  assert.deepEqual(credits[key], approved);
  const hash = crypto.createHash("sha256").update(Buffer.from(base64, "base64")).digest("hex");
  assert.equal(hash, approved.sha256, "Embedded photo must equal the reviewed asset");
}
assert.equal([...html.matchAll(/data:image\//g)].length, embedded.length, "Unexpected image payload");
console.log("Public demo verified: "+embedded.length+" exact licensed images, no other raster image payloads.");
