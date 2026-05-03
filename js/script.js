const plotGeo = document.getElementById('plot-geo');
const plotCurves = document.getElementById('plot-curves');
const comboSelect = document.getElementById('comboSelect');
const aSlider = document.getElementById('aSlider');
const aValueDisplay = document.getElementById('aValueDisplay');
const activeCurveDisplay = document.getElementById('activeCurveDisplay');

let validCombinations = [];

aSlider.addEventListener('input', function (e) {
    let a = parseFloat(e.target.value);
    if (a < 0.01) { a = 0.01; aSlider.value = a; }
    if (a > 1.00) { a = 1.00; aSlider.value = a; }

    aValueDisplay.innerText = `(a = ${a.toFixed(2)})`;

    if (!comboSelect.value) return;

    let val = comboSelect.value.split(',');
    let base = parseInt(document.getElementById('baseTriangles').value);
    let params = base === 3 ? [parseInt(val[0]), parseInt(val[1]), parseInt(val[2])] : [parseInt(val[0]), parseInt(val[1]), val[2]];

    let b = calculateB(a, params, base);
    updateGeometry(a, b, params, base);
});

function toFraction(decimal) {
    if (!decimal || isNaN(decimal)) return "0";
    let sign = decimal < 0 ? -1 : 1;
    decimal = Math.abs(decimal);
    let tolerance = 1.0E-6;
    let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    let b = decimal;
    do {
        let a = Math.floor(b);
        let aux = h1;
        h1 = a * h1 + h2; h2 = aux;
        aux = k1; k1 = a * k1 + k2; k2 = aux;
        b = 1 / (b - a);
    } while (Math.abs(decimal - h1 / k1) > tolerance && k1 < 5000);
    if (k1 === 1) return (sign * h1).toString();
    return `${sign * h1}/${k1}`;
}

function enforceOdd(input) {
    let val = parseInt(input.value);
    if (val % 2 === 0) input.value = val + 1;
    initSystem();
}

function calculateB(a, params, base) {
    if (base === 3) {
        let k = params[0], m = params[1], l = params[2];
        return (a * (l + k - k * a)) / (m + k * a);
    }
    if (base === 2) {
        let k = params[0], l = params[1], tipo = params[2];
        return (tipo === 'caso1') ? -a + ((k + l) / k) : (k / l) * a;
    }
    return 0;
}

function initSystem() {
    const base = parseInt(document.getElementById('baseTriangles').value);
    const n = parseInt(document.getElementById('nSubdivisions').value);

    validCombinations = [];
    comboSelect.innerHTML = '';

    if (base === 3) {
        for (let k = 1; k <= n - 2; k++) {
            for (let m = 1; m <= n - k - 1; m++) {
                let l = n - k - m;
                validCombinations.push([k, m, l]);
            }
        }
    } else {
        for (let k = 1; k < n; k++) {
            let l = n - k;
            validCombinations.push([k, l, 'caso1']);
            validCombinations.push([k, l, 'caso2']);
        }
    }

    validCombinations.forEach(params => {
        let opt = document.createElement('option');
        opt.value = params.join(',');
        comboSelect.appendChild(opt);
    });

    let params = base === 2 ? validCombinations.find(p => p[2] === 'caso2') : validCombinations[0];
    comboSelect.value = params.join(',');

    drawCurves();
    initGeometry();
}

function initGeometry() {
    if (validCombinations.length === 0) return;
    let base = parseInt(document.getElementById('baseTriangles').value);
    let val = comboSelect.value.split(',');
    let params = base === 3 ? [parseInt(val[0]), parseInt(val[1]), parseInt(val[2])] : [parseInt(val[0]), parseInt(val[1]), val[2]];

    let a = 0.8;
    let b = calculateB(a, params, base);
    if (base === 3 && b > 1) { b = 1; a = (params[1] * b) / (params[2] + params[0] - params[0] * b); }

    aSlider.value = a;
    aValueDisplay.innerText = `(a = ${a.toFixed(2)})`;

    updateGeometry(a, b, params, base);
}

