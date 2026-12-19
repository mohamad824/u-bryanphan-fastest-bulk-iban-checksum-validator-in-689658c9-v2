// Bulk IBAN validator: mod-97 over the rearranged, letter-expanded form.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function verdict(line: string): string {
  const s = line.split(" ").join("").toUpperCase();
  const a = s.charCodeAt(0), b = s.charCodeAt(1);
  const letter = (c: number) => c >= 65 && c <= 90;
  if (s.length < 2 || !letter(a) || !letter(b)) return "XX INVALID";
  const cc = s.slice(0, 2);
  if (s.length < 15 || s.length > 34) return cc + " INVALID";
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) return cc + " INVALID";
  const moved = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (let i = 0; i < moved.length; i++) {
    const c = moved.charCodeAt(i);
    if (c >= 65) {
      const v = c - 55; // A=10 .. Z=35, two digits
      rem = (rem * 10 + Math.floor(v / 10)) % 97;
      rem = (rem * 10 + (v % 10)) % 97;
    } else {
      rem = (rem * 10 + (c - 48)) % 97;
    }
  }
  return cc + (rem === 1 ? " VALID" : " INVALID");
}

const name = readdirSync("/input")[0];
const text = readFileSync(join("/input", name), "utf8");
const lines = text.split("\n");
if (lines.length && lines[lines.length - 1] === "") lines.pop();
mkdirSync("/output", { recursive: true });
writeFileSync(
  join("/output", name.replace(/\.[^.]*$/, ".out")),
  lines.map(verdict).join("\n") + "\n",
);
