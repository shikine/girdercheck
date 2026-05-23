import React, { useMemo, useState } from "react";

const timberSpecies = {
  sugi: { label: "スギ E70 相当", E: 7000, Fb: 17.7, Fs: 1.8, group: "製材" },
  hinoki: { label: "ヒノキ E90 相当", E: 9000, Fb: 22.2, Fs: 2.1, group: "製材" },
  karamatsu: { label: "カラマツ E95 相当", E: 9500, Fb: 24.0, Fs: 2.4, group: "製材" },
  beiyu: { label: "ベイマツ E110 相当", E: 11000, Fb: 28.2, Fs: 2.4, group: "製材" },
  glulam: { label: "集成材 E105-F300 相当", E: 10500, Fb: 30.0, Fs: 2.7, group: "木質材料" },
  lvl: { label: "LVL E110 相当", E: 11000, Fb: 32.0, Fs: 3.0, group: "木質材料" },
  plywoodStructural: { label: "構造用合板 24mm相当", E: 5500, Fb: 24.0, Fs: 1.6, group: "板材" },
  plywoodHardwood: { label: "広葉樹合板 相当", E: 7000, Fb: 30.0, Fs: 2.0, group: "板材" },
  osb: { label: "OSB 相当", E: 4500, Fb: 18.0, Fs: 1.2, group: "板材" },
  bambooLaminated: { label: "積層竹材 相当", E: 12000, Fb: 40.0, Fs: 4.0, group: "特殊材料" },
  bambooScrimber: { label: "圧縮竹材 相当", E: 15000, Fb: 60.0, Fs: 5.0, group: "特殊材料" },
  steelSS400: { label: "鉄骨 SS400 / SN400 相当", E: 205000, Fb: 156.0, Fs: 90.0, group: "鉄骨" },
  steelSN490: { label: "鉄骨 SN490 相当", E: 205000, Fb: 216.0, Fs: 125.0, group: "鉄骨" },
  rcFc21: { label: "RC Fc21 弾性概算", E: 21500, Fb: 7.0, Fs: 0.7, group: "RC" },
  rcFc24: { label: "RC Fc24 弾性概算", E: 23000, Fb: 8.0, Fs: 0.8, group: "RC" },
  rcFc30: { label: "RC Fc30 弾性概算", E: 26000, Fb: 10.0, Fs: 0.9, group: "RC" },
  custom: { label: "カスタム材料", E: 9000, Fb: 22.0, Fs: 2.0, group: "任意" },
};

const sectionPresets = [
  { name: "45 x 105", b: 45, h: 105 },
  { name: "45 x 120", b: 45, h: 120 },
  { name: "60 x 120", b: 60, h: 120 },
  { name: "90 x 120", b: 90, h: 120 },
  { name: "105 x 105", b: 105, h: 105 },
  { name: "105 x 150", b: 105, h: 150 },
  { name: "105 x 180", b: 105, h: 180 },
  { name: "105 x 210", b: 105, h: 210 },
  { name: "120 x 180", b: 120, h: 180 },
  { name: "120 x 210", b: 120, h: 210 },
  { name: "120 x 240", b: 120, h: 240 },
];

const steelSectionPresets = [
  { name: "H-100 x 100 x 6 x 8", h: 100, b: 100, A: 2190, I: 3830000, Z: 76500, Av: 600 },
  { name: "H-150 x 75 x 5 x 7", h: 150, b: 75, A: 1780, I: 6660000, Z: 88800, Av: 750 },
  { name: "H-200 x 100 x 5.5 x 8", h: 200, b: 100, A: 2710, I: 18400000, Z: 184000, Av: 1100 },
  { name: "H-250 x 125 x 6 x 9", h: 250, b: 125, A: 3760, I: 40500000, Z: 324000, Av: 1500 },
  { name: "H-300 x 150 x 6.5 x 9", h: 300, b: 150, A: 4670, I: 72100000, Z: 481000, Av: 1950 },
];

const deadLoadPresets = {
  floor: {
    label: "住宅床 標準",
    items: [
      { id: "finish", label: "床仕上げ", value: 150, enabled: true },
      { id: "subfloor", label: "下地・構造用合板", value: 250, enabled: true },
      { id: "joistSelf", label: "小梁・根太等の自重", value: 150, enabled: true },
      { id: "ceiling", label: "天井下地・仕上げ", value: 200, enabled: true },
      { id: "equipment", label: "設備・余裕分", value: 150, enabled: true },
    ],
  },
  roof: {
    label: "屋根 軽め",
    items: [
      { id: "roofing", label: "屋根材", value: 250, enabled: true },
      { id: "sheathing", label: "野地板・下葺き", value: 180, enabled: true },
      { id: "rafter", label: "垂木・小屋組等", value: 170, enabled: true },
      { id: "insulation", label: "天井・断熱材", value: 100, enabled: true },
      { id: "equipment", label: "設備・余裕分", value: 0, enabled: false },
    ],
  },
  storage: {
    label: "収納床 重め",
    items: [
      { id: "finish", label: "床仕上げ", value: 150, enabled: true },
      { id: "subfloor", label: "下地・構造用合板", value: 300, enabled: true },
      { id: "joistSelf", label: "小梁・根太等の自重", value: 180, enabled: true },
      { id: "ceiling", label: "天井下地・仕上げ", value: 220, enabled: true },
      { id: "equipment", label: "設備・余裕分", value: 150, enabled: true },
    ],
  },
};

const liveLoadPresets = [
  { key: "residentialRoom", label: "住宅の居室・床用 1,800 N/m2", value: 1800, note: "一般的な居室の検討用" },
  { key: "bedroom", label: "寝室・個室 1,300 N/m2", value: 1300, note: "軽めの居室想定" },
  { key: "corridor", label: "廊下・共用床 2,300 N/m2", value: 2300, note: "人の通行が多い床想定" },
  { key: "storage", label: "収納・物置 2,900 N/m2", value: 2900, note: "荷物が多い床想定" },
  { key: "balcony", label: "バルコニー・デッキ 1,800 N/m2", value: 1800, note: "屋外床の簡易検討" },
  { key: "roof", label: "屋根・軽作業 600 N/m2", value: 600, note: "屋根面の簡易検討" },
  { key: "custom", label: "任意入力", value: null, note: "手入力値を使用" },
];

const supportTypes = {
  fixed: { label: "固定", restrainV: true, restrainTheta: true },
  pin: { label: "ピン", restrainV: true, restrainTheta: false },
  roller: { label: "ローラー", restrainV: true, restrainTheta: false },
  free: { label: "自由", restrainV: false, restrainTheta: false },
};

const beamPresets = {
  simple: { label: "単純梁", left: "pin", right: "roller" },
  cantileverLeft: { label: "片持ち梁 左固定", left: "fixed", right: "free" },
  cantileverRight: { label: "片持ち梁 右固定", left: "free", right: "fixed" },
  fixedFixed: { label: "両端固定梁", left: "fixed", right: "fixed" },
  fixedPin: { label: "固定-ピン梁", left: "fixed", right: "pin" },
  custom: { label: "端部条件を手動設定", left: "pin", right: "roller" },
};

const loadTypeLabels = {
  point: "集中荷重",
  distributed: "分布荷重",
  moment: "モーメント荷重",
};

const baseTests = [
  { name: "初期値 45 x 120 スギはOK想定", input: { spanM: 2.73, pitchMm: 455, deadLoad: 900, liveLoad: 1800, b: 45, h: 120, species: "sugi", deflectionLimit: 300 }, expected: { allOk: true } },
  { name: "長スパン 45 x 105 スギはNG想定", input: { spanM: 4.0, pitchMm: 455, deadLoad: 900, liveLoad: 1800, b: 45, h: 105, species: "sugi", deflectionLimit: 300 }, expected: { allOk: false } },
  { name: "大きめ断面 120 x 240 ベイマツはOK想定", input: { spanM: 4.0, pitchMm: 455, deadLoad: 900, liveLoad: 1800, b: 120, h: 240, species: "beiyu", deflectionLimit: 300 }, expected: { allOk: true } },
  { name: "不明な樹種キーはスギにフォールバック", input: { spanM: 2.73, pitchMm: 455, deadLoad: 900, liveLoad: 1800, b: 45, h: 120, species: "unknown", deflectionLimit: 300 }, expected: { allOk: true } },
  { name: "ゼロ入力でもクラッシュしない", input: { spanM: 0, pitchMm: 0, deadLoad: 0, liveLoad: 0, b: 0, h: 0, species: "sugi", deflectionLimit: 0 }, expected: { crashes: false } },
  { name: "図用サンプル点が生成できる", input: { spanM: 2.73, pitchMm: 455, deadLoad: 900, liveLoad: 1800, b: 45, h: 120, species: "sugi", deflectionLimit: 300 }, expected: { diagramPoints: true } },
  { name: "固定荷重内訳の合計: 住宅床標準は900", input: null, expected: { deadTotal: 900 } },
];

function n(v, fallback = 0) {
  const num = Number(v);
  return Number.isFinite(num) ? num : fallback;
}

function positive(v, fallback = 0.000001) {
  const num = n(v, fallback);
  return num > 0 ? num : fallback;
}

function round(v, d = 2) {
  if (!Number.isFinite(v)) return "-";
  return Number(v).toLocaleString("ja-JP", {
    maximumFractionDigits: d,
    minimumFractionDigits: d,
  });
}

function cloneDeadItems(key) {
  const preset = deadLoadPresets[key] || deadLoadPresets.floor;
  return preset.items.map((item) => ({ ...item, value: String(item.value) }));
}

function sumDeadLoadItems(items) {
  return items.reduce((sum, item) => sum + (item.enabled ? Math.max(0, n(item.value)) : 0), 0);
}

function getMaterial(key) {
  return timberSpecies[key] || timberSpecies.sugi;
}

function materialLabel(key, customName) {
  if (key === "custom" && customName) return customName;
  return getMaterial(key).label;
}