function drawCurves() {
    const base = parseInt(document.getElementById('baseTriangles').value);
    let a_vals = Array.from({ length: 99 }, (_, i) => (i + 1) / 100);
    let dataCurves = [];
    let hole_x = [], hole_y = [];

    let activeParams = comboSelect.value;
    let activeCurveStr = "";

    dataCurves.push({
        x: [0, 1, 1, 0, 0], y: [0, 0, 1, 1, 0],
        mode: 'lines', line: { color: 'gray', width: 2, dash: 'dash' },
        name: 'Limite', hoverinfo: 'skip', showlegend: false
    });

    dataCurves.push({
        x: [0, 1], y: [1, 0],
        mode: 'lines', line: { color: 'rgba(239, 83, 80, 0.4)', width: 2, dash: 'dot' },
        name: 'a+b=1', hoverinfo: 'skip', showlegend: false
    });

    let curveCounter = 1;

    validCombinations.forEach((params) => {
        let ha = null, hb = null;
        if (base === 3) {
            ha = params[1] / (params[1] + params[2]);
            hb = params[2] / (params[1] + params[2]);
        } else if (base === 2 && params[2] === 'caso2') {
            ha = params[1] / (params[0] + params[1]);
            hb = params[0] / (params[0] + params[1]);
        }
        if (ha !== null && hb !== null) { hole_x.push(ha); hole_y.push(hb); }

        let b_vals = a_vals.map(a => {
            let val = calculateB(a, params, base);
            return (val < 0.01 || val > 1.0) ? null : val;
        });

        if (b_vals.every(val => val === null)) return;

        let nameStr = base === 3
            ? `C${curveCounter}: (k=${params[0]}, m=${params[1]}, l=${params[2]})`
            : `C${curveCounter}: ${params[2] === 'caso1' ? 'C1' : 'C2'} (k=${params[0]}, l=${params[1]})`;

        let isThisActive = (params.join(',') === activeParams);
        if (isThisActive) { activeCurveStr = nameStr; }

        let lineWidth = isThisActive ? 4 : 2;
        let lineColor = isThisActive ? 'rgba(41, 121, 255, 1)' : 'rgba(41, 121, 255, 0.5)';

        dataCurves.push({
            x: a_vals, y: b_vals, mode: 'lines',
            line: { color: lineColor, width: lineWidth },
            name: nameStr,
            hoverinfo: 'name',
            hoverlabel: { namelength: -1 },
            customdata: a_vals.map(() => params),
            showlegend: false
        });
        curveCounter++;
    });

    if (hole_x.length > 0) {
        dataCurves.push({
            x: hole_x, y: hole_y,
            mode: 'markers',
            marker: { color: 'white', line: { color: '#c62828', width: 2 }, size: 7, symbol: 'circle' },
            name: 'Buraco', hoverinfo: 'skip', showlegend: false
        });
    }

    activeCurveDisplay.innerText = `[${activeCurveStr}]`;

    const layoutCurves = {
        xaxis: { title: 'Coord a', range: [-0.05, 1.05], zeroline: false },
        yaxis: { title: 'Coord b', range: [-0.05, 1.15], zeroline: false },
        showlegend: false,
        hovermode: 'closest',
        margin: { t: 20, l: 30, r: 20, b: 30 }
    };

    Plotly.newPlot(plotCurves, dataCurves, layoutCurves, { responsive: true });

    plotCurves.on('plotly_click', function (data) {
        let curveNum = data.points[0].curveNumber;
        let isHole = (hole_x.length > 0 && curveNum === dataCurves.length - 1);

        if (curveNum < 2 || isHole) return;

        let a = data.points[0].x;
        let b = data.points[0].y;
        let custom = data.points[0].customdata;

        if (b !== null && b > 0.01 && a > 0.01 && b <= 1.0) {
            comboSelect.value = custom.join(',');
            aSlider.value = a;
            aValueDisplay.innerText = `(a = ${a.toFixed(2)})`;

            drawCurves();

            let base = parseInt(document.getElementById('baseTriangles').value);
            updateGeometry(a, b, custom, base);
        }
    });
}

function calcArea(v1, v2, v3) {
    return Math.abs(v1.x * (v2.y - v3.y) + v2.x * (v3.y - v1.y) + v3.x * (v1.y - v2.y)) / 2;
}

function calcCentroid(v1, v2, v3) {
    return { x: (v1.x + v2.x + v3.x) / 3, y: (v1.y + v2.y + v3.y) / 3 };
}

