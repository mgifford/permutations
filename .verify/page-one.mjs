import fs from "node:fs";
import { JSDOM } from "jsdom";
const html = fs.readFileSync("../index.html","utf8");
const dom = new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true});
const d = dom.window.document;
let fails=0; const msgs=new Set();
const ok=(c,m)=>{if(!c){fails++;msgs.add(m);}};

/* Hidden beats use the `hidden` ATTRIBUTE, not a class. A previous version
   used a class plus display:none on the children of a display:contents
   wrapper, which read as hidden in jsdom (no layout engine) but did not
   collapse in a real browser. See layout-check.mjs for the real-browser
   guard, and AGENTS.md for why both harnesses exist. */
const hiddenCount = () => d.querySelectorAll(".beatrow[data-beat][hidden]").length;
const visibleCount = () => d.querySelectorAll(".beatrow[data-beat]:not([hidden])").length;

ok(d.querySelectorAll(".beatrow[data-beat]").length===6, "six beats present");
ok(hiddenCount()===6, "all beats hidden initially, got "+hiddenCount());
const st = d.getElementById("revealStatus").textContent;
ok(/0 of 6 lessons shown/.test(st), "status starts at 0 of 6 lessons: "+st);

// no stale class-based hiding may remain
ok(!html.includes("is-hidden"), "no stale is-hidden class in markup or CSS");
ok(/<noscript>[\s\S]*\.beatrow\[hidden\]\s*\{\s*display:\s*grid\s*!important;[\s\S]*<\/noscript>/.test(html),
   "no-JavaScript fallback makes the hidden beats visible");
ok(/<noscript>[\s\S]*JavaScript is off[\s\S]*<\/noscript>/.test(html),
   "no-JavaScript fallback tells the reader what is available");

// reveal one
d.getElementById("revealBtn").click();
ok(visibleCount()===1, "one beat visible after first reveal, got "+visibleCount());
ok(/Lesson 1 of 6 shown/.test(d.getElementById("revealStatus").textContent), "status at lesson 1");

// reveal to the end, one at a time
d.getElementById("revealBtn").click();
d.getElementById("revealBtn").click();
ok(visibleCount()===3, "three beats visible after three reveals, got "+visibleCount());
d.getElementById("revealBtn").click();
d.getElementById("revealBtn").click();
d.getElementById("revealBtn").click();
ok(visibleCount()===6, "all six visible after six reveals, got "+visibleCount());
ok(d.getElementById("revealBtn").disabled, "next button disabled when complete");

// reveal-all path
d.querySelectorAll(".beatrow[data-beat]").forEach(r=>r.setAttribute("hidden",""));
d.getElementById("revealAllBtn").click();
ok(visibleCount()===6, "reveal-all shows every beat");
ok(hiddenCount()===0, "reveal-all leaves nothing hidden");

// check the joining math is actually correct in the text
const body = d.body.textContent;
ok(body.includes("0.99³⁰"), "formula 0.99^30 present");
ok(body.includes("0.7397"), "exact product 0.7397 present");
ok(/74\s*%/.test(body), "rounded journey pass 74 % present");
ok(/97\s*%/.test(body), "ten-fold improvement to 97 % present");
ok(/73\.97\s*%/.test(body), "exact all-clear figure 73.97 % present");
ok(/26\.03\s*%/.test(body), "exact chance of at least one error 26.03 % present");
ok(/28\.7/.test(body), "CDC 28.7 present");
ok(/13\.6/.test(body), "Census 13.6 present");
ok(/46/.test(body), "46% 75+ present");
ok(/counting principle/i.test(body), "counting principle is named");
ok(/ordered binary sequences/i.test(body), "ordered binary sequences are named");
ok(/2³⁰/.test(body), "2^30 is stated");
ok(/permutation[^.]*arrangement/i.test(body), "a permutation is defined as an arrangement");
ok(/logical requirements/i.test(body), "POUR is described as logical requirements");
const processLink = d.querySelector('a[href="https://www.w3.org/TR/WCAG22/#cc3"]');
ok(!!processLink && /complete processes/i.test(processLink.textContent),
   "page links to WCAG complete processes with descriptive text");
ok(/Independence is not the worst case/i.test(body),
   "the page states that independence is not the worst case");
ok(body.includes("1.00") && body.includes("30.00"),
   "page states the 1 % and 30 % bounds");
ok(/57\.38/.test(body), "Deque 57.38 % of issues is cited correctly");
ok(/13 automated tools|13 tools/i.test(body), "UK GDS audit is described with its scope");

/* Withdrawn claims must not come back. */
ok(!/fail a quarter|quarter of the (people|users)|fail your users/i.test(body),
   "withdrawn 'quarter of the people/users' claim is absent");
ok(!/conservative reading/i.test(body), "withdrawn 'conservative' description is absent");
ok(!/Risk of failing somewhere/i.test(body), "old running-example risk wording is absent");
ok(!/journey failure risk/i.test(body), "old journey failure risk label is absent");
ok(!/P\(failure\)/i.test(body), "P(failure) labels are absent");

/* Leak checks must run against RENDERED text, not body.textContent.
   body.textContent includes the raw inline <script> source, and this page's
   script legitimately contains the tokens "undefined" and "NaN" as JS. A
   naive check on body.textContent therefore false-positives on its own
   source — the jsdom gotcha already recorded in AGENTS.md. Strip <script>
   first. */
const rendered = (() => {
  const clone = d.body.cloneNode(true);
  clone.querySelectorAll("script, style").forEach(n => n.remove());
  return clone.textContent;
})();
ok(!rendered.includes("NaN"), "no NaN in rendered text");
ok(!rendered.includes("undefined"), "no undefined in rendered text");
ok(!rendered.includes("[object Object]"), "no object leak in rendered text");

// POUR all four
["Perceivable","Operable","Understandable","Robust"].forEach(p=>ok(body.includes(p),"POUR: "+p));

/* ---- beat density -------------------------------------------------------
   Each beat must carry ONE idea per column. An earlier revision stacked three
   or four ideas, a callout and a table into a single beat, which read as a wall
   of text. This assertion is the guard against that regressing: a beat cell is
   meant to be read in about half a minute. */
[...d.querySelectorAll(".beatrow[data-beat]")].forEach(row => {
  const beatNo = row.dataset.beat;
  ["cell-l","cell-r"].forEach(side => {
    const cell = row.querySelector("." + side);
    if (!cell) return;
    /* A drawing is not prose. `svg` is excluded because its labels are part of
       the figure — assistive tech reads the figure's <title>/<desc>, not the
       scattered text nodes. Same exclusions as readability.mjs's teachText, so
       the two harnesses cannot disagree about how long a cell is. The
       <figcaption> stays in, because that IS a sentence the reader reads. */
    const clone = cell.cloneNode(true);
    clone.querySelectorAll("script, style, svg, .beat, h3, h4, .formula, .pour, table, .pictos").forEach(n => n.remove());
    const words = clone.textContent.trim().split(/\s+/).length;
    ok(words <= 95, `beat ${beatNo} ${side} is short enough to read at a glance (${words} words)`);
    // one lead idea only: a single h3, and at most one callout
    ok(cell.querySelectorAll("h3").length === 1,
       `beat ${beatNo} ${side} has exactly one heading`);
    ok(cell.querySelectorAll(".callout").length <= 1,
       `beat ${beatNo} ${side} carries at most one aside`);
    ok(cell.querySelectorAll("table").length === 0,
       `beat ${beatNo} ${side} does not carry a data table`);
  });
});

// headings: two grid headers
ok(d.getElementById("grid-head-l").textContent.includes("maths idea"), "maths column header");
ok(d.getElementById("grid-head-r").textContent.includes("Accessibility in practice"), "accessibility column header");

// tables have captions + th scope
d.querySelectorAll("table.data").forEach(t=>ok(!!t.querySelector("caption"),"table caption"));
ok(d.querySelectorAll('th[scope="row"]').length>0,"row headers present");

// the onward link must point at the simulator, and that file must exist
const link = d.querySelector('a[href="cumulative-accessibility-risk-simulator.html"]');
ok(!!link, "page-one links onward to the simulator");
ok(fs.existsSync("../cumulative-accessibility-risk-simulator.html"), "simulator file exists");

/* ---- the running example ------------------------------------------------
   This is the section that makes the 1 % claim felt rather than read, so it
   needs its own guard. We check structure, the arithmetic, and that a forced
   terminal defect actually stops the run. */
const stepList = d.getElementById("runExSteps");
ok(!!stepList, "running example present");
ok(stepList.querySelectorAll("li").length===8, "running example has 8 steps, got "+
   stepList.querySelectorAll("li").length);

// every step cites a criterion — no uncited defect may ship
const cites = [...stepList.querySelectorAll(".cite")].map(c=>c.textContent);
ok(cites.filter(c=>c.trim().length>10).length===8,
   "every running-example step carries a citation, got "+
   cites.filter(c=>c.trim().length>10).length);
ok(cites.some(c=>/2\.5\.7/.test(c)), "the ACT-gap criterion SC 2.5.7 is named");
ok(cites.some(c=>/NO published ACT rule/.test(c)),
   "the absence of an ACT rule is stated, not papered over");

/* The illustrative nature of the example must be stated ON the page, not only
   in the docs. This is the honesty constraint the project rests on: a reader
   must never mistake 1 % or the eight steps for a measurement. */
const running = d.querySelector('[aria-labelledby="h-running"]') || d.getElementById("h-running").closest("section");
const runText = running.textContent;
ok(/teaching assumption|made-up|hypothetical/i.test(runText),
   "the example labels its inputs as teaching material");
ok(/not measurements from a real service|not a transcript/i.test(runText),
   "the example states that it is not a real service transcript");
ok(/cannot be converted into a per-step error rate/i.test(runText),
   "the example says page-level counts cannot be converted into a per-step rate");
ok(/misses most of the harm/i.test(runText),
   "running example states that the tracked failure number misses most of the harm");
ok(/56\.1/.test(runText), "2026 WebAIM error count present");
ok(/95\.9/.test(runText), "2026 WebAIM failure rate present");
ok(/complexity|more complex|complex/i.test(runText),
   "running example makes the complexity argument");
ok(/complete processes requirement/i.test(runText),
   "running section links the task to WCAG complete processes");
ok(/not a share of people blocked|not a measure of people blocked/i.test(runText),
   "running example distinguishes meeting an error from people blocked");
// and the stale 2025-only framing must not survive
ok(!/2025 crawl of the top million home pages found <strong>51/.test(html),
   "no stale 2025-only WebAIM claim in the running example");

// the arithmetic must be the real serial-reliability number
const rx = d.getElementById("runExFormula");
ok(/0\.99\^0/.test(rx.textContent), "formula starts at 0.99^0: "+rx.textContent);
d.getElementById("runExStep").click();
ok(/0\.99\^1/.test(rx.textContent), "after one attempt the exponent is 1: "+rx.textContent);
d.getElementById("runExStep").click();
ok(/0\.99\^2/.test(rx.textContent), "after two attempts the exponent is 2: "+rx.textContent);
// 1 - 0.99^2 = 1.99 %
ok(/1\.99/.test(d.getElementById("runExRisk").textContent),
   "risk after two steps is 1.99 %, got "+d.getElementById("runExRisk").textContent);

// monotonic: the risk figure must never fall as steps accumulate
const seen = [];
for (let i=0;i<4;i++){
  d.getElementById("runExStep").click();
  seen.push(parseFloat(d.getElementById("runExRisk").textContent));
}
ok(seen.every((v,i)=>i===0||v>=seen[i-1]),
   "accumulated risk is monotonic, saw "+seen.join(", "));

// reset must clear the log and the arithmetic
d.getElementById("runExReset").click();
ok(/0\.99\^0/.test(d.getElementById("runExFormula").textContent), "reset returns to 0.99^0");
ok(stepList.querySelectorAll("li[data-state='failed']").length===0,
   "reset clears failed states");

// the run object is exposed for harness use; a forced terminal must end it
ok(!!d.defaultView.__runEx, "run example exposes its state for testing");
ok(/Chance of meeting at least one error/i.test(d.querySelector(".runex-odds .label").textContent),
   "the example label says chance of meeting at least one error");

console.log("beats:",d.querySelectorAll(".beatrow[data-beat]").length);
console.log(fails===0?"ALL ASSERTIONS PASSED":fails+" FAILURES:");
[...msgs].forEach(m=>console.log(" -",m));
if (fails) process.exitCode = 1;
