import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

// Collect only source-controlled interface copy. Never read account data.
const strings = new Set();
const pairs = [];
const aliases = {};
const sources = [];
const add = (value) => {
  const text = value.replace(/\s+/g, " ").trim();
  if (text === "Maximum {0} retrait{1} par jour") {
    // The second interpolation is the French plural suffix, not financial data.
    strings.add("Maximum {0} retrait par jour");
    strings.add("Maximum {0} retraits par jour");
    return;
  }
  if (text && /[A-Za-zÀ-ÿ]/.test(text) && !/[\u0600-\u06ff\u3400-\u9fff]/.test(text)) strings.add(text);
};
const nameOf = (node) => node?.text;
const literalText = (node) => {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    return node.head.text + node.templateSpans.map((span, index) => `{${index}}${span.literal.text}`).join("");
  }
  return undefined;
};
function leaves(node) {
  const value = literalText(node);
  if (value !== undefined) return add(value);
  if (ts.isObjectLiteralExpression(node)) {
    node.properties.forEach((property) => {
      if (ts.isPropertyAssignment(property) && !["id", "countryCode", "region"].includes(nameOf(property.name))) leaves(property.initializer);
    });
  }
  if (ts.isArrayLiteralExpression(node)) node.elements.forEach(leaves);
  if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
    const visit = (child) => {
      const value = literalText(child);
      if (value !== undefined) add(value);
      else ts.forEachChild(child, visit);
    };
    visit(node.body);
  }
}
function walkDirectory(directory) {
  for (const file of fs.readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, file.name);
    if (file.isDirectory()) {
      if (!["locales", ".generated"].includes(file.name)) walkDirectory(filename);
      continue;
    }
    if (!/\.(tsx?|jsx?)$/.test(filename) || /generated|\.test\./.test(filename)) continue;
    const text = fs.readFileSync(filename, "utf8");
    const ast = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true, filename.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    function visit(node) {
      if (ts.isJsxElement(node) && node.openingElement.attributes.properties.some(
        (attribute) => ts.isJsxAttribute(attribute) && nameOf(attribute.name) === "data-no-static-translation",
      )) {
        // These subtrees deliberately bypass the legacy DOM translator.
        // Explicit catalogs (such as Découvrir) have their own parity tests.
        return;
      }
      if (filename.startsWith("server/")) {
        // Only messages explicitly sent to the browser, never logs, credentials,
        // configuration, database rows, or provider payloads.
        if (ts.isPropertyAssignment(node) && ["message", "error"].includes(nameOf(node.name))) {
          let ancestor = node.parent;
          while (ancestor && !ts.isFunctionLike(ancestor)) {
            if (ts.isCallExpression(ancestor) && ts.isPropertyAccessExpression(ancestor.expression) &&
                ancestor.expression.name.text === "json") {
              leaves(node.initializer);
              break;
            }
            ancestor = ancestor.parent;
          }
        }
        ts.forEachChild(node, visit);
        return;
      }
      if (ts.isObjectLiteralExpression(node)) {
        const props = node.properties.filter(ts.isPropertyAssignment);
        const fr = props.find((prop) => nameOf(prop.name) === "fr");
        const en = props.find((prop) => nameOf(prop.name) === "en");
        const ar = props.find((prop) => nameOf(prop.name) === "ar");
        const zh = props.find((prop) => nameOf(prop.name) === "zh");
        if (fr && en && ar && zh && [fr, en, ar, zh].every((prop) =>
          /^\p{Regional_Indicator}{2}/u.test(literalText(prop.initializer) ?? ""))) {
          return; // Native language names and their flags are deliberately not translated.
        }
        if (fr && en && ar && zh) {
          leaves(fr.initializer);
          const sourceLeaves = new Map();
          const flatten = (node, prefix, output) => {
            const text = literalText(node);
            if (text !== undefined) return output.set(prefix, text);
            if (ts.isObjectLiteralExpression(node)) {
              node.properties.filter(ts.isPropertyAssignment).forEach((prop) =>
                flatten(prop.initializer, `${prefix}.${nameOf(prop.name)}`, output));
            }
            if (ts.isArrayLiteralExpression(node)) {
              node.elements.forEach((entry, index) => flatten(entry, `${prefix}.${index}`, output));
            }
          };
          flatten(fr.initializer, "", sourceLeaves);
          for (const prop of [en, ar, zh]) {
            const translatedLeaves = new Map();
            flatten(prop.initializer, "", translatedLeaves);
            for (const [key, text] of translatedLeaves) {
              const source = sourceLeaves.get(key);
              if (source) aliases[text.replace(/\s+/g, " ").trim()] = source.replace(/\s+/g, " ").trim();
            }
          }
          const collectPairs = (a, b) => {
            const av = literalText(a), bv = literalText(b);
            if (av !== undefined && bv !== undefined) {
              pairs.push([av, bv]);
              return;
            }
            if (ts.isObjectLiteralExpression(a) && ts.isObjectLiteralExpression(b)) {
              for (const prop of a.properties.filter(ts.isPropertyAssignment)) {
                const match = b.properties.filter(ts.isPropertyAssignment).find((p) => nameOf(p.name) === nameOf(prop.name));
                if (match) collectPairs(prop.initializer, match.initializer);
              }
            }
          };
          collectPairs(fr.initializer, en.initializer);
        }
      }
      if (filename.endsWith("/i18n.tsx")) {
        if (ts.isVariableDeclaration(node) && nameOf(node.name) === "fr" && node.initializer) leaves(node.initializer);
        if (ts.isArrayLiteralExpression(node) && node.elements.length === 4 && node.elements.every(ts.isStringLiteral)) {
          add(node.elements[0].text);
          pairs.push([node.elements[0].text, node.elements[1].text]);
        }
      }
      if (ts.isJsxText(node)) add(node.text);
      if ((ts.isStringLiteral(node) || ts.isTemplateExpression(node) || ts.isNoSubstitutionTemplateLiteral(node)) && !filename.endsWith("/i18n.tsx")) {
        const value = literalText(node);
        const parent = node.parent;
        const key = ts.isPropertyAssignment(parent) ? nameOf(parent.name) : "";
        const attribute = ts.isJsxAttribute(parent) ? nameOf(parent.name) : "";
        let languageConditional = false;
        let ancestor = node.parent;
        while (ancestor && !ts.isSourceFile(ancestor) && !ts.isFunctionLike(ancestor)) {
          if (ts.isConditionalExpression(ancestor) && /\blang\s*===/.test(ancestor.condition.getText(ast))) {
            languageConditional = true;
          }
          ancestor = ancestor.parent;
        }
        if (["title", "description", "label", "message", "placeholder", "aria-label", "alt", "answer", "question", "concern"].includes(key) ||
            ["title", "placeholder", "aria-label", "alt"].includes(attribute) ||
            languageConditional ||
            (ts.isJsxExpression(parent) && !ts.isJsxAttribute(parent.parent)) ||
            (/[àâçéèêëîïôùûüœ]/i.test(value) && value.includes(" ") && !/[#{}<>]|\b(?:const|className|rgba|linear-gradient)\b/.test(value))) {
          add(value);
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
  }
}
walkDirectory("client/src");
walkDirectory("shared");
walkDirectory("server");
const ordered = [...strings].sort();
ordered.forEach((text, index) => sources.push({ id: String(index), text }));
fs.writeFileSync("/tmp/bit-capital-locale-sources.json", JSON.stringify({ sources, pairs, aliases }, null, 2));
console.log(JSON.stringify({ strings: sources.length, pairs: pairs.length, bytes: JSON.stringify(sources).length }));
