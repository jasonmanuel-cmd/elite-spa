import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

for (const [page, source] of [
  ["privacy-policy.html", "legal/privacy-policy.txt"],
  ["sms-terms.html", "legal/sms-terms.txt"]
]) {
  test(`${page} renders only the supplied legal document inside its main content`, () => {
    const html = readFileSync(join(root, page), "utf8");
    const expected = readFileSync(join(root, source), "utf8").replace(/\r\n/g, "\n");
    const dom = new JSDOM(html);
    const document = dom.window.document;
    const legalDocument = document.querySelector("main .legal-document");

    assert.ok(legalDocument, "the supplied text needs a dedicated legal-document container");
    assert.equal(legalDocument.textContent, expected);
    assert.equal(document.querySelectorAll("main .legal-document").length, 1);
    assert.equal(document.querySelectorAll("main h1").length, 1);
    assert.equal(document.querySelector("main h1").textContent, expected.split("\n").find(Boolean));
    dom.window.close();
  });
}
