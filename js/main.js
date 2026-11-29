"use strict";

//  Start DOM Elements ---------------------------------------------
const $ = id => document.getElementById(id);

const variablesCount = $("variablesCount");
const equationsCount = $("equationsCount");
const mode = $("mode");
const inputGrid = $("inputGrid");
const solveBtn = $("solveBtn");
const clearBtn = $("clearBtn");
const statusMessage = $("statusMessage");
const matrixTable = $("matrixTable");
const stepsCard = $("stepsCard");
const stepsGrid = $("stepsGrid");
const stepsSection = $("stepsSection");
const toggleStepsBtn = $("toggleStepsBtn");
const resultBox = $("resultBox");
//  End DOM Elements ---------------------------------------------

let n = 3; // (Variables)
let m = 3; // (Equations)

const MOVES = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

/* ---------- Small DOM helpers ---------- */
const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
};

const tableRow = (tag, texts, cellClass = () => "") =>
    el("tr", {}, ...texts.map((text, c) => el(tag, { textContent: text, className: cellClass(c) })));

const getCell = (r, c) => inputGrid.querySelector(`input[data-r="${r}"][data-c="${c}"]`);

/* ---------- Input grid ---------- */
const focusCell = (r, c) => {
    const cell = getCell(r, c);

    if (cell) {
        cell.focus();
        cell.select();
    }
};

const focusNext = (r, c) => {
    const [nr, nc] = c < n ? [r, c + 1] : [r + 1, 0];

    nr >= m ? solve() : focusCell(nr, nc);
};

const handleKey = (e, r, c) => {
    if (e.key === "Enter") {
        e.preventDefault();
        focusNext(r, c);
    } else if (MOVES[e.key]) {
        e.preventDefault();
        focusCell(r + MOVES[e.key][0], c + MOVES[e.key][1]);
    }
};

const buildGrid = (clear = false) => {
    const old = {};

    inputGrid.querySelectorAll("input").forEach(inp => {
        old[`${inp.dataset.r},${inp.dataset.c}`] = inp.value;
    });

    n = Number(variablesCount.value);
    m = Number(equationsCount.value);

    inputGrid.classList.toggle("dense", n > 10);
    inputGrid.replaceChildren(
        el("tr", {}, el("th"), ...Array.from({ length: n + 1 }, (_, c) =>
            el("th", { textContent: c < n ? getVariableName(c) : "B" }))),
        ...Array.from({ length: m }, (_, r) =>
            el("tr", {}, el("th", { textContent: `Eq ${r + 1}` }), ...Array.from({ length: n + 1 }, (_, c) => {
                const inp = el("input", {
                    type: "text",
                    inputMode: "text",
                    placeholder: "0",
                    autocomplete: "off",
                    value: clear ? "" : old[`${r},${c}`] ?? ""
                });

                inp.dataset.r = r;
                inp.dataset.c = c;
                inp.addEventListener("keydown", e => handleKey(e, r, c));

                return el("td", {}, inp);
            })))
    );
};

const readMatrix = () => {
    let ok = true;

    const matrix = Array.from({ length: m }, (_, r) => Array.from({ length: n + 1 }, (_, c) => {
        const cell = getCell(r, c);
        const value = parseValue(cell.value);

        cell.classList.toggle("invalid", value === null);
        if (value === null) ok = false;

        return value;
    }));

    return ok ? matrix : null;
};

/* ---------- Rendering ---------- */
const renderMatrix = matrix => {
    const width = matrix[0].length;

    matrixTable.classList.toggle("dense", width > 10);
    matrixTable.replaceChildren(
        tableRow("th", Array.from({ length: width }, (_, c) => c < width - 1 ? getVariableName(c) : "B")),
        ...matrix.map(row => tableRow("td", row.map(formatFraction)))
    );
};

const buildStepMatrix = step => {
    const width = step.matrix[0].length;
    const table = el("table", {
        className: `step-matrix${width > 7 ? " compact" : ""}${width > 12 ? " tiny" : ""}`
    });

    table.append(...step.matrix.map((row, r) => tableRow("td", row.map(formatFraction), c =>
        [step.changed.includes(r) && "changed", r === step.pivotRow && c === step.pivotCol && "pivot"]
            .filter(Boolean).join(" "))));

    return table;
};

const renderSteps = list => stepsGrid.replaceChildren(...list.map((step, index) =>
    el("div", { className: `step-card${step.final ? " final" : ""}` },
        el("div", { className: "step-head" },
            el("span", { className: "step-num", textContent: step.final ? "✓" : String(index + 1) }),
            ...(step.title ? [el("span", { className: "step-title", textContent: step.title })] : [])),
        ...(step.ops.length ? [el("div", { className: "step-ops" }, ...step.ops.map(op =>
            el("div", { className: "op-line" },
                el("span", { className: "op-ar", textContent: op.ar }),
                el("span", { className: "op-f", textContent: op.f }))))] : []),
        el("div", { className: "step-matrix-wrap" }, buildStepMatrix(step)))));

