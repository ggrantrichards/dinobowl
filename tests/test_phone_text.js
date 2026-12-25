// The overflow sweep again, with the enlarged text a phone gets.
"use strict";
process.env.DINO_SWEEP_PHONE = "1";
const r = require("child_process").spawnSync(process.execPath, [require("path").join(__dirname, "text_overflow_sweep.js")], { encoding: "utf8" });
console.log((r.status ? "FAIL  " : "PASS  ") + "phone text fits every box on every screen");
if (r.status) console.log(r.stdout.slice(-3000));
process.exit(r.status || 0);
