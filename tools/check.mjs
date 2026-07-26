import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.resolve(here, "..", "index.html");
const html = await readFile(htmlPath, "utf8");

const checks = [
  ["HTML doctype", /^<!doctype html>/i.test(html)],
  ["English NZ language", /<html lang="en-NZ">/.test(html)],
  ["Viewport metadata", /name="viewport"/.test(html)],
  ["One H1", (html.match(/<h1\b/gi) || []).length === 1],
  ["Description metadata", /name="description"/.test(html)],
  ["Canonical live URL", /https:\/\/www\.johnfinnerty\.co\.nz\/public-build-note-generator\.html/.test(html)],
  ["CSP blocks connections", /connect-src 'none'/.test(html)],
  ["No analytics script", !/googletagmanager|google-analytics|gtag\(/i.test(html)],
  ["No fetch calls", !/\bfetch\s*\(/.test(html)],
  ["No XHR", !/XMLHttpRequest/.test(html)],
  ["No WebSocket", !/WebSocket/.test(html)],
  ["No persistent storage", !/localStorage|sessionStorage|indexedDB/.test(html)],
  ["No external script source", !/<script[^>]+\bsrc=/i.test(html)],
  ["No root-relative asset references", !/(?:src|href)="\/(?!\/)/i.test(html)],
  ["Input text escaped before preview", /escapeHtml\(asset\)/.test(html)],
  ["HTML escaped in Markdown export", /escapeMarkdownHtml\(document\.querySelector\("#assetName"\)/.test(html)],
  ["Markdown lists use line breaks", /\.join\("\\n"\)/.test(html)],
  ["Empty text receives no content score", /changedScore[\s\S]+mattersScore/.test(html)],
  ["Copy status is announced", /aria-live="polite"/.test(html)],
  ["JavaScript-disabled notice", /<noscript>/.test(html)],
  ["Human-review limitation", /review every note before publishing/i.test(html)]
];

const failures = checks.filter(([, passed]) => !passed);

for (const [name, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
}

console.log(`\n${checks.length - failures.length}/${checks.length} checks passed.`);

if (failures.length) {
  process.exitCode = 1;
}
