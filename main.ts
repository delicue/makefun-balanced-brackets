"use strict";

const fs = require("node:fs");

const names = fs.readdirSync("/input");
let inName = "";
for (let i = 0; i < names.length; i++) {
  const n = names[i];
  const len = n.length;
  if (
    len > 3 &&
    n.charCodeAt(len - 3) === 46 &&
    n.charCodeAt(len - 2) === 105 &&
    n.charCodeAt(len - 1) === 110
  ) {
    inName = n;
    break;
  }
}

const buf = fs.readFileSync("/input/" + inName);
const n = buf.length;

// 1 = opener (value is the matching closer), 2 = closer, 0 = ignore
const kind = new Uint8Array(256);
const match = new Uint8Array(256);
kind[40] = 1;
match[40] = 41; // ( -> )
kind[91] = 1;
match[91] = 93; // [ -> ]
kind[123] = 1;
match[123] = 125; // { -> }
kind[41] = 2;
kind[93] = 2;
kind[125] = 2;

const stack = new Uint8Array(65536);
const out = Buffer.allocUnsafe(n * 6 + 6);
let op = 0;
let sp = 0;
let ok = 1;

for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (b === 10) {
    if (ok !== 0 && sp === 0) {
      out[op] = 116;
      out[op + 1] = 114;
      out[op + 2] = 117;
      out[op + 3] = 101;
      out[op + 4] = 10;
      op += 5;
    } else {
      out[op] = 102;
      out[op + 1] = 97;
      out[op + 2] = 108;
      out[op + 3] = 115;
      out[op + 4] = 101;
      out[op + 5] = 10;
      op += 6;
    }
    sp = 0;
    ok = 1;
    continue;
  }
  if (ok === 0) continue;
  const k = kind[b];
  if (k === 1) {
    stack[sp++] = match[b];
  } else if (k === 2) {
    if (sp === 0 || stack[--sp] !== b) ok = 0;
  }
}

fs.writeFileSync("/output/" + inName.slice(0, -3) + ".out", out.subarray(0, op));