function ratioStatus(value, limit) {
  if (!Number.isFinite(value) || !Number.isFinite(limit) || limit <= 0) {
    return { ratio: 999, ok: false };
  }
  const ratio = value / limit;
  return { ratio, ok: ratio <= 1 };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function solveLinearSystem(A, b) {
  const nSize = b.length;
  const a = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < nSize; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < nSize; row += 1) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    }
    if (Math.abs(a[pivot][col]) < 1e-9) throw new Error("unstable beam model");
    [a[col], a[pivot]] = [a[pivot], a[col]];
    const div = a[col][col];
    for (let j = col; j <= nSize; j += 1) a[col][j] /= div;
    for (let row = 0; row < nSize; row += 1) {
      if (row === col) continue;
      const factor = a[row][col];
      for (let j = col; j <= nSize; j += 1) a[row][j] -= factor * a[col][j];
    }
  }
  return a.map((row) => row[nSize]);
}

function createExtraLoad(type, index = 1) {
  if (type === "distributed") return { id: Date.now() + index, type, value: "1000", startM: "0", endM: "2.73", enabled: true };
  if (type === "moment") return { id: Date.now() + index, type, value: "1.0", positionM: "1.365", enabled: true };
  return { id: Date.now() + index, type: "point", value: "1.0", positionM: "1.365", enabled: true };
}

function dofForSupport(side, support) {
  const s = supportTypes[support] || supportTypes.free;
  const base = side === "left" ? 0 : null;
  return { restrainV: s.restrainV, restrainTheta: s.restrainTheta, base };
}

function calculateJoist(input) {
  const L = positive(input.spanM) * 1000;
  const pitch = positive(input.pitchMm);
  const width = positive(input.b);
  const height = positive(input.h);
  const sectionMode = input.sectionMode || "rect";
  const dl = Math.max(0, n(input.deadLoad));
  const ll = Math.max(0, n(input.liveLoad));
  const preset = getMaterial(input.species);
  const E = positive(input.materialE ?? preset.E, preset.E);
  const Fb = positive(input.materialFb ?? preset.Fb, preset.Fb);
  const Fs = positive(input.materialFs ?? preset.Fs, preset.Fs);
  const defLimit = positive(input.deflectionLimit, 300);
  const deflectionFactor = positive(input.deflectionFactor, 1);
  const creepCoefficient = Math.max(0, n(input.creepCoefficient));
  const angleDeg = n(input.beamAngleDeg);
  const angleRad = (angleDeg * Math.PI) / 180;
  const slopeFactor = Math.max(0.05, Math.cos(angleRad));
  const leftSupport = input.leftSupport || "pin";
  const rightSupport = input.rightSupport || "roller";

  const areaLoad = dl + ll;
  const lineLoadNmm = ((areaLoad * (pitch / 1000)) / 1000) * slopeFactor;
  const rectangularArea = width * height;
  const rectangularZ = (width * height * height) / 6;
  const rectangularI = (width * Math.pow(height, 3)) / 12;
  const A = sectionMode === "custom" ? positive(input.customArea, rectangularArea) : rectangularArea;
  const Z = sectionMode === "custom" ? positive(input.customZ, rectangularZ) * 1000 : rectangularZ;
  const I = sectionMode === "custom" ? positive(input.customI, rectangularI / 10000) * 10000 : rectangularI;
  const shearArea = sectionMode === "custom" ? positive(input.customShearArea, A) : rectangularArea;
  const deflectionAllow = L / defLimit;
  const weightKgM = (areaLoad * pitch / 1000) / 9.80665;

  const elementCount = 48;
  const nodeCount = elementCount + 1;
  const dofCount = nodeCount * 2;
  const le = L / elementCount;
  const EI = E * I;
  const K = Array.from({ length: dofCount }, () => Array(dofCount).fill(0));
  const F = Array(dofCount).fill(0);
  const elementLoads = Array.from({ length: elementCount }, () => ({ q: 0, point: 0, moment: 0 }));

  const addK = (indices, ke) => {
    indices.forEach((r, ri) => {
      indices.forEach((c, ci) => {
        K[r][c] += ke[ri][ci];
      });
    });
  };
  const addUniformToElement = (e, q) => {
    const i = e * 2;
    const f = [q * le / 2, q * le * le / 12, q * le / 2, -q * le * le / 12];
    [i, i + 1, i + 2, i + 3].forEach((dof, idx) => {
      F[dof] += f[idx];
    });
    elementLoads[e].q += q;
  };
  const addPointLoad = (xMm, forceN) => {
    const ratio = clamp(xMm / L, 0, 1);
    const raw = ratio * elementCount;
    const left = Math.min(elementCount - 1, Math.floor(raw));
    const local = raw - left;
    const n1 = left;
    const n2 = left + 1;
    F[n1 * 2] += forceN * (1 - local);
    F[n2 * 2] += forceN * local;
    elementLoads[left].point += forceN;
  };
  const addMomentLoad = (xMm, momentNmm) => {
    const ratio = clamp(xMm / L, 0, 1);
    const node = clamp(Math.round(ratio * elementCount), 0, elementCount);
    F[node * 2 + 1] += momentNmm;
    if (node < elementCount) elementLoads[node].moment += momentNmm;
  };

  for (let e = 0; e < elementCount; e += 1) {
    const l = le;
    const c = EI / Math.pow(l, 3);
    const ke = [
      [12 * c, 6 * l * c, -12 * c, 6 * l * c],
      [6 * l * c, 4 * l * l * c, -6 * l * c, 2 * l * l * c],
      [-12 * c, -6 * l * c, 12 * c, -6 * l * c],
      [6 * l * c, 2 * l * l * c, -6 * l * c, 4 * l * l * c],
    ];
    addK([e * 2, e * 2 + 1, e * 2 + 2, e * 2 + 3], ke);
    addUniformToElement(e, lineLoadNmm);
  }

  (input.extraLoads || []).forEach((load) => {
    if (!load.enabled) return;
    if (load.type === "distributed") {
      const q = n(load.value) / 1000;
      const start = clamp(n(load.startM) * 1000, 0, L);
      const end = clamp(n(load.endM, input.spanM) * 1000, 0, L);
      const a = Math.min(start, end);
      const bEnd = Math.max(start, end);
      for (let e = 0; e < elementCount; e += 1) {
        const ex0 = e * le;
        const ex1 = ex0 + le;
        const overlap = Math.max(0, Math.min(ex1, bEnd) - Math.max(ex0, a));
        if (overlap > 0) addUniformToElement(e, q * (overlap / le));
      }
    } else if (load.type === "moment") {
      addMomentLoad(n(load.positionM) * 1000, n(load.value) * 1000000);
    } else {
      addPointLoad(n(load.positionM) * 1000, n(load.value) * 1000);
    }
  });

  const constrained = [];
  const left = dofForSupport("left", leftSupport);
  const right = dofForSupport("right", rightSupport);
  if (left.restrainV) constrained.push(0);
  if (left.restrainTheta) constrained.push(1);
  if (right.restrainV) constrained.push(elementCount * 2);
  if (right.restrainTheta) constrained.push(elementCount * 2 + 1);

  const free = Array.from({ length: dofCount }, (_, i) => i).filter((i) => !constrained.includes(i));
  let displacements = Array(dofCount).fill(0);
  let modelWarning = "";
  try {
    const Kr = free.map((r) => free.map((c) => K[r][c]));
    const Fr = free.map((i) => F[i]);
    const ur = solveLinearSystem(Kr, Fr);
    free.forEach((dof, i) => {
      displacements[dof] = ur[i];
    });
  } catch (error) {
    modelWarning = "支持条件が不安定です。自由端だけの梁など、剛体移動する条件は計算できません。";
  }

  const reactions = K.map((row) => row.reduce((sum, kij, i) => sum + kij * displacements[i], 0)).map((v, i) => v - F[i]);
  const leftReaction = Math.abs(reactions[0] || 0);
  const rightReaction = Math.abs(reactions[elementCount * 2] || 0);
  const leftMomentReaction = Math.abs(reactions[1] || 0);
  const rightMomentReaction = Math.abs(reactions[elementCount * 2 + 1] || 0);
  const samples = [];
  let M = 0;
  let V = 0;
  let deflection = 0;

  for (let e = 0; e < elementCount; e += 1) {
    const dofs = [e * 2, e * 2 + 1, e * 2 + 2, e * 2 + 3];
    const l = le;
    const c = EI / Math.pow(l, 3);
    const ke = [
      [12 * c, 6 * l * c, -12 * c, 6 * l * c],
      [6 * l * c, 4 * l * l * c, -6 * l * c, 2 * l * l * c],
      [-12 * c, -6 * l * c, 12 * c, -6 * l * c],
      [6 * l * c, 2 * l * l * c, -6 * l * c, 4 * l * l * c],
    ];
    const ue = dofs.map((dof) => displacements[dof]);
    const fe = [elementLoads[e].q * le / 2, elementLoads[e].q * le * le / 12, elementLoads[e].q * le / 2, -elementLoads[e].q * le * le / 12];
    const endForces = ke.map((row, ri) => row.reduce((sum, kij, ci) => sum + kij * ue[ci], 0) - fe[ri]);
    const x = e * le;
    const vAbs = Math.max(Math.abs(endForces[0]), Math.abs(endForces[2]));
    const mAbs = Math.max(Math.abs(endForces[1]), Math.abs(endForces[3]));
    const dAbs = Math.max(Math.abs(ue[0]), Math.abs(ue[2]));
    M = Math.max(M, mAbs);
    V = Math.max(V, vAbs);
    deflection = Math.max(deflection, dAbs);
    samples.push({ x, xn: x / L, V: endForces[0], M: endForces[1], def: ue[0], stress: Z > 0 ? Math.abs(endForces[1]) / Z : 0 });
    if (e === elementCount - 1) {
      samples.push({ x: L, xn: 1, V: endForces[2], M: endForces[3], def: ue[2], stress: Z > 0 ? Math.abs(endForces[3]) / Z : 0 });
    }
  }

  const bendingStress = M / Z;
  const shearStress = sectionMode === "custom" ? V / shearArea : (1.5 * V) / (width * height);
  const instantDeflection = deflection;
  const deflectionScale = deflectionFactor * (1 + creepCoefficient);
  const creepDeflection = instantDeflection * deflectionFactor * creepCoefficient;
  deflection = instantDeflection * deflectionScale;
  const bending = ratioStatus(bendingStress, Fb);
  const shear = ratioStatus(shearStress, Fs);
  const def = ratioStatus(deflection, deflectionAllow);
  const stable = !modelWarning;
  const allOk = stable && bending.ok && shear.ok && def.ok;

  return {
    L,
    pitch,
    areaLoad,
    lineLoadNmm,
    weightKgM,
    angleDeg,
    slopeFactor,
    leftSupport,
    rightSupport,
    M,
    V,
    Z,
    I,
    A,
    shearArea,
    sectionMode,
    E,
    Fb,
    Fs,
    bendingStress,
    shearStress,
    deflection,
    instantDeflection,
    deflectionFactor,
    creepCoefficient,
    creepDeflection,
    deflectionScale,
    deflectionAllow,
    leftReaction,
    rightReaction,
    leftMomentReaction,
    rightMomentReaction,
    samples,
    modelWarning,
    stable,
    bending,
    shear,
    def,
    allOk,
  };
}

