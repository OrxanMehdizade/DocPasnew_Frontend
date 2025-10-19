// Simple i18n audit: compares keys in en vs az/ru and reports missing/extra keys
// Usage: node crm-front/scripts/check-i18n.js

const fs = require('fs');
const path = require('path');

const langPath = path.resolve(__dirname, '../src/language.json');

function readJson(p) {
  const content = fs.readFileSync(p, 'utf8');
  return JSON.parse(content);
}

function flatten(obj, prefix = '') {
  const out = {};
  for (const [key, value] of Object.entries(obj || {})) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(out, flatten(value, newKey));
    } else {
      out[newKey] = true;
    }
  }
  return out;
}

function diffKeys(base, other) {
  const missing = [];
  const extra = [];
  for (const k of Object.keys(base)) {
    if (!(k in other)) missing.push(k);
  }
  for (const k of Object.keys(other)) {
    if (!(k in base)) extra.push(k);
  }
  return { missing, extra };
}

function main() {
  const langs = readJson(langPath);
  const en = flatten(langs.en);
  const az = flatten(langs.az);
  const ru = flatten(langs.ru);

  const azDiff = diffKeys(en, az);
  const ruDiff = diffKeys(en, ru);

  const report = {
    summary: {
      enKeys: Object.keys(en).length,
      azKeys: Object.keys(az).length,
      ruKeys: Object.keys(ru).length,
      azMissingCount: azDiff.missing.length,
      azExtraCount: azDiff.extra.length,
      ruMissingCount: ruDiff.missing.length,
      ruExtraCount: ruDiff.extra.length,
    },
    az: azDiff,
    ru: ruDiff,
  };

  // Pretty print
  console.log('=== i18n Audit Report ===');
  console.log(JSON.stringify(report.summary, null, 2));
  if (azDiff.missing.length) {
    console.log('\n-- Missing in az (present in en) --');
    azDiff.missing.sort().forEach(k => console.log(k));
  }
  if (azDiff.extra.length) {
    console.log('\n-- Extra in az (not in en) --');
    azDiff.extra.sort().forEach(k => console.log(k));
  }
  if (ruDiff.missing.length) {
    console.log('\n-- Missing in ru (present in en) --');
    ruDiff.missing.sort().forEach(k => console.log(k));
  }
  if (ruDiff.extra.length) {
    console.log('\n-- Extra in ru (not in en) --');
    ruDiff.extra.sort().forEach(k => console.log(k));
  }
}

main();


