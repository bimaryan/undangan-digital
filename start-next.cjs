#!/usr/bin/env node
"use strict";

// Wrapper agar panel hosting yang memanggil via Entry File tanpa argumen
// tetap menjalankan `next start` (production), bukan default `next dev`.
const args = process.argv.slice(2);
if (!args.length || args[0].startsWith("-")) {
  process.argv = [process.argv[0], process.argv[1], "start", ...args];
}

require("./node_modules/next/dist/bin/next");