function diagramSamples(result, count = 41) {
  if (Array.isArray(result.samples) && result.samples.length > 1) {
    const source = result.samples;
    const defScale = result.deflectionScale || 1;
    return Array.from({ length: count }, (_, i) => {
      const target = (source.length - 1) * (i / (count - 1));
      const a = Math.floor(target);
      const b = Math.min(source.length - 1, a + 1);
      const t = target - a;
      const mix = (key) => source[a][key] + (source[b][key] - source[a][key]) * t;
      const x = mix("x");
      const M = mix("M");
      return {
        x,
        xn: x / positive(result.L),
        V: mix("V"),
        M,
        def: mix("def") * defScale,
        stress: result.Z > 0 ? Math.abs(M) / result.Z : 0,
      };
    });
  }
  const L = positive(result.L);
  const w = Math.max(0, n(result.lineLoadNmm));
  const EI = positive(result.E * result.I);
  const defScale = result.deflectionScale || 1;
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    const x = (L * i) / (count - 1);
    const xn = x / L;
    const V = w * (L / 2 - x);
    const M = (w * x * (L - x)) / 2;
    const def = ((w * x * (Math.pow(L, 3) - 2 * L * x * x + Math.pow(x, 3))) / (24 * EI)) * defScale;
    const stress = result.Z > 0 ? M / result.Z : 0;
    pts.push({ x, xn, V, M, def, stress });
  }
  return pts;
}

function runSelfTests() {
  return baseTests.map((test) => {
    try {
      if (test.expected.deadTotal !== undefined) {
        const total = sumDeadLoadItems(cloneDeadItems("floor"));
        return { ...test, passed: total === test.expected.deadTotal, actual: { total } };
      }
      const result = calculateJoist(test.input);
      if (test.expected.crashes === false) {
        return { ...test, passed: true, actual: { crashed: false, allOk: result.allOk } };
      }
      if (test.expected.diagramPoints === true) {
        const pts = diagramSamples(result, 11);
        return {
          ...test,
          passed: pts.length === 11 && pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.M) && Number.isFinite(p.def)),
          actual: { points: pts.length },
        };
      }
      return { ...test, passed: result.allOk === test.expected.allOk, actual: { allOk: result.allOk } };
    } catch (error) {
      return { ...test, passed: false, actual: { crashed: true, message: String(error) } };
    }
  });
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "var(--page-bg)",
    color: "var(--text)",
    fontFamily: 'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
    padding: 20,
  },
  wrap: { maxWidth: 1280, margin: "0 auto" },
  hero: {
    background: "var(--hero-bg)",
    color: "var(--hero-text)",
    borderRadius: 8,
    padding: 28,
    boxShadow: "0 16px 38px rgba(23,32,51,.18)",
    marginBottom: 20,
  },
  panel: {
    background: "var(--panel-bg)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    boxShadow: "0 4px 14px rgba(23,32,51,.06)",
    padding: 20,
  },
  label: { display: "block", fontSize: 13, fontWeight: 800, color: "var(--text-soft)", marginBottom: 7 },
  inputRow: { display: "flex", overflow: "hidden", border: "1px solid var(--border-strong)", borderRadius: 8, background: "var(--input-bg)" },
  input: { width: "100%", minWidth: 0, height: 40, border: 0, outline: "none", padding: "0 10px", fontSize: 15, background: "transparent", color: "var(--text)" },
  unit: {
    minWidth: 54,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderLeft: "1px solid var(--border-strong)",
    background: "var(--subtle-bg)",
    color: "var(--muted)",
    fontSize: 12,
  },
  select: {
    width: "100%",
    height: 40,
    border: "1px solid var(--border-strong)",
    borderRadius: 8,
    background: "var(--input-bg)",
    color: "var(--text)",
    padding: "0 10px",
    fontSize: 15,
    outline: "none",
  },
  button: {
    border: "1px solid var(--border-strong)",
    background: "var(--button-bg)",
    color: "var(--text)",
    borderRadius: 8,
    padding: "8px 12px",
    fontWeight: 800,
    cursor: "pointer",
  },
  note: { fontSize: 12, color: "var(--muted)", lineHeight: 1.55, marginTop: 6 },
};

function Mark({ children, tone = "slate" }) {
  const map = {
    slate: ["#eef3f8", "#344256"],
    white: ["rgba(255,255,255,.12)", "white"],
    green: ["#dff7e8", "#137a3b"],
    red: ["#fee2e2", "#b91c1c"],
    amber: ["#fff4cf", "#9a5b00"],
    blue: ["#e0efff", "#1f5da8"],
    violet: ["#ece7ff", "#6440b5"],
  };
  const [bg, color] = map[tone] || map.slate;
  return (
    <span style={{ display: "inline-flex", width: 24, height: 24, alignItems: "center", justifyContent: "center", borderRadius: 999, background: bg, color, fontWeight: 900, fontSize: 13, flexShrink: 0 }}>
      {children}
    </span>
  );
}

function Badge({ ok, children }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, padding: "6px 10px", fontSize: 12, fontWeight: 800, background: ok ? "#dff7e8" : "#fee2e2", color: ok ? "#137a3b" : "#b91c1c", whiteSpace: "nowrap" }}>
      <Mark tone={ok ? "green" : "red"}>{ok ? "OK" : "!"}</Mark>
      {children}
    </span>
  );
}

function Field({ label, value, onChange, unit, note }) {
  return (
    <div>
      <label style={styles.label}>{label}</label>
      <div style={styles.inputRow}>
        <input type="number" step="any" value={value} onChange={(e) => onChange(e.target.value)} style={styles.input} />
        {unit ? <div style={styles.unit}>{unit}</div> : null}
      </div>
      {note ? <div style={styles.note}>{note}</div> : null}
    </div>
  );
}

function LoadBreakdown({ title, subtitle, total, tone = "slate", children }) {
  const blue = tone === "blue";
  return (
    <div style={{ border: `1px solid ${blue ? "#4b74a8" : "var(--border)"}`, background: blue ? "var(--blue-panel-bg)" : "var(--subtle-bg)", borderRadius: 8, padding: 14, marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
        <div>
          <div style={{ fontWeight: 900 }}>{title}</div>
          {subtitle ? <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3, lineHeight: 1.5 }}>{subtitle}</div> : null}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 800 }}>合計</div>
          <div style={{ fontSize: 18, color: blue ? "var(--blue-text)" : "var(--text-soft)", fontWeight: 900 }}>{round(total, 0)} N/m2</div>
        </div>
      </div>
      {children}
    </div>
  );
}

function DeadLoadBreakdown({ items, onItemsChange, total, onApplyPreset, presetKey }) {
  const updateItem = (index, patch) => onItemsChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  return (
    <LoadBreakdown title="固定荷重の内訳" subtitle="使用する項目だけをONにして、各部材・下地の概算荷重を入力します。" total={total}>
      <div style={{ marginBottom: 12 }}>
        <label style={styles.label}>固定荷重プリセット</label>
        <select value={presetKey} onChange={(e) => onApplyPreset(e.target.value)} style={styles.select}>
          {Object.entries(deadLoadPresets).map(([key, preset]) => <option key={key} value={key}>{preset.label}</option>)}
        </select>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {items.map((item, index) => (
          <div key={`${item.id}-${index}`} className="wj-load-item" style={{ display: "grid", gridTemplateColumns: "24px minmax(0,1fr) 118px", gap: 8, alignItems: "center" }}>
            <input type="checkbox" checked={item.enabled} onChange={(e) => updateItem(index, { enabled: e.target.checked })} aria-label={`${item.label}を固定荷重に含める`} />
            <input type="text" value={item.label} onChange={(e) => updateItem(index, { label: e.target.value })} style={{ ...styles.input, height: 36, border: "1px solid #d8e1ec", borderRadius: 8, background: "var(--panel-bg)" }} />
            <div style={{ ...styles.inputRow, height: 36 }}>
              <input type="number" step="any" value={item.value} onChange={(e) => updateItem(index, { value: e.target.value })} style={{ ...styles.input, height: 36, padding: "0 8px" }} />
              <div style={{ ...styles.unit, minWidth: 42, fontSize: 11 }}>N/m2</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ ...styles.note, marginTop: 10 }}>自重は仕様で変わります。仕上げ、合板厚、天井、設備などに応じて調整してください。</div>
    </LoadBreakdown>
  );
}

function LiveLoadSelector({ selectedKey, value, onSelect, onValueChange }) {
  const selected = liveLoadPresets.find((item) => item.key === selectedKey) || liveLoadPresets[0];
  return (
    <LoadBreakdown title="積載荷重の選択" subtitle="用途に応じた積載荷重を選択します。任意入力も可能です。" total={n(value)} tone="blue">
      <label style={styles.label}>用途</label>
      <select value={selectedKey} onChange={(e) => onSelect(e.target.value)} style={styles.select}>
        {liveLoadPresets.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
      </select>
      <div style={{ marginTop: 12 }}>
        <Field label="積載荷重" value={value} onChange={onValueChange} unit="N/m2" note={selected.note} />
      </div>
    </LoadBreakdown>
  );
}

function Meter({ label, ratio, ok }) {
  const safe = Number.isFinite(ratio) ? ratio : 9.99;
  const width = Math.max(0, Math.min(100, safe * 100));
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 8, fontSize: 14 }}>
        <span style={{ fontWeight: 800, color: "#344256" }}>{label}</span>
        <span style={{ fontWeight: 900, color: ok ? "#137a3b" : "#b91c1c" }}>{round(safe * 100, 1)}%</span>
      </div>
      <div style={{ height: 12, overflow: "hidden", borderRadius: 999, background: "var(--subtle-bg)" }}>
        <div style={{ width: `${width}%`, height: "100%", borderRadius: 999, background: ok ? "#22c55e" : "#ef4444" }} />
      </div>
    </div>
  );
}

