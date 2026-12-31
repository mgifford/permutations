/*
 * Shared readability and editorial-diagnostic helpers.
 *
 * The Flesch and Flesch-Kincaid calculations are the same functions used by
 * the original readability harness. They are diagnostic tools, not proof of
 * understanding. The advisory diagnostics are heuristics too: they point a
 * human editor at text worth reading again. They do not decide meaning.
 */

export function syllables(word) {
  let w = String(word).toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = w.match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

export function splitSentences(text) {
  return String(text).split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 2);
}

export function wordTokens(text) {
  return String(text).split(/\s+/).filter(w => /[a-zA-Z0-9]/.test(w));
}

export function stats(text) {
  const sentenceList = splitSentences(text);
  const words = String(text).split(/\s+/).filter(w => /[a-zA-Z]/.test(w));
  const W = words.length;
  const S = Math.max(1, sentenceList.length);
  const Y = words.reduce((sum, w) => sum + syllables(w), 0);
  const asl = W / S;
  const asw = Y / Math.max(1, W);
  const ease = 206.835 - 1.015 * asl - 84.6 * asw;
  const grade = 0.39 * asl + 11.8 * asw - 15.59;
  const longest = sentenceList.slice().sort((a, b) =>
    wordTokens(b).length - wordTokens(a).length)[0] || "";
  return {
    W, S, asl, ease, grade, longest,
    longestLen: wordTokens(longest).length
  };
}

export const TECHNICAL_TERMS = [
  "WCAG", "ACT", "FPC", "ARIA", "DOM", "API", "JSON", "CSS", "HTML",
  "independent", "independence", "probability", "probabilities", "conditional",
  "denominator", "numerator", "marginal", "correlation", "correlated", "variance",
  "bound", "bounds", "serial reliability", "expected count", "constructed count",
  "prevalence", "sample", "heuristic", "stipulation", "reliability",
  "operational", "accessibility conformance", "success criterion", "criteria"
];

const COMMON_ABBREVIATIONS = new Set([
  "US", "UK", "AI", "ID", "IT", "OK", "PDF", "URL", "URLS", "TV", "AM", "PM",
  "CDC", "ACS", "POUR"
]);

