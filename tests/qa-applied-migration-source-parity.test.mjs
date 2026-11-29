import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const manifest = JSON.parse(
  readFileSync(new URL("../db/qa-applied-migration-source-parity.json", import.meta.url), "utf8"),
);

function normalize(sql) {
  let output = "";
  let pendingSpace = false;
  let index = 0;

  const append = (value) => {
    if (pendingSpace && output.length > 0 && !output.endsWith(" ")) output += " ";
    pendingSpace = false;
    output += value;
  };

  while (index < sql.length) {
    const char = sql[index];

    if (/\s/.test(char)) {
      pendingSpace = true;
      index += 1;
      continue;
    }

    if (sql.startsWith("--", index)) {
      const newline = sql.indexOf("\n", index);
      index = newline === -1 ? sql.length : newline + 1;
      pendingSpace = true;
      continue;
    }

    if (sql.startsWith("/*", index)) {
      let depth = 1;
      index += 2;
      while (index < sql.length && depth > 0) {
        if (sql.startsWith("/*", index)) {
          depth += 1;
          index += 2;
        } else if (sql.startsWith("*/", index)) {
          depth -= 1;
          index += 2;
        } else {
          index += 1;
        }
      }
      pendingSpace = true;
      continue;
    }

    if (char === "'" || char === '\"') {
      const quote = char;
      let end = index + 1;
      while (end < sql.length) {
        if (quote === "'" && sql[end] === "\\" && end + 1 < sql.length) {
          end += 2;
          continue;
        }
        if (sql[end] === quote) {
          if (end + 1 < sql.length && sql[end + 1] === quote) {
            end += 2;
            continue;
          }
          end += 1;
          break;
        }
        end += 1;
      }
      append(sql.slice(index, end));
      index = end;
      continue;
    }

    if (char === "$") {
      const match = sql.slice(index).match(/^\$[A-Za-z_][A-Za-z_0-9]*\$|^\$\$/);
      if (match) {
        const delimiter = match[0];
        const closing = sql.indexOf(delimiter, index + delimiter.length);
        const end = closing === -1 ? sql.length : closing + delimiter.length;
        append(sql.slice(index, end));
        index = end;
        continue;
      }
    }

    append(char.toLowerCase());
    index += 1;
  }

  return output
    .trim()
    .replace(/^(?:begin|start transaction)\s*;\s*/i, "")
    .replace(/\s*(?:commit|end)\s*;\s*$/i, "");
}

test("SQL normalization preserves whitespace and comment markers inside quoted literals", () => {
  const fixture = `SELECT ' Keep  spaces -- literal /* not a comment */ ', $$ Dollar  text -- literal /* not a comment */ $$; -- outer comment
/* outer block */ SELECT 1;`;
  const normalized = normalize(fixture);

  assert.ok(normalized.includes("' Keep  spaces -- literal /* not a comment */ '"));
  assert.ok(normalized.includes("$$ Dollar  text -- literal /* not a comment */ $$"));
  assert.notEqual(normalize("SELECT 'a  b'"), normalize("SELECT 'a b'"));
  assert.notEqual(normalize("SELECT 'a -- b'"), normalize("SELECT 'a b'"));
  assert.equal(
    normalize(`SELECT 1; -- outer comment
SELECT 2;`),
    "select 1; select 2;",
  );
});

test("QA-applied pharmacy migration sources match the recorded SQL hashes", () => {
  assert.equal(manifest.environment, "QA");
  assert.equal(manifest.entries.length, 6);

  for (const entry of manifest.entries) {
    const source = readFileSync(new URL(`../${entry.source_path}`, import.meta.url), "utf8");
    const actual = createHash("sha256").update(normalize(source), "utf8").digest("hex");
    assert.equal(actual, entry.normalized_sha256, `${entry.version} ${entry.name} source drift`);
    assert.equal(entry.qa_applied, true);
    assert.equal(entry.production_applied, false);
  }
});

test("Phase 61 keeps historical permission checks; Phase 61B owns role-boundary logic", () => {
  const phase61Source = readFileSync(
    new URL("../db/roshan_phase61_prescription_item_correction_workflow.sql", import.meta.url),
    "utf8",
  );
  const phase61bSource = readFileSync(
    new URL("../db/roshan_phase61b_clinical_role_boundary.sql", import.meta.url),
    "utf8",
  );

  assert.doesNotMatch(phase61Source, /CREATE OR REPLACE FUNCTION private\.app_has_role_permission/);
  assert.match(phase61Source, /public\.app_has_perm\('pharmacy\.correction\.request'\)/);
  assert.match(phase61Source, /public\.app_has_perm\('prescriptions\.correction\.resolve'\)/);
  assert.match(phase61bSource, /CREATE OR REPLACE FUNCTION private\.app_has_role_permission/);
});