function StatCard({ title, value, sub, ok }) {
  return (
    <div style={{ background: "var(--subtle-bg)", borderRadius: 8, padding: 16 }}>
      <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 800 }}>{title}</div>
      <div style={{ marginTop: 8, fontSize: 28, lineHeight: 1, fontWeight: 900 }}>{value}</div>
      <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 13 }}>{sub}</div>
      <div style={{ marginTop: 12 }}><Badge ok={ok}>{ok ? "OK" : "NG"}</Badge></div>
    </div>
  );
}

function InfoTile({ title, value, sub }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: 8, padding: 14, background: "var(--panel-bg)" }}>
      <div style={{ color: "var(--muted)", fontSize: 13 }}>{title}</div>
      <div style={{ marginTop: 4, fontWeight: 900 }}>{value}</div>
      {sub ? <div style={{ marginTop: 4, color: "var(--muted)", fontSize: 12 }}>{sub}</div> : null}
    </div>
  );
}

function svgPolyline(points) {
  return points.map((p) => `${round(p.x, 2)},${round(p.y, 2)}`).join(" ");
}

function MiniLegend({ color, label }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#4d5c70", fontWeight: 700 }}>
      <span style={{ width: 18, height: 4, borderRadius: 999, background: color, display: "inline-block" }} />
      {label}
    </span>
  );
}

function DiagramPanel({ title, subtitle, footer, children }) {
  return (
    <div className="wj-diagram-panel" style={{ border: "1px solid var(--border)", borderRadius: 8, background: "var(--panel-bg)", padding: 14 }}>
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontWeight: 900, fontSize: 15 }}>{title}</div>
        {subtitle ? <div style={{ color: "#65758b", fontSize: 12, marginTop: 2 }}>{subtitle}</div> : null}
      </div>
      {children}
      {footer ? <div style={{ marginTop: 8, color: "#65758b", fontSize: 12, lineHeight: 1.6 }}>{footer}</div> : null}
    </div>
  );
}

function SupportSymbol({ type, x, y, side }) {
  const label = supportTypes[type]?.label || "";
  const wallX = side === "left" ? x - 12 : x + 12;
  if (type === "fixed") {
    return (
      <g>
        <line x1={wallX} y1={y - 45} x2={wallX} y2={y + 45} stroke="#334155" strokeWidth="5" />
        {Array.from({ length: 7 }, (_, i) => {
          const yy = y - 42 + i * 14;
          const dx = side === "left" ? -18 : 18;
          return <line key={i} x1={wallX} y1={yy} x2={wallX + dx} y2={yy - 10} stroke="#94a3b8" strokeWidth="2" />;
        })}
        <text x={x} y={y + 68} textAnchor="middle" fontSize="12" fontWeight="800" fill="#4d5c70">{label}</text>
      </g>
    );
  }
  if (type === "pin") {
    return (
      <g>
        <polygon points={`${x},${y + 8} ${x - 26},${y + 50} ${x + 26},${y + 50}`} fill="#f59e0b" />
        <line x1={x - 42} y1={y + 50} x2={x + 42} y2={y + 50} stroke="#65758b" strokeWidth="3" />
        <rect x={x - 44} y={y + 54} width="88" height="9" fill="url(#hatch)" />
        <text x={x} y={y + 82} textAnchor="middle" fontSize="12" fontWeight="800" fill="#4d5c70">{label}</text>
      </g>
    );
  }
  if (type === "roller") {
    return (
      <g>
        <polygon points={`${x},${y + 8} ${x - 26},${y + 46} ${x + 26},${y + 46}`} fill="#10b981" />
        <circle cx={x - 13} cy={y + 56} r="7" fill="#94a3b8" />
        <circle cx={x + 13} cy={y + 56} r="7" fill="#94a3b8" />
        <line x1={x - 42} y1={y + 66} x2={x + 42} y2={y + 66} stroke="#65758b" strokeWidth="3" />
        <text x={x} y={y + 88} textAnchor="middle" fontSize="12" fontWeight="800" fill="#4d5c70">{label}</text>
      </g>
    );
  }
  return (
    <g>
      <line x1={x} y1={y - 26} x2={x} y2={y + 26} stroke="#cbd5e1" strokeWidth="3" strokeDasharray="5 5" />
      <text x={x} y={y + 54} textAnchor="middle" fontSize="12" fontWeight="800" fill="#64748b">{label}</text>
    </g>
  );
}

function LoadArrow({ x, beamY, color = "#dc2626", label }) {
  return (
    <g>
      <line x1={x} y1={beamY - 70} x2={x} y2={beamY - 18} stroke={color} strokeWidth="3" />
      <polygon points={`${x - 7},${beamY - 25} ${x + 7},${beamY - 25} ${x},${beamY - 10}`} fill={color} />
      {label ? <text x={x} y={beamY - 78} textAnchor="middle" fontSize="12" fontWeight="900" fill={color}>{label}</text> : null}
    </g>
  );
}

function MomentArrow({ x, beamY, label }) {
  return (
    <g>
      <path d={`M ${x - 24} ${beamY - 36} A 24 24 0 1 1 ${x + 19} ${beamY - 20}`} fill="none" stroke="#9333ea" strokeWidth="3" />
      <polygon points={`${x + 18},${beamY - 30} ${x + 34},${beamY - 22} ${x + 18},${beamY - 14}`} fill="#9333ea" />
      <text x={x} y={beamY - 70} textAnchor="middle" fontSize="12" fontWeight="900" fill="#9333ea">{label}</text>
    </g>
  );
}

function ExtraLoadGraphics({ loads, x0, x1, beamLeftY, beamRightY, spanM }) {
  const Lpx = x1 - x0;
  const beamYAt = (ratio) => beamLeftY + (beamRightY - beamLeftY) * ratio;
  const xAt = (m) => x0 + clamp(n(m) / positive(spanM), 0, 1) * Lpx;
  const enabledLoads = (loads || []).filter((load) => load.enabled);
  return (
    <g>
      {enabledLoads.map((load, index) => {
        if (load.type === "distributed") {
          const startRatio = clamp(n(load.startM) / positive(spanM), 0, 1);
          const endRatio = clamp(n(load.endM, spanM) / positive(spanM), 0, 1);
          const a = Math.min(startRatio, endRatio);
          const b = Math.max(startRatio, endRatio);
          const startX = x0 + a * Lpx;
          const endX = x0 + b * Lpx;
          const arrows = Array.from({ length: Math.max(2, Math.min(8, Math.round((endX - startX) / 70) + 1)) }, (_, i) => {
            const ratio = a + ((b - a) * i) / Math.max(1, Math.max(2, Math.min(8, Math.round((endX - startX) / 70) + 1)) - 1);
            return <LoadArrow key={i} x={x0 + ratio * Lpx} beamY={beamYAt(ratio)} color="#ea580c" />;
          });
          return (
            <g key={load.id || index}>
              <line x1={startX} y1={34 + index * 10} x2={endX} y2={34 + index * 10} stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />
              {arrows}
              <text x={(startX + endX) / 2} y={24 + index * 10} textAnchor="middle" fontSize="12" fontWeight="900" fill="#ea580c">{round(n(load.value), 0)} N/m</text>
            </g>
          );
        }
        if (load.type === "moment") {
          const ratio = clamp(n(load.positionM) / positive(spanM), 0, 1);
          return <MomentArrow key={load.id || index} x={xAt(load.positionM)} beamY={beamYAt(ratio)} label={`${round(n(load.value), 2)} kN m`} />;
        }
        const ratio = clamp(n(load.positionM) / positive(spanM), 0, 1);
        return <LoadArrow key={load.id || index} x={xAt(load.positionM)} beamY={beamYAt(ratio)} color="#dc2626" label={`${round(n(load.value), 2)} kN`} />;
      })}
    </g>
  );
}