const DEFINITION_CUES = /(?:—|–|\(|\bmeans\b|\bis\b|\bare\b|\bcalled\b|\bstands for\b|\bfor example\b)/i;

function escapeRe(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function finding(code, message, action) {
  return {
    diagnostic: code,
    reason: message,
    action
  };
}

export function diagnose(text, options = {}) {
  const technical = options.technical === true;
  const kind = options.kind || "prose";
  const clean = String(text).replace(/\s+/g, " ").trim();
  const findings = [];
  if (!clean) return findings;

  const sentenceList = splitSentences(clean);

  // Several percentages in one sentence make the reader compare quantities.
  sentenceList.forEach(sentence => {
    const matches = sentence.match(/\d+(?:\.\d+)?\s*%/g) || [];
    if (matches.length >= 2) {
      findings.push(finding(
        "multiple-percentages",
        "A sentence contains more than one percentage.",
        "Name what each percentage counts, split the comparison, or use one unit."
      ));
    }
  });

  // Precision that may be unnecessary for an introductory sentence.
  const precise = clean.match(/\b\d+\.\d{3,}\s*%|\b0\.\d{4,}\b/g) || [];
  if (precise.length) {
    findings.push(finding(
      "decimal-precision",
      "The text uses three or more decimal places.",
      "Give an approximate quantity first and keep the exact figure in a technical explanation."
    ));
  }

  // Abbreviations are legitimate in technical sections. Outside them, ask
  // whether the expansion has appeared nearby.
  if (!technical) {
    const abbreviations = [...new Set(clean.match(/\b[A-Z]{2,6}\b/g) || [])]
      .filter(a => !COMMON_ABBREVIATIONS.has(a));
    abbreviations.forEach(abbr => {
      const at = clean.indexOf(abbr);
      const windowText = clean.slice(Math.max(0, at - 90), at + abbr.length + 120);
      if (!DEFINITION_CUES.test(windowText)) {
        findings.push(finding(
          "unexplained-abbreviation",
          `The abbreviation “${abbr}” appears without an expansion nearby.`,
          "Spell it out on first use or link to a definition."
        ));
      }
    });
  }

  if (!technical) {
    const foundTerms = TECHNICAL_TERMS.filter(term =>
      new RegExp("\\b" + escapeRe(term) + "\\b", "i").test(clean));
    if (foundTerms.length >= 3) {
      findings.push(finding(
        "concept-cluster",
        "Several specialist terms appear in one short passage: " + foundTerms.join(", ") + ".",
        "Split the explanation and introduce one idea at a time."
      ));
    } else {
      foundTerms.forEach(term => {
        const at = clean.toLowerCase().indexOf(term.toLowerCase());
        const windowText = clean.slice(Math.max(0, at - 80), at + term.length + 130);
        if (!DEFINITION_CUES.test(windowText)) {
          findings.push(finding(
            "unexplained-term",
            `The term “${term}” may be unfamiliar here.`,
            "Use everyday wording, or define the term where it first appears."
          ));
        }
      });
    }
  }

  // Position-dependent instructions are fragile when the layout stacks.
  if (kind === "instruction" || kind === "control" || kind === "label") {
    if (/\b(click|press|select|choose|use|go to)\b[^.]{0,90}\b(left|right|above|below|beside|column)\b/i.test(clean)) {
      findings.push(finding(
        "spatial-instruction",
        "An instruction depends on left, right, above, below or column position.",
        "Name the control or describe the action without relying on position."
      ));
    }
  }

  if (kind === "prose" || kind === "paragraph") {
    const count = wordTokens(clean).length;
    if (count > 80 || sentenceList.length > 5) {
      findings.push(finding(
        "dense-paragraph",
        `A paragraph has ${count} words and ${sentenceList.length} sentences.`,
        "Split the paragraph or use a short list so the reader can follow one idea at a time."
      ));
    }
  }

  if (kind === "control" || kind === "label") {
    const count = wordTokens(clean).length;
    if (count > 12 || clean.length > 85) {
      findings.push(finding(
        "complex-control-label",
        `A control label is long (${count} words).`,
        "Shorten the visible label and move the explanation into helper text."
      ));
    }
  }

  return findings;
}

export const DIAGNOSTIC_TEXT = {
  "multiple-percentages": "more than one percentage in a sentence",
  "decimal-precision": "unnecessary decimal precision",
  "unexplained-abbreviation": "unexplained abbreviation",
  "unexplained-term": "unexplained technical term",
  "concept-cluster": "cluster of unfamiliar concepts",
  "spatial-instruction": "position-dependent instruction",
  "dense-paragraph": "dense paragraph",
  "complex-control-label": "overly complicated control label"
};

/* The self-tests below are part of the harness, not a substitute for review.
   They prove the diagnostics fire on clear examples and stay quiet on valid
   technical prose. */
export function selfTest() {
  const failures = [];
  const expect = (condition, message) => { if (!condition) failures.push(message); };
  const codes = (text, options) => diagnose(text, options).map(f => f.diagnostic);

  expect(codes("In 2024, 26.03% of users met 73.97% of checks.").includes("multiple-percentages"),
    "two percentages in one sentence are flagged");
  expect(codes("The result was 26.031% in the sample.").includes("decimal-precision"),
    "three decimal places are flagged");
  expect(codes("WCAG audits can take a long time.").includes("unexplained-abbreviation"),
    "an unexplained abbreviation is flagged outside a technical section");
  expect(codes("Use the toggle on the left to open the result.", { kind: "instruction" })
    .includes("spatial-instruction"),
    "a position-dependent instruction is flagged");
  expect(codes("The serial reliability model combines independent probabilities with a marginal bound and variance.")
    .includes("concept-cluster"),
    "a cluster of technical terms is flagged");
  expect(codes(Array(90).fill("word").join(" ") + ".").includes("dense-paragraph"),
    "a dense paragraph is flagged");

  // Legitimate exceptions.
  expect(!codes("Within WCAG 2.2, SC 2.5.7 Dragging Movements and the FPC 302.7 citation are named here.",
    { technical: true }).includes("unexplained-abbreviation"),
    "technical sections may use abbreviations");
  expect(!codes("The serial reliability model uses independent probabilities and a marginal bound.",
    { technical: true }).includes("concept-cluster"),
    "technical sections may use specialist terms");
  expect(!codes("About a 1 in 4 chance of meeting an error. That is about 26%.").includes("multiple-percentages"),
    "a plain frequency followed by one percentage is not a multiple-percentage sentence");
  expect(!codes("WCAG — the international accessibility standard — groups its rules.").includes("unexplained-abbreviation"),
    "an abbreviation defined in the same sentence is accepted");
  return failures;
}
