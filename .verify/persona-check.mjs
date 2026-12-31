import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

/* Persona realism checks: curated single and combined teaching situations,
   rare multiple permanent constraints, relatable temporary/situational
   examples, explicit override behaviour and active-domain-only narrative. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }
function throws(fn, msg) {
  let threw = false;
  try { fn(); } catch (e) { threw = true; }
  ok(threw, msg);
}
const close = (a, b) => Math.abs(a - b) < 1e-12;
const clone = value => JSON.parse(JSON.stringify(value));

const root = path.resolve(import.meta.dirname, "..");
const simHtml = fs.readFileSync(path.join(root, "cumulative-accessibility-risk-simulator.html"), "utf8");
const scriptSrc = new JSDOM(simHtml).window.document.querySelector("script").textContent;
const dom = new JSDOM(simHtml, { runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
const doc = window.document;
const runnable = scriptSrc.replace(
  /if \(document\.readyState === "loading"\) \{[\s\S]*?\}\s*else \{\s*boot\(\);\s*\}/,
  "boot();"
);
try {
  new window.Function(runnable).call(window);
} catch (e) {
  fails++;
  msgs.add("page-two script threw: " + e.message);
}
const h = window.__persona;
ok(!!h, "page two exposes the persona harness hooks");

if (h) {
  const scenarios = h.scenarios;
  const scenario = id => scenarios.find(s => s.id === id);
  const totalWeight = scenarios.reduce((sum, s) => sum + s.weight, 0);
  const permanentCount = s => Object.values(s.constraints)
    .filter(c => c.level === "Permanent").length;

  /* ---- 1. Curated scenario structure ---- */
  ok(Array.isArray(scenarios) && scenarios.length === 16,
     "the teaching set contains sixteen curated scenarios");
  ok(totalWeight === 100, `scenario weights total 100 (got ${totalWeight})`);
  const ids = new Set(scenarios.map(s => s.id));
  ok(ids.size === scenarios.length, "scenario ids are unique");
  scenarios.forEach(s => {
    const keys = Object.keys(s.constraints);
    ok(keys.length >= 1 && keys.length <= 2,
       `${s.id} has one or two active constraints (got ${keys.length})`);
    keys.forEach(k => {
      ok(["vision", "motor", "cognition", "hearing"].includes(k),
         `${s.id} uses a known Persona Spectrum domain (${k})`);
      ok(["Permanent", "Temporary", "Situational"].includes(s.constraints[k].level),
         `${s.id} uses a known level in ${k}`);
    });
    ok(s.weight > 0 && Number.isFinite(s.weight), `${s.id} has a positive weight`);
  });

  /* Every domain and level is still represented in the random draw. */
  [["vision", "Permanent"], ["vision", "Temporary"], ["vision", "Situational"],
   ["motor", "Permanent"], ["motor", "Temporary"], ["motor", "Situational"],
   ["cognition", "Permanent"], ["cognition", "Temporary"], ["cognition", "Situational"],
   ["hearing", "Permanent"], ["hearing", "Temporary"], ["hearing", "Situational"]]
    .forEach(([domain, level]) => {
      ok(scenarios.some(s => s.constraints[domain] &&
         s.constraints[domain].level === level),
         `the teaching set still includes ${domain} ${level}`);
    });

  /* ---- 2. Multiple permanent constraints are deliberately rare ---- */
  const multiPermanent = scenarios.filter(s => permanentCount(s) >= 2);
  ok(multiPermanent.length === 1,
     `one curated scenario carries two permanent constraints (got ${multiPermanent.length})`);
  ok(multiPermanent[0].id === "blind-and-keyboard-only",
     "the two-permanent teaching case is the named rare scenario");
  const multiShare = multiPermanent[0].weight / totalWeight;
  ok(multiShare <= 0.02,
     `the two-permanent case is at most 2% of the teaching draw (got ${(multiShare * 100).toFixed(1)}%)`);
  scenarios.forEach(s => {
    if (s.id !== "blind-and-keyboard-only") {
      ok(permanentCount(s) <= 1,
         `${s.id} does not add a second permanent constraint`);
    }
  });

  /* A deterministic grid of rolls confirms the weight is not merely claimed. */
  let rareHits = 0;
  for (let i = 0; i < 1000; i++) {
    const chosen = h.chooseScenario((i + 0.5) / 1000);
    if (permanentCount(chosen) >= 2) rareHits++;
  }
  ok(rareHits > 0 && rareHits <= 20,
     `the two-permanent case is reachable but uncommon in 1,000 fixed rolls (got ${rareHits})`);

  /* ---- 3. Relatable temporary and situational examples ---- */
  const parent = scenario("new-parent-presentation");
  ok(!!parent, "the new-parent presentation scenario exists");
  if (parent) {
    ok(parent.constraints.motor && parent.constraints.motor.level === "Situational" &&
       /parent|baby|auditorium|presentation/i.test(parent.constraints.motor.name + " " +
         parent.constraints.motor.note),
       "the new-parent scenario describes an auditorium presentation and a baby");
    ok(parent.constraints.cognition && parent.constraints.cognition.level === "Situational",
       "the new-parent scenario includes situational divided attention");
    ok(!parent.constraints.motor.name.toLowerCase().includes("toddler") ||
       parent.constraints.cognition.name.toLowerCase().includes("baby") ||
       parent.constraints.motor.note.toLowerCase().includes("baby"),
       "the new-parent situation is written as its own context");
  }
  const cold = scenario("senior-head-cold");
  ok(!!cold, "the senior head-cold scenario exists");
  if (cold) {
    ok(cold.constraints.hearing && cold.constraints.hearing.level === "Temporary" &&
       /head cold|blocked ears/i.test(cold.constraints.hearing.name + " " +
         cold.constraints.hearing.note),
       "the head-cold scenario includes temporary blocked ears");
    ok(cold.constraints.cognition && cold.constraints.cognition.level === "Temporary",
       "the head-cold scenario includes temporary tiredness or fog");
  }

  /* ---- 4. Selection, validation and rates ---- */
  ok(h.chooseScenario(0).id === scenarios[0].id, "a zero roll selects the first scenario");
  ok(h.chooseScenario(0.999999).id === scenarios[scenarios.length - 1].id,
     "a near-one roll selects the last scenario");
  let running = 0;
  scenarios.forEach(s => {
    const roll = (running + s.weight / 2) / totalWeight;
    ok(h.chooseScenario(roll).id === s.id,
       `roll ${roll.toFixed(4)} selects ${s.id}`);
    running += s.weight;
  });
  throws(() => h.chooseScenario(-0.1), "a negative scenario roll is rejected");
  throws(() => h.chooseScenario(1), "a scenario roll of 1 is rejected");
  throws(() => h.chooseScenario(Number.NaN), "a NaN scenario roll is rejected");

  const parentPersona = h.personaFromScenario(parent, {});
  ok(parentPersona.domains.join(",") === "motor,cognition",
     "the new-parent persona exposes only its two active domains");
  ok(close(h.personaRate(parentPersona), 0.002 * (1.6 + 1.2)),
     "the new-parent per-step chance uses only its active domains");
  const coldPersona = h.personaFromScenario(cold, {});
  ok(coldPersona.domains.join(",") === "cognition,hearing",
     "the head-cold persona exposes only its two active domains");
  ok(close(h.personaRate(coldPersona), 0.002 * (0.8 + 1.2)),
     "the head-cold per-step chance uses only its active domains");
  const singleVision = h.personaFromScenario(scenario("screen-reader"), {});
  ok(singleVision.domains.join(",") === "vision",
     "a single-constraint scenario exposes one active domain");
  ok(close(h.personaRate(singleVision), 0.002 * 1.9 * 1.25),
     "a single permanent vision constraint uses its illustrative weight");
  const twoPermanent = h.personaFromScenario(scenario("blind-and-keyboard-only"), {});
  ok(twoPermanent.domains.length === 2 &&
     twoPermanent.domains.every(d => twoPermanent.byDomain[d].level === "Permanent"),
     "the rare teaching case keeps two permanent constraints");
  throws(() => h.personaFromScenario(scenario("screen-reader"), { vision: "Occasional" }),
         "an unknown manual constraint is rejected");

  /* ---- 5. Manual overrides add or replace; random nudges never add permanence ---- */
  const pinned = h.personaFromScenario(scenario("screen-reader"), { hearing: "Temporary" });
  ok(pinned.domains.join(",") === "vision,hearing" &&
     pinned.byDomain.hearing.level === "Temporary",
     "pinning a domain adds that constraint to the drawn situation");
  const replaced = h.personaFromScenario(scenario("screen-reader"), {
    vision: "Situational", hearing: "Temporary"
  });
  ok(replaced.byDomain.vision.level === "Situational" &&
     replaced.domains.includes("hearing"),
     "pinning replaces a drawn constraint and adds another");
  const nudged = h.addNudgeConstraint(clone(singleVision), "motor");
  ok(nudged.domains.includes("motor") && nudged.domains.includes("vision"),
     "the unpinned nudge can add a second active domain");
  ok(nudged.byDomain.motor.level !== "Permanent",
     "the unpinned nudge never adds a second permanent constraint");
  const already = h.addNudgeConstraint(clone(singleVision), "vision");
  ok(already.domains.join(",") === "vision",
     "the nudge leaves an already-active domain unchanged");
  const noThird = h.addNudgeConstraint(clone(parentPersona), "hearing");
  ok(noThird.domains.length === 2,
     "the unpinned nudge does not add a third active domain to a combined scenario");

  /* ---- 6. Active-domain narratives and barriers stay safe ---- */
  const state = h.getState();
  state.persona = parentPersona;
  state.pPersona = h.personaRate(parentPersona);
  ok(h.exposureForPersona("vision") === 0 && h.exposureForPersona("hearing") === 0,
     "inactive domains have no persona exposure");
  ok(h.exposureForPersona("motor") > 0 && h.exposureForPersona("cognition") > 0,
     "active domains retain their exposure");
  const barriers = h.applicableBarriers(parentPersona, "standard");
  ok(Array.isArray(barriers), "applicableBarriers accepts a persona with inactive domains");
  state.persona = singleVision;
  state.pPersona = h.personaRate(singleVision);
  const singleBarriers = h.applicableBarriers(singleVision, "standard");
  ok(singleBarriers.some(b => b.id === "english-only"),
     "a language barrier is still considered when cognition is not an active constraint");
  state.persona = coldPersona;
  state.pPersona = h.personaRate(coldPersona);
  const situational = h.personaFromScenario(scenario("financial-crisis"), {});
  const situationalBarriers = h.applicableBarriers(situational, "standard");
  ok(!situationalBarriers.some(b => b.id === "english-only"),
     "language barrier stays excluded for the situational cognition teaching case");

  /* ---- 7. The rendered card follows the active situation ---- */
  state.persona = parentPersona;
  state.pPersona = h.personaRate(parentPersona);
  h.renderPersona();
  const cardText = doc.getElementById("personaCard").textContent.replace(/\s+/g, " ");
  ok(/Illustrative persona/.test(cardText), "the persona card renders its heading");
  ok(/Motor \/ Touch/.test(cardText) && /Cognition/.test(cardText),
     "the persona card renders the active domains");
  ok(!/Vision/.test(cardText) && !/Hearing \/ Speech/.test(cardText),
     "the persona card omits inactive domains");
  ok(/across 2 active domains/.test(cardText),
     "the card states the number of active domains");
  ok(/p = 0\.0056/.test(cardText),
     "the card prints the active-domain per-step chance");
  ok(/not prevalence estimates|not a prevalence estimate/i.test(cardText),
     "the card labels the scenario mix as a teaching assumption, not prevalence data");
  ok(/New parent at a presentation/.test(cardText) &&
     /head cold/i.test(simHtml),
     "the relatable scenarios are visible in the artefact");

  state.persona = singleVision;
  state.pPersona = h.personaRate(singleVision);
  h.renderPersona();
  const oneText = doc.getElementById("personaCard").textContent.replace(/\s+/g, " ");
  ok(/across 1 active domain/.test(oneText),
     "a single-constraint persona is described as one active domain");
  ok(!/Motor \/ Touch|Cognition|Hearing \/ Speech/.test(oneText),
     "a single-constraint card does not imply the other domains are active");
}

console.log("=== Persona realism and teaching scenarios ===");
console.log("16 curated scenarios | one rare two-permanent case | relatable temporary and situational examples");
console.log(fails === 0 ? "ALL PERSONA ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