function StructuralDiagrams({ result, b, h, speciesLabel, spanM, pitchMm, deadLoad, liveLoad, liveLoadLabel, extraLoads }) {
  const pts = diagramSamples(result, 61);
  const x0 = 70;
  const x1 = 830;
  const Lpx = x1 - x0;
  const maxM = Math.max(1, result.M);
  const maxV = Math.max(1, Math.abs(result.V));
  const maxDef = Math.max(0.000001, result.deflection);
  const maxStress = Math.max(1, result.bendingStress);
  const qNm = result.lineLoadNmm * 1000;
  const midX = (x0 + x1) / 2;
  const visualRise = clamp(result.angleDeg || 0, -30, 30) * 1.35;
  const beamLeftY = 118 + visualRise / 2;
  const beamRightY = 118 - visualRise / 2;
  const beamMidY = (beamLeftY + beamRightY) / 2;
  const arrows = Array.from({ length: 10 }, (_, i) => {
    const x = x0 + (Lpx * i) / 9;
    const beamY = beamLeftY + ((beamRightY - beamLeftY) * i) / 9;
    return (
      <g key={i}>
        <line x1={x} y1={38} x2={x} y2={beamY - 28} stroke="#2563eb" strokeWidth="2.5" />
        <polygon points={`${x - 6},${beamY - 34} ${x + 6},${beamY - 34} ${x},${beamY - 22}`} fill="#2563eb" />
      </g>
    );
  });
  const defPts = pts.map((p) => ({ x: x0 + p.xn * Lpx, y: 70 + (p.def / maxDef) * 55 }));
  const momentPts = pts.map((p) => ({ x: x0 + p.xn * Lpx, y: 80 + (p.M / maxM) * 80 }));
  const shearPts = pts.map((p) => ({ x: x0 + p.xn * Lpx, y: 90 - (p.V / maxV) * 55 }));
  const stressPts = pts.map((p) => ({ x: x0 + p.xn * Lpx, y: 80 + (p.stress / maxStress) * 78 }));

  return (
    <div className="wj-structural-diagrams" style={{ border: "1px solid var(--border)", borderRadius: 8, background: "var(--diagram-bg)", padding: 16 }}>
      <div className="wj-diagram-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 900 }}>梁モデル・応力図</div>
          <div style={{ marginTop: 4, color: "var(--muted)", fontSize: 12 }}>端部条件と荷重条件を有限要素モデルで簡易計算します。図は形状理解用に拡大しています。</div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={pillStyle("#f0f7ff", "#1f5da8")}>q = {round(qNm, 1)} N/m</span>
          <span style={pillStyle("var(--subtle-bg)", "var(--text-soft)")}>L = {round(spanM, 2)} m</span>
          <span style={pillStyle("var(--subtle-bg)", "var(--text-soft)")}>{supportTypes[result.leftSupport]?.label || "左端"} - {supportTypes[result.rightSupport]?.label || "右端"}</span>
          <span style={pillStyle("var(--subtle-bg)", "var(--text-soft)")}>{round(b, 0)} x {round(h, 0)} mm</span>
        </div>
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        <DiagramPanel title="1. 梁モデル" subtitle="端部条件、等分布荷重、追加荷重、スパン">
          <svg viewBox="0 0 900 240" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="梁モデル">
            <defs>
              <pattern id="hatch" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="#c6d0dc" strokeWidth="2" />
              </pattern>
            </defs>
            <text x="450" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1f5da8">等分布荷重 q = {round(qNm, 1)} N/m</text>
            {arrows}
            <ExtraLoadGraphics loads={extraLoads} x0={x0} x1={x1} beamLeftY={beamLeftY} beamRightY={beamRightY} spanM={spanM} />
            <line x1={x0} y1={beamLeftY} x2={x1} y2={beamRightY} stroke="#344256" strokeWidth="18" strokeLinecap="round" />
            <text x="450" y={Math.min(beamLeftY, beamRightY) - 18} textAnchor="middle" fontSize="13" fontWeight="800" fill="#344256">梁断面 {round(b, 0)} x {round(h, 0)} mm / {speciesLabel}</text>
            <SupportSymbol type={result.leftSupport} x={x0} y={beamLeftY + 8} side="left" />
            <SupportSymbol type={result.rightSupport} x={x1} y={beamRightY + 8} side="right" />
            <text x={x0} y="214" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4d5c70">R = {round(result.leftReaction / 1000, 2)} kN / M = {round(result.leftMomentReaction / 1000000, 2)} kN m</text>
            <text x={x1} y="214" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4d5c70">R = {round(result.rightReaction / 1000, 2)} kN / M = {round(result.rightMomentReaction / 1000000, 2)} kN m</text>
            <line x1={x0} y1="222" x2={x1} y2="222" stroke="#172033" strokeWidth="2" />
            <text x="450" y="238" textAnchor="middle" fontSize="14" fontWeight="900" fill="#172033">スパン L = {round(spanM, 2)} m</text>
          </svg>
        </DiagramPanel>

        <div className="wj-diagram-subgrid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <DiagramPanel title="2. 変形図" subtitle="評価用たわみを拡大表示" footer={`評価たわみ dmax = ${round(result.deflection, 2)} mm / 瞬時 ${round(result.instantDeflection, 2)} mm / 許容 ${round(result.deflectionAllow, 2)} mm`}>
            <svg viewBox="0 0 900 190" style={{ width: "100%", height: "auto", display: "block" }}>
              <line x1={x0} y1="70" x2={x1} y2="70" stroke="#94a3b8" strokeWidth="4" strokeDasharray="10 8" />
              <polyline points={svgPolyline(defPts)} fill="none" stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" />
              <circle cx={midX} cy="125" r="5" fill="#7c3aed" />
              <line x1={midX} y1="70" x2={midX} y2="125" stroke="#7c3aed" strokeWidth="2" strokeDasharray="5 5" />
              <text x={midX + 12} y="105" fontSize="13" fontWeight="800" fill="#6d28d9">dmax</text>
            </svg>
          </DiagramPanel>
          <DiagramPanel title="3. 曲げモーメント図 M" subtitle="曲げモーメント分布" footer={`最大曲げ Mmax = ${round(result.M / 1000000, 3)} kN m`}>
            <svg viewBox="0 0 900 190" style={{ width: "100%", height: "auto", display: "block" }}>
              <line x1={x0} y1="80" x2={x1} y2="80" stroke="#94a3b8" strokeWidth="2" />
              <path d={`M ${x0} 80 L ${svgPolyline(momentPts)} L ${x1} 80 Z`} fill="rgba(245,158,11,.16)" />
              <polyline points={svgPolyline(momentPts)} fill="none" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
              <line x1={midX} y1="80" x2={midX} y2="160" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 5" />
              <text x={midX + 12} y="140" fontSize="13" fontWeight="900" fill="#b45309">Mmax</text>
            </svg>
          </DiagramPanel>
          <DiagramPanel title="4. せん断力図 V" subtitle="せん断力分布" footer={`最大せん断 Vmax = ${round(result.V / 1000, 3)} kN`}>
            <svg viewBox="0 0 900 190" style={{ width: "100%", height: "auto", display: "block" }}>
              <line x1={x0} y1="90" x2={x1} y2="90" stroke="#94a3b8" strokeWidth="2" />
              <path d={`M ${x0} 90 L ${svgPolyline(shearPts)} L ${x1} 90 Z`} fill="rgba(16,185,129,.14)" />
              <polyline points={svgPolyline(shearPts)} fill="none" stroke="#10b981" strokeWidth="5" strokeLinecap="round" />
              <text x={x0 + 8} y="35" fontSize="13" fontWeight="900" fill="#047857">+V</text>
              <text x={x1 - 34} y="158" fontSize="13" fontWeight="900" fill="#047857">-V</text>
            </svg>
          </DiagramPanel>
          <DiagramPanel title="5. 曲げ応力度図" subtitle="上端圧縮・下端引張のイメージ" footer={`最大曲げ応力度 = ${round(result.bendingStress, 2)} N/mm2 / 許容 ${round(result.Fb, 1)} N/mm2`}>
            <svg viewBox="0 0 900 210" style={{ width: "100%", height: "auto", display: "block" }}>
              <line x1={x0} y1="80" x2={x1} y2="80" stroke="#94a3b8" strokeWidth="2" />
              <path d={`M ${x0} 80 L ${svgPolyline(stressPts)} L ${x1} 80 Z`} fill="rgba(239,68,68,.12)" />
              <polyline points={svgPolyline(stressPts)} fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
              <rect x="382" y="38" width="136" height="96" rx="6" fill="var(--subtle-bg)" stroke="#c6d0dc" />
              <line x1="450" y1="48" x2="450" y2="124" stroke="#344256" strokeWidth="2" />
              <polygon points="450,48 416,86 450,124" fill="rgba(59,130,246,.18)" stroke="#2563eb" strokeWidth="2" />
              <polygon points="450,48 484,86 450,124" fill="rgba(239,68,68,.16)" stroke="#ef4444" strokeWidth="2" />
              <text x="450" y="32" textAnchor="middle" fontSize="12" fontWeight="900" fill="#344256">断面内応力度</text>
              <text x="393" y="90" fontSize="11" fontWeight="800" fill="#2563eb">圧縮</text>
              <text x="470" y="90" fontSize="11" fontWeight="800" fill="#ef4444">引張</text>
            </svg>
          </DiagramPanel>
        </div>
      </div>

      <div className="wj-mini-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10, marginTop: 14 }}>
        <InfoTile title="固定荷重 合計" value={`${round(deadLoad, 0)} N/m2`} sub="ON項目の合計" />
        <InfoTile title="積載荷重" value={`${round(liveLoad, 0)} N/m2`} sub={liveLoadLabel} />
        <InfoTile title="負担幅" value={`${round(pitchMm, 0)} mm`} />
        <InfoTile title="端部・勾配" value={`${supportTypes[result.leftSupport]?.label || ""}-${supportTypes[result.rightSupport]?.label || ""}`} sub={`${round(result.angleDeg, 1)} deg`} />
      </div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 14 }}>
        <MiniLegend color="#7c3aed" label="変形図" />
        <MiniLegend color="#f59e0b" label="曲げモーメント図" />
        <MiniLegend color="#10b981" label="せん断力図" />
        <MiniLegend color="#ef4444" label="曲げ応力度図" />
        <MiniLegend color="#dc2626" label="集中荷重" />
        <MiniLegend color="#ea580c" label="部分分布荷重" />
        <MiniLegend color="#9333ea" label="モーメント荷重" />
      </div>
    </div>
  );
}

function pillStyle(background, color) {
  return { borderRadius: 999, background, color, padding: "6px 10px", fontSize: 12, fontWeight: 800, lineHeight: 1.2 };
}