function updateGeometry(a, b, params, base) {
    let shapes = [];
    let annotations = [];
    const cutColor = '#2979ff';

    shapes.push({ type: 'path', path: 'M 0 0 L 1 0 L 1 1 L 0 1 Z', line: { color: '#ccc', width: 1, dash: 'dash' } });
    shapes.push({ type: 'line', x0: 0, y0: 1, x1: 1, y1: 0, line: { color: 'rgba(239, 83, 80, 0.4)', width: 1.5, dash: 'dot' } });

    let nodeColor = '#d32f2f';
    let polyColor = 'rgba(227,242,253,0.3)';

    if (a + b < 1) {
        nodeColor = '#e65100';
        polyColor = 'rgba(255,243,224,0.4)';
    } else if (b > 1 || a + b === 1 || b < 0) {
        nodeColor = '#757575';
        polyColor = 'rgba(245,245,245,0.6)';
    }

    function addTriangle(v1, v2, v3, idText) {
        let area = calcArea(v1, v2, v3);
        let c = calcCentroid(v1, v2, v3);
        let fractionArea = toFraction(area);

        shapes.push({
            type: 'path',
            path: `M ${v1.x} ${v1.y} L ${v2.x} ${v2.y} L ${v3.x} ${v3.y} Z`,
            fillcolor: polyColor,
            line: { color: cutColor, width: 1.5 }
        });

        let labelText = `<b>${idText}</b><br><span style="color:#2e7d32; font-size:10px; font-family:monospace;">${fractionArea}</span>`;

        annotations.push({
            x: c.x, y: c.y,
            text: labelText,
            font: { size: 11, color: '#ef5350', family: 'sans-serif' },
            showarrow: false,
            align: 'center'
        });
    }

    if (base === 3) {
        let [k, m, l] = params;
        let eta = (k * a) / (m + k * a);
        let E = { x: 0, y: eta }; let P = { x: a, y: b };

        for (let j = 1; j <= k; j++) addTriangle(E, { x: (j - 1) / k, y: 0 }, { x: j / k, y: 0 }, `T<sub>1,${j}</sub>`);
        for (let j = 1; j <= m; j++) {
            let y1 = eta + (j - 1) * (1 - eta) / m; let y2 = eta + j * (1 - eta) / m;
            addTriangle(P, { x: 0, y: y1 }, { x: 0, y: y2 }, `T<sub>2,${j}</sub>`);
        }
        for (let j = 1; j <= l; j++) {
            let t1 = (j - 1) / l; let t2 = j / l;
            let Z1 = { x: 1 + t1 * (a - 1), y: t1 * b }; let Z2 = { x: 1 + t2 * (a - 1), y: t2 * b };
            addTriangle(E, Z1, Z2, `T<sub>3,${j}</sub>`);
        }

    } else if (base === 2) {
        let [k, l, tipo] = params;
        let P = { x: a, y: b };

        if (tipo === 'caso2') {
            for (let j = 1; j <= k; j++) addTriangle(P, { x: (j - 1) / k, y: 0 }, { x: j / k, y: 0 }, `T<sub>1,${j}</sub>`);
            for (let j = 1; j <= l; j++) addTriangle(P, { x: 0, y: (j - 1) / l }, { x: 0, y: j / l }, `T<sub>2,${j}</sub>`);
        } else {
            let O = { x: 0, y: 0 };
            for (let j = 1; j <= k; j++) {
                let v2 = { x: 1 - (j - 1) / k, y: (j - 1) / k }; let v3 = { x: 1 - j / k, y: j / k };
                addTriangle(O, v2, v3, `T<sub>1,${j}</sub>`);
            }
            for (let j = 1; j <= l; j++) {
                let v2 = { x: 1 - (j - 1) / l, y: (j - 1) / l }; let v3 = { x: 1 - j / l, y: j / l };
                addTriangle(P, v2, v3, `T<sub>2,${j}</sub>`);
            }
        }
    }

    let a_dec = a.toFixed(3);
    let b_dec = b.toFixed(3);

    shapes.push({
        type: 'circle',
        x0: a - 0.015, y0: b - 0.015, x1: a + 0.015, y1: b + 0.015,
        fillcolor: nodeColor,
        line: { color: nodeColor, width: 2 }
    });

    annotations.push({
        x: a, y: b + 0.08,
        text: `<b>(${a_dec}, ${b_dec})</b>`,
        font: { size: 12, color: nodeColor },
        showarrow: false
    });

    const layoutGeo = {
        xaxis: { title: 'Eixo X', range: [-0.05, 1.05], zeroline: false },
        yaxis: { title: 'Eixo Y', range: [-0.05, 1.15], zeroline: false },
        shapes: shapes,
        annotations: annotations,
        margin: { t: 20, l: 30, r: 20, b: 30 }
    };
    Plotly.newPlot(plotGeo, [], layoutGeo, { responsive: true });

    Plotly.relayout(plotCurves, {
        shapes: [{
            type: 'line',
            x0: a, y0: 0, x1: a, y1: 1.15,
            line: { color: nodeColor, width: 1.5, dash: 'dot' }
        }]
    });
}

window.addEventListener('resize', function () {
    drawCurves();
    let val = comboSelect.value.split(',');
    if (val.length > 1) {
        let base = parseInt(document.getElementById('baseTriangles').value);
        let params = base === 3 ? [parseInt(val[0]), parseInt(val[1]), parseInt(val[2])] : [parseInt(val[0]), parseInt(val[1]), val[2]];
        let a = parseFloat(aSlider.value);
        let b = calculateB(a, params, base);
        updateGeometry(a, b, params, base);
    }
});

initSystem();
