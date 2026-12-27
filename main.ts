// require, not import: measured ~10 ms less startup per run than the
// ESM loader path, and startup CPU counts in this bounty.
const fs = require("node:fs");

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs.readdirSync(inputDir)[0];
const data = fs.readFileSync(inputDir + "/" + name);

// Byte-level single pass: only space (32), tab (9) and LF (10) are
// special, so every other byte (including UTF-8 continuation bytes and
// Unicode spaces) passes through unchanged. A run of blanks between two
// characters of a line becomes one space; blanks at a line's start or
// end are dropped. Line structure is preserved exactly.
const out = Buffer.allocUnsafe(data.length);
let o = 0;
let started = false; // a non-blank byte has been written on this line
let pending = false; // a blank run follows written text on this line
for (let i = 0; i < data.length; i++) {
  const c = data[i];
  if (c === 32 || c === 9) {
    if (started) pending = true;
  } else if (c === 10) {
    started = false;
    pending = false;
    out[o++] = 10;
  } else {
    if (pending) {
      out[o++] = 32;
      pending = false;
    }
    started = true;
    out[o++] = c;
  }
}
fs.writeFileSync(outputDir + "/" + name.slice(0, -2) + "out", out.subarray(0, o));