function AppCss() {
  return (
    <style>{`
      * { box-sizing: border-box; }
      body { margin: 0; }
      .wj-theme-light {
        --page-bg: linear-gradient(180deg,#f6f8fb,#ffffff);
        --hero-bg: #172033;
        --hero-text: #ffffff;
        --panel-bg: #ffffff;
        --input-bg: #ffffff;
        --button-bg: #ffffff;
        --subtle-bg: #f7f9fc;
        --diagram-bg: linear-gradient(180deg,#ffffff,#f7f9fc);
        --blue-panel-bg: #f0f7ff;
        --blue-text: #1f5da8;
        --table-head-bg: #f7f9fc;
        --text: #172033;
        --text-soft: #344256;
        --muted: #65758b;
        --border: #dde4ee;
        --border-strong: #d8e1ec;
        --row-highlight: #fff9db;
      }
      .wj-theme-dark {
        --page-bg: linear-gradient(180deg,#0b1120,#111827);
        --hero-bg: #020617;
        --hero-text: #f8fafc;
        --panel-bg: #111827;
        --input-bg: #0f172a;
        --button-bg: #1f2937;
        --subtle-bg: #0f172a;
        --diagram-bg: linear-gradient(180deg,#111827,#0f172a);
        --blue-panel-bg: #10223a;
        --blue-text: #93c5fd;
        --table-head-bg: #0f172a;
        --text: #e5edf7;
        --text-soft: #d8e2ef;
        --muted: #a7b4c7;
        --border: #2b3648;
        --border-strong: #3a4658;
        --row-highlight: #333015;
      }
      .wj-theme-dark input,
      .wj-theme-dark select,
      .wj-theme-dark textarea {
        color-scheme: dark;
      }
      .wj-theme-dark svg text:not([fill="#1f5da8"]):not([fill="#2563eb"]):not([fill="#ef4444"]):not([fill="#047857"]):not([fill="#b45309"]):not([fill="#6d28d9"]):not([fill="#9333ea"]):not([fill="#ea580c"]):not([fill="#dc2626"]) {
        fill: var(--text);
      }
      @media (max-width: 900px) {
        .wj-grid, .wj-hero-grid, .wj-stat-grid, .wj-form-grid, .wj-info-grid, .wj-diagram-subgrid { grid-template-columns: 1fr !important; }
        .wj-mini-grid { grid-template-columns: 1fr 1fr !important; }
        .wj-grid > *, .wj-hero-grid > *, .wj-main > *, .wj-form-grid > *, .wj-stat-grid > *, .wj-info-grid > *, .wj-diagram-subgrid > * { min-width: 0; }
        .wj-main { gap: 14px !important; }
        .wj-result-section { order: 1; }
        .wj-diagram-section { order: 2; }
        .wj-memo-section { order: 3; }
        .wj-compare-section { order: 4; }
        .wj-test-section { order: 5; }
      }
      @media (max-width: 560px) {
        .wj-theme-light, .wj-theme-dark { padding: 10px !important; }
        .wj-theme-light header, .wj-theme-dark header { padding: 16px !important; margin-bottom: 12px !important; }
        .wj-hero-grid h1 { font-size: 30px !important; }
        .wj-hero-grid p { display: none; }
        .wj-hero-grid > div:last-child { padding: 12px !important; }
        .wj-grid { gap: 12px !important; }
        .wj-grid > section, .wj-main > section { padding: 14px !important; }
        .wj-grid h2, .wj-main h2 { font-size: 18px !important; }
        .wj-mini-grid, .wj-load-item { grid-template-columns: 1fr !important; }
        .wj-load-item { gap: 6px !important; padding: 8px; border: 1px solid var(--border); border-radius: 8px; background: var(--panel-bg); }
        .wj-stat-grid { gap: 10px !important; }
        .wj-stat-grid > div { padding: 12px !important; }
        .wj-stat-grid > div > div:nth-child(2) { font-size: 22px !important; }
        .wj-structural-diagrams { padding: 10px !important; }
        .wj-diagram-header { margin-bottom: 8px !important; }
        .wj-diagram-header > div:first-child > div:first-child { font-size: 16px !important; }
        .wj-diagram-header > div:first-child > div:last-child { display: none; }
        .wj-diagram-panel { padding: 8px !important; }
        .wj-diagram-panel > div:first-child { margin-bottom: 4px !important; }
        .wj-diagram-panel svg { max-height: 128px; }
        .wj-diagram-subgrid { gap: 8px !important; }
        .wj-diagram-subgrid .wj-diagram-panel svg { max-height: 96px; }
        .wj-diagram-subgrid .wj-diagram-panel > div:first-child > div:last-child,
        .wj-diagram-panel > div:last-child { display: none; }
        .wj-table { min-width: 620px; font-size: 12px; }
        .wj-table th, .wj-table td { padding: 9px 10px; }
        input, select, button { font-size: 16px !important; }
      }
      .wj-table-wrap {
        width: 100%;
        max-width: 100%;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
      }
      .wj-table { width: 100%; min-width: 720px; border-collapse: collapse; font-size: 14px; }
      .wj-table th { background: var(--table-head-bg); color: var(--muted); font-size: 12px; text-align: left; padding: 12px 14px; }
      .wj-table td { border-top: 1px solid var(--border); padding: 12px 14px; }
    `}</style>
  );
}

function getLiveLoadLabel(key) {
  return liveLoadPresets.find((item) => item.key === key)?.label || "任意入力";
}

