
"use strict";

/* ---------- Exact fractions (BigInt) ---------- */
const gcd = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;

    while (b !== 0n) {
        [a, b] = [b, a % b];
    }

    return a;
};

const makeFrac = (num, den) => {
    if (den < 0n) {
        num = -num;
        den = -den;
    }

    const g = gcd(num, den) || 1n;

    return { n: num / g, d: den / g };
};

const ZERO = makeFrac(0n, 1n);
const ONE = makeFrac(1n, 1n);

const fadd = (a, b) => makeFrac(a.n * b.d + b.n * a.d, a.d * b.d);
const fsub = (a, b) => makeFrac(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => makeFrac(a.n * b.n, a.d * b.d);
const fdiv = (a, b) => {
    if (isZero(b)) {
        throw new RangeError("لا يمكن القسمة على صفر.");
    }

    return makeFrac(a.n * b.d, a.d * b.n);
};
const fneg = a => ({ n: -a.n, d: a.d });
const isZero = a => a.n === 0n;
const isOne = a => a.n === 1n && a.d === 1n;

/* ---------- Parsing & formatting ---------- */
const parseDecimal = s => {
    const match = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
    if (!match) return null;

    const intPart = match[2] || "";
    const fracPart = match[3] || "";
    if (intPart === "" && fracPart === "") return null;

    const exp = (match[4] ? Number(match[4]) : 0) - fracPart.length;
    if (Math.abs(exp) > 60) return null;

    let num = BigInt((intPart || "0") + fracPart);
    const den = exp < 0 ? 10n ** BigInt(-exp) : 1n;
    if (exp > 0) num *= 10n ** BigInt(exp);

    return makeFrac(match[1] === "-" ? -num : num, den);
};

const parseValue = text => {
    const s = text.trim().replace(/−/g, "-").replace(/\s+/g, "");

    if (s === "") return ZERO;
    if (!s.includes("/")) return parseDecimal(s);

    const parts = s.split("/");
    if (parts.length !== 2) return null;

    const [a, b] = parts.map(part => parseDecimal(part));

    return a === null || b === null || isZero(b) ? null : fdiv(a, b);
};

const formatFraction = value =>
    value.d === 1n ? value.n.toString() : `${value.n}/${value.d}`;

const coefText = value => {
    const text = formatFraction(value);

    return text.startsWith("-") || text.includes("/") ? `(${text})` : text;
};

const getVariableName = index => `x${index + 1}`;

const cloneMatrix = matrix => matrix.map(row => row.slice());

/* ---------- Gaussian / Gauss-Jordan elimination ---------- */
const findPivotRow = (matrix, r, col) => {
    const rest = matrix.slice(r);
    const withOne = rest.findIndex(row => isOne(row[col]));
    const nonZero = rest.findIndex(row => !isZero(row[col]));
    const k = withOne !== -1 ? withOne : nonZero;

    return k === -1 ? -1 : r + k;
};

const computeSteps = (original, gaussJordan) => {
    const result = [];
    const matrix = cloneMatrix(original);
    const rows = matrix.length;
    const cols = matrix[0].length;

    let r = 0;

    // آخر عمود هو عمود النتائج B وليس عمود متغير؛ لا نختاره Pivot.
    for (let col = 0; col < cols - 1 && r < rows; col++) {
        const p = findPivotRow(matrix, r, col);

        if (p === -1) continue;

        const colName = col < cols - 1 ? getVariableName(col) : "B";
        const record = (title, ops, changed) => result.push({
            title, ops, changed,
            matrix: cloneMatrix(matrix),
            pivotRow: r,
            pivotCol: col
        });

        if (p !== r) {
            const oldTop = matrix[r][col];
            const newTop = matrix[p][col];

            [matrix[r], matrix[p]] = [matrix[p], matrix[r]];

            const reason = isZero(oldTop) ? "يساوي صفر" : "لا يساوي 1";
            const title = isOne(newTop)
                ? `أول عنصر في عمود ${colName} ${reason}، والصف ${p + 1} يبدأ بـ 1، فنبدّل الصفين ليصبح الـ Leading 1 مباشرة بدون ضرب.`
                : `أول عنصر في عمود ${colName} يساوي صفر، فنبدّل مع الصف ${p + 1} (أول صف غير صفري في هذا العمود).`;

            record(title, [{
                ar: `تبديل الصف ${r + 1} مع الصف ${p + 1}`,
                f: `R${r + 1} ↔ R${p + 1}`
            }], [r, p]);
        }

        const pivot = matrix[r][col];

        if (!isOne(pivot)) {
            matrix[r] = matrix[r].map(x => fdiv(x, pivot));

            const k = coefText(fdiv(ONE, pivot));

            record(
                `نجعل أول عنصر في الصف ${r + 1} يساوي 1 (Leading 1) بضرب الصف في مقلوب ${formatFraction(pivot)}.`,
                [{ ar: `اضرب الصف ${r + 1} في ${k}`, f: `${k}R${r + 1} → R${r + 1}` }],
                [r]
            );
        }

        const ops = [];
        const changed = [];

        for (let i = gaussJordan ? 0 : r + 1; i < rows; i++) {
            const factor = matrix[i][col];

            if (i === r || isZero(factor)) continue;

            const pivotRow = matrix[r];
            matrix[i] = matrix[i].map((x, c) => fsub(x, fmul(factor, pivotRow[c])));

            const k = coefText(fneg(factor));

            ops.push({
                ar: `أضف ${k} × الصف ${r + 1} إلى الصف ${i + 1}`,
                f: `${k}R${r + 1} + R${i + 1} → R${i + 1}`
            });
            changed.push(i);
        }

        if (ops.length > 0) {
            record(
                gaussJordan
                    ? `نجعل باقي عناصر عمود ${colName} أصفاراً (أسفل وأعلى الـ Leading 1).`
                    : `نجعل العناصر أسفل الـ Leading 1 في عمود ${colName} أصفاراً.`,
                ops,
                changed
            );
        }

        r++;
    }

    result.push({
        title: gaussJordan
            ? "وصلنا إلى Reduced Row Echelon Form (Gauss-Jordan)"
            : "وصلنا إلى Row Echelon Form (Gaussian)",
        ops: [],
        matrix: cloneMatrix(matrix),
        changed: [],
        pivotRow: -1,
        pivotCol: -1,
        final: true
    });

    return result;
};

/* ---------- Solution analysis ---------- */
const analyze = matrix => {
    const n = matrix[0].length - 1;
    const pivotCols = [];
    const pivotRows = [];

    for (let i = 0; i < matrix.length; i++) {
        const lead = matrix[i].findIndex(v => !isZero(v));

        if (lead === -1) continue;
        if (lead === n) return { type: "none" };

        pivotRows.push(i);
        pivotCols.push(lead);
    }

    const free = [...Array(n).keys()].filter(c => !pivotCols.includes(c));
    const size = free.length + 1;
    const x = new Array(n).fill(null);

    free.forEach((c, k) => {
        x[c] = new Array(size).fill(ZERO);
        x[c][k + 1] = ONE;
    });

    for (let k = pivotRows.length - 1; k >= 0; k--) {
        const i = pivotRows[k];
        const p = pivotCols[k];
        const v = new Array(size).fill(ZERO);

        v[0] = matrix[i][n];

        for (let j = p + 1; j < n; j++) {
            const a = matrix[i][j];

            if (isZero(a)) continue;

            for (let t = 0; t < size; t++) {
                v[t] = fsub(v[t], fmul(a, x[j][t]));
            }
        }

        x[p] = v.map(value => fdiv(value, matrix[i][p]));
    }

    return free.length === 0
        ? { type: "unique", x: x.map(v => v[0]) }
        : { type: "infinite", x, free };
};

const expression = (vec, free) => {
    let text = isZero(vec[0]) ? "" : formatFraction(vec[0]);

    free.forEach((col, k) => {
        const a = vec[k + 1];

        if (isZero(a)) return;

        const negative = a.n < 0n;
        const abs = negative ? fneg(a) : a;
        const coef = isOne(abs) ? "" : abs.d === 1n ? abs.n.toString() : `(${formatFraction(abs)})`;
        const term = coef + getVariableName(col);

        text += text === ""
            ? (negative ? "−" : "") + term
            : (negative ? " − " : " + ") + term;
    });

    return text === "" ? "0" : text;
};

/* ---------- Examples data ---------- */
const tridiagonalSystem = size => Array.from({ length: size }, (_, i) =>
    Array.from({ length: size + 1 }, (_, j) => {
        if (j === size) return i === 0 || i === size - 1 ? 1 : 0;
        if (j === i) return 2;
        return Math.abs(i - j) === 1 ? -1 : 0;
    }));

const getExamples = () => [
    {
        title: "مثال 1: نظام 3 × 3",
        type: "unique",
        matrix: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
        answer: "x1 = 1 , x2 = 2 , x3 = 3"
    },
    {
        title: "مثال 2: يحتاج تبديل صفوف",
        type: "unique",
        matrix: [[0, 2, 1, 5], [1, 1, 1, 6], [2, -1, 1, 6]],
        answer: "x1 = 2 , x2 = 1 , x3 = 3"
    },
    {
        title: "مثال 3: نظام 4 × 4",
        type: "unique",
        matrix: [[1, 1, 1, 1, 2], [2, -1, 0, 1, 3], [0, 1, -1, 2, -3], [1, 0, 2, 1, 5]],
        answer: "x1 = 1 , x2 = -1 , x3 = 2 , x4 = 0"
    },
    {
        title: "مثال 4: نظام 2 × 2 بحل كسري",
        type: "unique",
        matrix: [[1, 2, 1], [3, 1, 2]],
        answer: "x1 = 3/5 , x2 = 1/5"
    },
    {
        title: "مثال 5: عدد لا نهائي من الحلول",
        type: "infinite",
        matrix: [[1, 2, -1, 3], [2, 4, -2, 6], [1, 1, 1, 4]],
        answer: "x1 = 5 − 3x3 , x2 = -1 + 2x3 , x3 = x3 (Free Variable), leading لأنه مفيش في عموده."
    },
    {
        title: "مثال 6: لا يوجد حل",
        type: "none",
        matrix: [[1, 1, 1, 3], [2, 2, 2, 5], [1, -1, 0, 0]],
        answer: "لا يوجد حل (ظهر صف [ 0 0 0 | 1 ])"
    },
    {
        title: "مثال 7: معادلات أكثر من المجهولات (متسق)",
        type: "unique",
        matrix: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2], [3, 1, 2, 11]],
        answer: "x1 = 1 , x2 = 2 , x3 = 3"
    },
    {
        title: "مثال 8: معادلات أكثر من المجهولات (غير متسق)",
        type: "none",
        matrix: [[1, 1, 2], [1, -1, 0], [2, 1, 4]],
        answer: "لا يوجد حل (ظهر صف [ 0 0 | 1 ])"
    },
    {
        title: "مثال 9: نظام متجانس (كل B = 0)",
        type: "infinite",
        matrix: [[1, 2, -1, 0], [2, 1, 1, 0], [1, -1, 2, 0]],
        answer: "x1 = −x3 , x2 = x3 , x3 = x3 (Free Variable)"
    },
    {
        title: "مثال 10: متغيران حران",
        type: "infinite",
        matrix: [[1, 1, 1, 1, 4], [1, -1, 1, -1, 0]],
        answer: "x1 = 2 − x3 , x2 = 2 − x4 , x3 = x3 (Free Variable) , x4 = x4 (Free Variable)"
    },
    {
        title: "مثال 11: نظام يحتوي على صف أصفار",
        type: "infinite",
        matrix: [[1, 1, 1, 3], [0, 0, 0, 0], [1, -1, 0, 0]],
        answer: "x1 = 3/2 − (1/2)x3 , x2 = 3/2 − (1/2)x3 , x3 = x3 (Free Variable)"
    },
    {
        title: "مثال 12: معادلة واحدة بمجهولين",
        type: "infinite",
        matrix: [[1, 1, 3]],
        answer: "x1 = 3 − x2 , x2 = x2 (Free Variable)"
    },
    {
        title: "مثال 13: معادلة واحدة بمجهول واحد",
        type: "unique",
        matrix: [[2, 6]],
        answer: "x1 = 3"
    },
    {
        title: "مثال 14: نظام 5 × 5",
        type: "unique",
        matrix: [[2, 1, 0, 0, 1, 9], [1, 3, 1, 0, 0, 10], [0, 1, 4, 1, 0, 18], [0, 0, 1, 5, 1, 28], [1, 0, 0, 1, 6, 35]],
        answer: "x1 = 1 , x2 = 2 , x3 = 3 , x4 = 4 , x5 = 5"
    },
    {
        title: "مثال 15: نظام 10 × 10",
        type: "unique",
        matrix: tridiagonalSystem(10),
        answer: "x1 = x2 = x3 = x4 = x5 = x6 = x7 = x8 = x9 = x10 = 1"
    },
    {
        title: "مثال 16: نظام 20 × 20 (أقصى حجم)",
        type: "unique",
        matrix: tridiagonalSystem(20),
        answer: "x1 = x2 = x3 = ... = x20 = 1"
    }
];

const equationText = row => {
    const count = row.length - 1;
    let text = "";

    for (let c = 0; c < count; c++) {
        const a = row[c];

        if (a === 0) continue;

        const term = (Math.abs(a) === 1 ? "" : Math.abs(a)) + getVariableName(c);

        text += text === ""
            ? (a < 0 ? "-" : "") + term
            : (a < 0 ? " - " : " + ") + term;
    }

    return `${text || "0"} = ${row[count]}`;
};