const renderResult = res => {
    const titles = {
        none: "لا يوجد حل (No Solution)",
        unique: "يوجد حل وحيد (Unique Solution)",
        infinite: "يوجد عدد لا نهائي من الحلول (Infinitely Many Solutions)"
    };

    resultBox.className = `result-box ${res.type}`;
    resultBox.replaceChildren(el("h3", { textContent: titles[res.type] }));

    if (res.type === "none") {
        resultBox.append(el("p", {
            textContent: "النظام غير متسق: ظهر صف على الشكل [ 0 0 … 0 | b ] حيث b لا تساوي صفر."
        }));
        return;
    }

    if (res.type === "infinite") {
        resultBox.append(el("p", { textContent: `free variable : ${res.free.map(getVariableName).join(" , ")}` }));
    }

    const lines = res.type === "unique"
        ? res.x.map((v, i) => `${getVariableName(i)} = ${formatFraction(v)}`)
        : res.x.map((v, i) => res.free.includes(i)
            ? `${getVariableName(i)} = ${getVariableName(i)}  (free variable)`
            : `${getVariableName(i)} = ${expression(v, res.free)}`);

    resultBox.append(el("div", { className: "solution-list" },
        ...lines.map(textContent => el("div", { textContent }))));
};

const showSteps = show => {
    stepsSection.classList.toggle("hidden", !show);
    toggleStepsBtn.textContent = show ? "إخفاء خطوات الحل" : "إظهار خطوات الحل";
};

const resetOutput = () => {
    statusMessage.textContent = "في انتظار إدخال المعاملات...";
    showSteps(false);
    toggleStepsBtn.disabled = true;
    stepsCard.classList.add("hidden");
    stepsGrid.replaceChildren();
    resultBox.className = "result-box hidden";
    resultBox.replaceChildren();
};

/* ---------- Solve ---------- */

const solve = () => {
    const inputs = [...inputGrid.querySelectorAll("input")];

    // Check that every matrix cell is filled
    const emptyInputs = inputs.filter(inp => inp.value.trim() === "");

    if (emptyInputs.length > 0) {
        inputs.forEach(inp => {
            inp.classList.toggle("invalid", inp.value.trim() === "");
        });

        alert("من فضلك أدخل قيمة في جميع خانات المصفوفة قبل الحل.");

        emptyInputs[0].focus();
        return;
    }

    const matrix = readMatrix();

    if (!matrix) {
        alert("يوجد إدخال غير صالح (الخانات الحمراء). اكتب أرقامًا أو كسورًا مثل 1/2.");
        return;
    }

    const steps = computeSteps(matrix, mode.value === "RREF");

    statusMessage.textContent =
        "تم بناء المصفوفة. اضغط على زر إظهار الخطوات لمشاهدة الحل بالتفصيل.";

    stepsCard.classList.remove("hidden");

    renderMatrix(matrix);
    renderSteps(steps);

    toggleStepsBtn.disabled = false;

    renderResult(analyze(steps[steps.length - 1].matrix));
};


/* ---------- Examples ---------- */
const loadExample = ({ matrix }) => {
    variablesCount.value = matrix[0].length - 1;
    equationsCount.value = matrix.length;

    buildGrid(true);
    resetOutput();

    matrix.forEach((row, r) => row.forEach((value, c) => { getCell(r, c).value = value; }));

    solve();
    stepsCard.scrollIntoView({ behavior: "smooth" });
};

const renderExamples = () => {
    const labels = { unique: "حل وحيد", infinite: "عدد لا نهائي من الحلول", none: "لا يوجد حل" };

    $("examplesGrid").append(...getExamples().map(example =>
        el("div", { className: "example-card" },
            el("div", { className: "example-head" },
                el("h3", { textContent: example.title }),
                el("span", { className: `badge ${example.type}`, textContent: labels[example.type] })),
            el("div", { className: "example-equations" },
                ...example.matrix.map(row => el("div", { textContent: equationText(row) }))),
            el("div", { className: "example-answer" },
                el("strong", { textContent: "الحل: " }),
                el("span", { textContent: example.answer })),
            el("button", { className: "primary-btn", textContent: "جرّب المثال", onclick: () => loadExample(example) }))));
};

const wireTryButtons = () => document.querySelectorAll(".try-btn").forEach(btn =>
    btn.addEventListener("click", () => loadExample({ matrix: JSON.parse(btn.dataset.matrix) })));

/* ---------- Events & start ---------- */
[variablesCount, equationsCount].forEach(select =>
    select.addEventListener("change", () => { buildGrid(); resetOutput(); }));

mode.addEventListener("change", () => { if (!stepsCard.classList.contains("hidden")) solve(); });
solveBtn.addEventListener("click", solve);
clearBtn.addEventListener("click", () => { buildGrid(true); resetOutput(); });
toggleStepsBtn.addEventListener("click", () => showSteps(stepsSection.classList.contains("hidden")));

buildGrid();
renderExamples();
wireTryButtons();