export default function WoodJoistChecker() {
  const [spanM, setSpanM] = useState("2.73");
  const [pitchMm, setPitchMm] = useState("455");
  const [deadLoadPresetKey, setDeadLoadPresetKey] = useState("floor");
  const [deadLoadItems, setDeadLoadItems] = useState(() => cloneDeadItems("floor"));
  const deadLoad = useMemo(() => String(sumDeadLoadItems(deadLoadItems)), [deadLoadItems]);
  const [liveLoad, setLiveLoad] = useState("1800");
  const [liveLoadKey, setLiveLoadKey] = useState("residentialRoom");
  const [b, setB] = useState("45");
  const [h, setH] = useState("120");
  const [sectionMode, setSectionMode] = useState("rect");
  const [customArea, setCustomArea] = useState("5400");
  const [customZ, setCustomZ] = useState("108");
  const [customI, setCustomI] = useState("648");
  const [customShearArea, setCustomShearArea] = useState("5400");
  const [species, setSpecies] = useState("sugi");
  const [customMaterialName, setCustomMaterialName] = useState("");
  const [materialE, setMaterialE] = useState(String(timberSpecies.sugi.E));
  const [materialFb, setMaterialFb] = useState(String(timberSpecies.sugi.Fb));
  const [materialFs, setMaterialFs] = useState(String(timberSpecies.sugi.Fs));
  const [deflectionLimit, setDeflectionLimit] = useState("300");
  const [deflectionFactor, setDeflectionFactor] = useState("1.0");
  const [creepCoefficient, setCreepCoefficient] = useState("0.0");
  const [loadCase, setLoadCase] = useState("floor");
  const [beamPreset, setBeamPreset] = useState("simple");
  const [leftSupport, setLeftSupport] = useState("pin");
  const [rightSupport, setRightSupport] = useState("roller");
  const [beamAngleDeg, setBeamAngleDeg] = useState("0");
  const [extraLoads, setExtraLoads] = useState([]);
  const [theme, setTheme] = useState("light");
  const [showTests, setShowTests] = useState(false);

  const result = useMemo(
    () => calculateJoist({ spanM, pitchMm, deadLoad, liveLoad, b, h, sectionMode, customArea, customZ, customI, customShearArea, species, materialE, materialFb, materialFs, deflectionLimit, deflectionFactor, creepCoefficient, leftSupport, rightSupport, beamAngleDeg, extraLoads }),
    [spanM, pitchMm, deadLoad, liveLoad, b, h, sectionMode, customArea, customZ, customI, customShearArea, species, materialE, materialFb, materialFs, deflectionLimit, deflectionFactor, creepCoefficient, leftSupport, rightSupport, beamAngleDeg, extraLoads],
  );
  const selfTests = useMemo(() => runSelfTests(), []);
  const allTestsPassed = selfTests.every((test) => test.passed);
  const liveLoadLabel = getLiveLoadLabel(liveLoadKey);
  const selectedMaterialLabel = materialLabel(species, customMaterialName);

  const presetApply = (presetName) => {
    const found = sectionPresets.find((s) => s.name === presetName);
    if (found) {
      setB(String(found.b));
      setH(String(found.h));
      setSectionMode("rect");
    }
  };

  const applySteelSection = (presetName) => {
    const found = steelSectionPresets.find((s) => s.name === presetName);
    if (found) {
      setB(String(found.b));
      setH(String(found.h));
      setCustomArea(String(found.A));
      setCustomZ(String(found.Z / 1000));
      setCustomI(String(found.I / 10000));
      setCustomShearArea(String(found.Av));
      setSectionMode("custom");
    }
  };

  const handleMaterialSelect = (key) => {
    const preset = getMaterial(key);
    setSpecies(key);
    setMaterialE(String(preset.E));
    setMaterialFb(String(preset.Fb));
    setMaterialFs(String(preset.Fs));
    if (preset.group === "鉄骨") {
      setSectionMode("custom");
      setCreepCoefficient("0.0");
    }
    if (preset.group === "RC") {
      setCreepCoefficient("2.0");
    }
    if (key !== "custom") setCustomMaterialName("");
  };

  const handleCustomMaterialChange = (setter) => (value) => {
    setter(value);
    setSpecies("custom");
  };

  const handleBeamPreset = (key) => {
    const preset = beamPresets[key] || beamPresets.simple;
    setBeamPreset(key);
    setLeftSupport(preset.left);
    setRightSupport(preset.right);
  };

  const updateExtraLoad = (id, patch) => {
    setExtraLoads(extraLoads.map((load) => (load.id === id ? { ...load, ...patch } : load)));
  };

  const addExtraLoad = (type) => {
    setExtraLoads([...extraLoads, createExtraLoad(type, extraLoads.length + 1)]);
  };

  const removeExtraLoad = (id) => {
    setExtraLoads(extraLoads.filter((load) => load.id !== id));
  };

  const applyDeadLoadPreset = (key) => {
    setDeadLoadPresetKey(key);
    setDeadLoadItems(cloneDeadItems(key));
  };

  const handleLiveLoadSelect = (key) => {
    setLiveLoadKey(key);
    const preset = liveLoadPresets.find((item) => item.key === key);
    if (preset && preset.value !== null) setLiveLoad(String(preset.value));
  };

  const handleLoadCase = (v) => {
    setLoadCase(v);
    if (v === "floor") {
      applyDeadLoadPreset("floor");
      setLiveLoad("1800");
      setLiveLoadKey("residentialRoom");
    } else if (v === "roof") {
      applyDeadLoadPreset("roof");
      setLiveLoad("600");
      setLiveLoadKey("roof");
    } else if (v === "storage") {
      applyDeadLoadPreset("storage");
      setLiveLoad("2900");
      setLiveLoadKey("storage");
    }
  };

  const resetFloor = () => {
    setSpanM("2.73");
    setPitchMm("455");
    applyDeadLoadPreset("floor");
    setLiveLoad("1800");
    setLiveLoadKey("residentialRoom");
    setB("45");
    setH("120");
    setSectionMode("rect");
    setCustomArea("5400");
    setCustomZ("108");
    setCustomI("648");
    setCustomShearArea("5400");
    handleMaterialSelect("sugi");
    setDeflectionLimit("300");
    setDeflectionFactor("1.0");
    setCreepCoefficient("0.0");
    setLoadCase("floor");
    handleBeamPreset("simple");
    setBeamAngleDeg("0");
    setExtraLoads([]);
  };

  const compareRows = sectionPresets.map((s) => {
    const r = calculateJoist({ spanM, pitchMm, deadLoad, liveLoad, b: s.b, h: s.h, sectionMode: "rect", species, materialE, materialFb, materialFs, deflectionLimit, deflectionFactor, creepCoefficient, leftSupport, rightSupport, beamAngleDeg, extraLoads });
    return { ...s, fb: r.bendingStress, fs: r.shearStress, d: r.deflection, ok: r.allOk, maxRatio: Math.max(r.bending.ratio, r.shear.ratio, r.def.ratio) };
  });

  return (
    <div className={`wj-theme-${theme}`} style={styles.page}>
      <AppCss />
      <div style={styles.wrap}>
        <header style={styles.hero}>
          <div className="wj-hero-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(280px,.8fr)", gap: 24, alignItems: "end" }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, borderRadius: 999, background: "rgba(255,255,255,.10)", padding: "8px 14px", color: "#e6edf5", fontSize: 14, border: "1px solid rgba(255,255,255,.14)" }}>
                <Mark tone="white">梁</Mark>
                梁 概算検討ツール
              </div>
              <h1 style={{ margin: "18px 0 0", fontSize: "clamp(32px,5vw,56px)", lineHeight: 1.05, fontWeight: 900 }}>梁チェッカー</h1>
              <p style={{ margin: "14px 0 0", maxWidth: 720, color: "#d5dde8", lineHeight: 1.8, fontSize: 15 }}>
                木造、鉄骨、RCの材料と断面を入力して、曲げ、せん断、たわみを簡易判定します。構造図と断面候補の比較も連動します。
              </p>
            </div>
            <div style={{ borderRadius: 8, background: "rgba(255,255,255,.10)", padding: 18, border: "1px solid rgba(255,255,255,.14)" }}>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 14 }}>
                <button type="button" onClick={() => setTheme("light")} style={{ ...styles.button, background: theme === "light" ? "#f8fafc" : "rgba(255,255,255,.08)", color: theme === "light" ? "#172033" : "white", borderColor: "rgba(255,255,255,.25)" }}>明るい</button>
                <button type="button" onClick={() => setTheme("dark")} style={{ ...styles.button, background: theme === "dark" ? "#334155" : "rgba(255,255,255,.08)", color: "white", borderColor: "rgba(255,255,255,.25)" }}>ダーク</button>
              </div>
              <div style={{ color: "#d5dde8", fontSize: 14 }}>現在の判定</div>
              <div style={{ marginTop: 10, display: "flex", gap: 12, alignItems: "center" }}>
                <Mark tone={result.allOk ? "green" : "amber"}>{result.allOk ? "OK" : "!"}</Mark>
                <div>
                  <div style={{ fontSize: 26, fontWeight: 900 }}>{result.allOk ? "概ねOK" : "見直し推奨"}</div>
                  <div style={{ color: "#d5dde8", fontSize: 12 }}>許容応力度・たわみ制限による一次検討</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="wj-grid" style={{ display: "grid", gridTemplateColumns: "400px minmax(0,1fr)", gap: 20 }}>
          <section style={styles.panel}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, marginBottom: 20 }}>
              <div>
                <h2 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontSize: 22, fontWeight: 900 }}><Mark>入</Mark>入力条件</h2>
                <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>梁モデルとして計算</p>
              </div>
              <button type="button" onClick={resetFloor} style={styles.button}>初期値</button>
            </div>

            <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="梁スパン" value={spanM} onChange={setSpanM} unit="m" note="支持点間距離" />
              <Field label="梁ピッチ / 負担幅" value={pitchMm} onChange={setPitchMm} unit="mm" note="455 / 910 など" />
            </div>

            <div style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
              <label style={styles.label}>梁形式</label>
              <select value={beamPreset} onChange={(e) => handleBeamPreset(e.target.value)} style={styles.select}>
                {Object.entries(beamPresets).map(([key, preset]) => <option key={key} value={key}>{preset.label}</option>)}
              </select>
              <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <div>
                  <label style={styles.label}>左端</label>
                  <select value={leftSupport} onChange={(e) => { setLeftSupport(e.target.value); setBeamPreset("custom"); }} style={styles.select}>
                    {Object.entries(supportTypes).map(([key, support]) => <option key={key} value={key}>{support.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={styles.label}>右端</label>
                  <select value={rightSupport} onChange={(e) => { setRightSupport(e.target.value); setBeamPreset("custom"); }} style={styles.select}>
                    {Object.entries(supportTypes).map(([key, support]) => <option key={key} value={key}>{support.label}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <Field label="登り角度" value={beamAngleDeg} onChange={setBeamAngleDeg} unit="deg" note="登り梁・斜め梁の概算用です。" />
              </div>
            </div>

            <div style={{ background: "var(--subtle-bg)", borderRadius: 8, padding: 14, marginTop: 16 }}>
              <label style={styles.label}>用途プリセット</label>
              <select value={loadCase} onChange={(e) => handleLoadCase(e.target.value)} style={styles.select}>
                <option value="floor">住宅床 標準</option>
                <option value="roof">屋根 軽め</option>
                <option value="storage">収納 強め</option>
              </select>
            </div>

            <DeadLoadBreakdown items={deadLoadItems} onItemsChange={setDeadLoadItems} total={n(deadLoad)} onApplyPreset={applyDeadLoadPreset} presetKey={deadLoadPresetKey} />
            <LiveLoadSelector selectedKey={liveLoadKey} value={liveLoad} onSelect={handleLiveLoadSelect} onValueChange={(value) => { setLiveLoad(value); setLiveLoadKey("custom"); }} />

            <div style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "start", flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontWeight: 900 }}>追加荷重</div>
                  <div style={styles.note}>標準の固定荷重・積載荷重に加えて、任意の集中荷重、部分分布荷重、モーメント荷重を重ねます。</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button type="button" onClick={() => addExtraLoad("point")} style={styles.button}>集中</button>
                  <button type="button" onClick={() => addExtraLoad("distributed")} style={styles.button}>分布</button>
                  <button type="button" onClick={() => addExtraLoad("moment")} style={styles.button}>M</button>
                </div>
              </div>
              <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                {extraLoads.length === 0 ? <div style={styles.note}>追加荷重なし</div> : null}
                {extraLoads.map((load) => (
                  <div key={load.id} style={{ border: "1px solid var(--border)", borderRadius: 8, padding: 10, background: "var(--panel-bg)" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "24px minmax(0,1fr) 68px", gap: 8, alignItems: "center" }}>
                      <input type="checkbox" checked={load.enabled} onChange={(e) => updateExtraLoad(load.id, { enabled: e.target.checked })} aria-label={`${loadTypeLabels[load.type]}を有効にする`} />
                      <select value={load.type} onChange={(e) => updateExtraLoad(load.id, { ...createExtraLoad(e.target.value), id: load.id })} style={styles.select}>
                        {Object.entries(loadTypeLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                      </select>
                      <button type="button" onClick={() => removeExtraLoad(load.id)} style={styles.button}>削除</button>
                    </div>
                    {load.type === "distributed" ? (
                      <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 8 }}>
                        <Field label="荷重" value={load.value} onChange={(value) => updateExtraLoad(load.id, { value })} unit="N/m" />
                        <Field label="開始" value={load.startM} onChange={(value) => updateExtraLoad(load.id, { startM: value })} unit="m" />
                        <Field label="終了" value={load.endM} onChange={(value) => updateExtraLoad(load.id, { endM: value })} unit="m" />
                      </div>
                    ) : (
                      <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
                        <Field label={load.type === "moment" ? "モーメント" : "荷重"} value={load.value} onChange={(value) => updateExtraLoad(load.id, { value })} unit={load.type === "moment" ? "kN m" : "kN"} />
                        <Field label="位置" value={load.positionM} onChange={(value) => updateExtraLoad(load.id, { positionM: value })} unit="m" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={styles.label}>断面プリセット</label>
              <select value={`${b} x ${h}`} onChange={(e) => presetApply(e.target.value)} style={styles.select}>
                {sectionPresets.map((s) => <option key={s.name} value={s.name}>{s.name} mm</option>)}
              </select>
            </div>
            <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 16 }}>
              <Field label="幅 b" value={b} onChange={setB} unit="mm" />
              <Field label="せい h" value={h} onChange={setH} unit="mm" />
            </div>
            <div style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
              <div style={{ fontWeight: 900 }}>断面性能</div>
              <div style={styles.note}>木・RCの矩形断面は b x h から自動計算できます。鉄骨H形鋼などは断面性能を直接入力してください。</div>
              <div style={{ marginTop: 12 }}>
                <label style={styles.label}>断面タイプ</label>
                <select value={sectionMode} onChange={(e) => setSectionMode(e.target.value)} style={styles.select}>
                  <option value="rect">矩形断面 b x h から計算</option>
                  <option value="custom">断面性能を直接入力</option>
                </select>
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={styles.label}>鉄骨H形鋼プリセット</label>
                <select value="" onChange={(e) => applySteelSection(e.target.value)} style={styles.select}>
                  <option value="">選択すると A / Z / I / せん断面積を反映</option>
                  {steelSectionPresets.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
                </select>
              </div>
              {sectionMode === "custom" ? (
                <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                  <Field label="断面積 A" value={customArea} onChange={setCustomArea} unit="mm2" />
                  <Field label="断面係数 Z" value={customZ} onChange={setCustomZ} unit="cm3" />
                  <Field label="断面二次 I" value={customI} onChange={setCustomI} unit="cm4" />
                  <Field label="せん断面積 Av" value={customShearArea} onChange={setCustomShearArea} unit="mm2" />
                </div>
              ) : null}
            </div>
            <div style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
              <label style={styles.label}>材料プリセット</label>
              <select value={species} onChange={(e) => handleMaterialSelect(e.target.value)} style={styles.select}>
                {Object.entries(timberSpecies).map(([key, val]) => (
                  <option key={key} value={key}>{val.group} / {val.label}</option>
                ))}
              </select>
              {species === "custom" ? (
                <div style={{ marginTop: 12 }}>
                  <label style={styles.label}>カスタム材料名</label>
                  <input type="text" value={customMaterialName} onChange={(e) => setCustomMaterialName(e.target.value)} placeholder="例: 自社試験材、竹合板など" style={{ ...styles.input, border: "1px solid var(--border-strong)", borderRadius: 8, background: "var(--panel-bg)" }} />
                </div>
              ) : null}
              <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12, marginTop: 12 }}>
                <Field label="ヤング係数 E" value={materialE} onChange={handleCustomMaterialChange(setMaterialE)} unit="N/mm2" />
                <Field label="許容曲げ Fb" value={materialFb} onChange={handleCustomMaterialChange(setMaterialFb)} unit="N/mm2" />
                <Field label="許容せん断 Fs" value={materialFs} onChange={handleCustomMaterialChange(setMaterialFs)} unit="N/mm2" />
              </div>
              <div style={styles.note}>材料値は製品規格、方向、配筋、ひび割れ等で変わります。必要な係数に調整してください。</div>
            </div>
            <div style={{ marginTop: 16 }}>
              <Field label="たわみ制限" value={deflectionLimit} onChange={setDeflectionLimit} unit="L/" />
            </div>
            <div style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
              <div style={{ fontWeight: 900 }}>たわみ評価係数</div>
              <div style={styles.note}>瞬時たわみに係数を掛けて、長期・クリープを含む評価用たわみとして判定します。</div>
              <div className="wj-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <Field label="たわみ係数" value={deflectionFactor} onChange={setDeflectionFactor} unit="x" note="例: 1.0で補正なし" />
                <Field label="クリープ係数" value={creepCoefficient} onChange={setCreepCoefficient} unit="x" note="例: 1.0なら瞬時たわみ相当を加算" />
              </div>
            </div>

            <div style={{ marginTop: 18, border: "1px solid #f7d577", background: "#fff9e8", color: "#814c00", borderRadius: 8, padding: 14, fontSize: 12, lineHeight: 1.8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 900, marginBottom: 4 }}><Mark tone="amber">!</Mark>注意</div>
              これは概算用です。実施設計では基準、接合部、めり込み、欠損、長期・短期、荷重組合せなどを別途確認してください。
            </div>
          </section>

          <main className="wj-main" style={{ display: "grid", gap: 20 }}>
            <section className="wj-diagram-section" style={styles.panel}>
              <h2 style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 0 16px", fontSize: 22, fontWeight: 900 }}><Mark tone="violet">図</Mark>構造図</h2>
              <StructuralDiagrams result={result} b={n(b)} h={n(h)} speciesLabel={selectedMaterialLabel} spanM={n(spanM)} pitchMm={n(pitchMm)} deadLoad={n(deadLoad)} liveLoad={n(liveLoad)} liveLoadLabel={liveLoadLabel} extraLoads={extraLoads} />
            </section>

            <section className="wj-result-section" style={styles.panel}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontSize: 22, fontWeight: 900 }}><Mark>計</Mark>計算結果</h2>
                  <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>断面 {b} x {h} mm / {selectedMaterialLabel} / E {round(result.E, 0)}・Fb {round(result.Fb, 1)}・Fs {round(result.Fs, 1)}</p>
                </div>
                <Badge ok={result.allOk}>{result.allOk ? "3項目すべてOK" : "NG項目あり"}</Badge>
              </div>
              {result.modelWarning ? (
                <div style={{ marginTop: 14, border: "1px solid #f7d577", background: "#fff9e8", color: "#814c00", borderRadius: 8, padding: 12, fontSize: 13, lineHeight: 1.6 }}>
                  {result.modelWarning}
                </div>
              ) : null}
              <div className="wj-stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 14, marginTop: 20 }}>
                <StatCard title="曲げ応力度" value={round(result.bendingStress, 2)} sub={`N/mm2 / 許容 ${round(result.Fb, 1)}`} ok={result.bending.ok} />
                <StatCard title="せん断応力度" value={round(result.shearStress, 2)} sub={`N/mm2 / 許容 ${round(result.Fs, 1)}`} ok={result.shear.ok} />
                <StatCard title="評価たわみ" value={round(result.deflection, 2)} sub={`瞬時 ${round(result.instantDeflection, 2)} mm / 許容 ${round(result.deflectionAllow, 2)}`} ok={result.def.ok} />
              </div>
              <div className="wj-stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 18, marginTop: 22 }}>
                <Meter label="曲げ 使用率" ratio={result.bending.ratio} ok={result.bending.ok} />
                <Meter label="せん断 使用率" ratio={result.shear.ratio} ok={result.shear.ok} />
                <Meter label="たわみ 使用率" ratio={result.def.ratio} ok={result.def.ok} />
              </div>
            </section>

            <section className="wj-memo-section" style={styles.panel}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>計算メモ</h2>
              <div className="wj-info-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 12, marginTop: 16 }}>
                <InfoTile title="等分布線荷重" value={`${round(result.lineLoadNmm * 1000, 1)} N/m`} sub={`約 ${round(result.weightKgM, 1)} kgf/m`} />
                <InfoTile title="最大曲げ M" value={`${round(result.M / 1000000, 3)} kN m`} />
                <InfoTile title="最大せん断 V" value={`${round(result.V / 1000, 3)} kN`} />
                <InfoTile title="瞬時たわみ" value={`${round(result.instantDeflection, 2)} mm`} />
                <InfoTile title="たわみ係数" value={`${round(result.deflectionFactor, 2)} x`} sub={`クリープ ${round(result.creepCoefficient, 2)} x`} />
                <InfoTile title="クリープ増分" value={`${round(result.creepDeflection, 2)} mm`} sub={`評価倍率 ${round(result.deflectionScale, 2)} x`} />
                <InfoTile title="評価たわみ" value={`${round(result.deflection, 2)} mm`} sub={`許容 ${round(result.deflectionAllow, 2)} mm`} />
                <InfoTile title="断面係数 Z" value={`${round(result.Z / 1000, 1)} cm3`} />
              </div>
            </section>

            <section className="wj-compare-section" style={styles.panel}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>断面候補の比較</h2>
              <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>同じスパン・荷重条件でプリセット断面を比較</p>
              <div className="wj-table-wrap" style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
                <table className="wj-table">
                  <thead>
                    <tr><th>断面</th><th>曲げ</th><th>せん断</th><th>たわみ</th><th>最大使用率</th><th>判定</th></tr>
                  </thead>
                  <tbody>
                    {compareRows.map((r) => (
                      <tr key={r.name} style={{ background: r.b === n(b) && r.h === n(h) ? "var(--row-highlight)" : "var(--panel-bg)" }}>
                        <td style={{ fontWeight: 900 }}>{r.name}</td>
                        <td>{round(r.fb, 2)} N/mm2</td>
                        <td>{round(r.fs, 2)} N/mm2</td>
                        <td>{round(r.d, 2)} mm</td>
                        <td style={{ fontWeight: 800 }}>{round(r.maxRatio * 100, 1)}%</td>
                        <td><Badge ok={r.ok}>{r.ok ? "OK" : "NG"}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="wj-test-section" style={styles.panel}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>セルフテスト</h2>
                  <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>計算関数と図用サンプル生成が動くことを確認</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Badge ok={allTestsPassed}>{allTestsPassed ? "全テスト通過" : "失敗あり"}</Badge>
                  <button type="button" onClick={() => setShowTests(!showTests)} style={styles.button}>{showTests ? "隠す" : "表示"}</button>
                </div>
              </div>
              {showTests ? (
                <div className="wj-table-wrap" style={{ marginTop: 16, border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
                  <table className="wj-table" style={{ minWidth: 620 }}>
                    <thead><tr><th>テスト</th><th>結果</th><th>判定</th></tr></thead>
                    <tbody>
                      {selfTests.map((test) => (
                        <tr key={test.name}>
                          <td style={{ fontWeight: 800 }}>{test.name}</td>
                          <td>{test.actual?.total !== undefined ? `${test.actual.total} N/m2` : test.actual?.points ? `${test.actual.points}点` : test.actual?.crashed ? "クラッシュ" : test.actual?.allOk ? "OK" : "NG"}</td>
                          <td><Badge ok={test.passed}>{test.passed ? "PASS" : "FAIL"}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

