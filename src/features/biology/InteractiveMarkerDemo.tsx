import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { getRangeStatus, type LabResult } from '../report/model';

interface DemoBounds {
  min: number;
  max: number;
  step: number;
  defaultLow: number;
  defaultMid: number;
  defaultHigh: number;
  unit: string;
  mechanismTitle: string;
  describeLevel: (value: number, low?: number, high?: number) => string;
}

const DEMO_CONFIG: Record<string, DemoBounds> = {
  creatinine: {
    min: 0.3, max: 2.6, step: 0.1, defaultLow: 0.5, defaultMid: 1.0, defaultHigh: 1.8, unit: 'mg/dL',
    mechanismTitle: 'How kidneys filter creatinine out of blood',
    describeLevel: (v, lo = 0.7, hi = 1.3) =>
      v > hi
        ? `At ${v.toFixed(1)} mg/dL (above interval), more creatinine stays circulating in the blood loop relative to clearance through the filter barrier.`
        : v < lo
          ? `At ${v.toFixed(1)} mg/dL (below interval), very little creatinine remains in circulating blood — which can occur with lower muscle mass or high filtration.`
          : `At ${v.toFixed(1)} mg/dL (within interval), creatinine produced by muscle turnover clears smoothly across the kidney filter.`,
  },
  egfr: {
    min: 20, max: 135, step: 1, defaultLow: 45, defaultMid: 95, defaultHigh: 122, unit: 'mL/min/1.73m²',
    mechanismTitle: 'How quickly kidneys clean blood (filtering pace)',
    describeLevel: (v, lo = 60) =>
      v < lo
        ? `At ${Math.round(v)} mL/min/1.73m² (lower filtration), fewer waste molecules cross the glomerular pores per minute.`
        : `At ${Math.round(v)} mL/min/1.73m², steady plasma flow carries waste molecules efficiently across the kidney filtration membrane.`,
  },
  alt: {
    min: 4, max: 120, step: 1, defaultLow: 6, defaultMid: 24, defaultHigh: 72, unit: 'U/L',
    mechanismTitle: 'ALT enzymes staying inside liver cells vs. slipping into blood',
    describeLevel: (v, lo = 7, hi = 45) =>
      v > hi
        ? `At ${Math.round(v)} U/L (above interval), more ALT enzyme is measured in the bloodstream outside liver cells. A lab count alone does not identify what stressed the cells.`
        : v < lo
          ? `At ${Math.round(v)} U/L (below interval), very little ALT enzyme is circulating in blood outside liver cells.`
          : `At ${Math.round(v)} U/L (within interval), ALT stays mostly inside healthy liver cells with only low baseline levels in blood.`,
  },
  glucose: {
    min: 45, max: 220, step: 1, defaultLow: 60, defaultMid: 86, defaultHigh: 145, unit: 'mg/dL',
    mechanismTitle: 'Sugar circulating in blood vs. entering cells for fuel',
    describeLevel: (v, lo = 70, hi = 99) =>
      v > hi
        ? `At ${Math.round(v)} mg/dL (above interval), extra glucose molecules circulate in the vessel stream relative to cell uptake at collection time.`
        : v < lo
          ? `At ${Math.round(v)} mg/dL (below interval), fewer glucose molecules are circulating in the bloodstream to supply tissues.`
          : `At ${Math.round(v)} mg/dL (within interval), circulating glucose moves steadily from the vessel into cells through uptake channels.`,
  },
  hba1c: {
    min: 3.5, max: 10.5, step: 0.1, defaultLow: 3.8, defaultMid: 5.1, defaultHigh: 7.4, unit: '%',
    mechanismTitle: '3-month sugar memory attached to red blood cells (%)',
    describeLevel: (v, lo = 4.0, hi = 5.6) =>
      v > hi
        ? `At ${v.toFixed(1)}% (above interval), a larger fraction of red-cell hemoglobin picks up attached glucose over the 2–3 month cell lifespan.`
        : v < lo
          ? `At ${v.toFixed(1)}% (below interval), fewer hemoglobin proteins carry attached glucose across recent months.`
          : `At ${v.toFixed(1)}% (within interval), a typical baseline share of hemoglobin carries attached glucose over the red-cell lifespan.`,
  },
  hemoglobin: {
    min: 7.5, max: 18.5, step: 0.1, defaultLow: 10.2, defaultMid: 14.0, defaultHigh: 17.2, unit: 'g/dL',
    mechanismTitle: 'How many oxygen-carrying backpacks travel in each drop',
    describeLevel: (v, lo = 12.0, hi = 16.0) =>
      v < lo
        ? `At ${v.toFixed(1)} g/dL (below interval), blood carries fewer hemoglobin protein packets per deciliter to shuttle O₂ from lungs to tissues.`
        : v > hi
          ? `At ${v.toFixed(1)} g/dL (above interval), red cells hold a denser concentration of oxygen-carrying hemoglobin.`
          : `At ${v.toFixed(1)} g/dL (within interval), hemoglobin molecules inside red blood cells transport oxygen steadily to tissues.`,
  },
  wbc: {
    min: 1.5, max: 18.0, step: 0.1, defaultLow: 3.0, defaultMid: 7.2, defaultHigh: 13.5, unit: 'K/uL',
    mechanismTitle: 'Immune patrol cells circulating in blood',
    describeLevel: (v, lo = 4.0, hi = 11.0) =>
      v > hi
        ? `At ${v.toFixed(1)} K/uL (above interval), more immune white blood cells circulate alongside red cells — a response count, not a specific diagnosis.`
        : v < lo
          ? `At ${v.toFixed(1)} K/uL (below interval), fewer circulating white blood cells appear per microliter of blood.`
          : `At ${v.toFixed(1)} K/uL (within interval), immune cells circulate in balanced proportion alongside red blood cells.`,
  },
  platelets: {
    min: 50, max: 520, step: 5, defaultLow: 105, defaultMid: 250, defaultHigh: 450, unit: 'K/uL',
    mechanismTitle: 'Tiny platelets sealing vessel nicks to stop leaks',
    describeLevel: (v, lo = 150, hi = 400) =>
      v < lo
        ? `At ${Math.round(v)} K/uL (below interval), fewer platelet fragments circulate near a vessel gap to build a fast plug.`
        : v > hi
          ? `At ${Math.round(v)} K/uL (above interval), more platelets circulate through the vessel and cluster densely at repair sites.`
          : `At ${Math.round(v)} K/uL (within interval), circulating platelets adhere smoothly at a tiny vessel break to initiate clotting.`,
  },
  'total-cholesterol': {
    min: 90, max: 300, step: 2, defaultLow: 120, defaultMid: 178, defaultHigh: 250, unit: 'mg/dL',
    mechanismTitle: 'Delivery (LDL) + cleanup (HDL) cholesterol traveling together',
    describeLevel: (v, lo = 140, hi = 220) =>
      v > hi
        ? `At ${Math.round(v)} mg/dL (above interval), overall cholesterol carried across blood lipoproteins is higher; LDL and HDL show how it is split.`
        : v < lo
          ? `At ${Math.round(v)} mg/dL (below interval), the combined circulating cholesterol across lipoproteins is on the lower side.`
          : `At ${Math.round(v)} mg/dL (within interval), cholesterol travels balanced across both outward (LDL) and return (HDL) particles.`,
  },
  ldl: {
    min: 30, max: 210, step: 2, defaultLow: 48, defaultMid: 95, defaultHigh: 168, unit: 'mg/dL',
    mechanismTitle: 'LDL delivery cholesterol vs. blood vessel lining',
    describeLevel: (v, lo = 60, hi = 140) =>
      v > hi
        ? `At ${Math.round(v)} mg/dL (above interval), more LDL cargo particles travel through the vessel and linger near the artery lining.`
        : v < lo
          ? `At ${Math.round(v)} mg/dL (below interval), fewer LDL particles carry cholesterol outward along vessel walls.`
          : `At ${Math.round(v)} mg/dL (within interval), LDL particles deliver cholesterol to cells without heavy buildup along the vessel wall.`,
  },
  hdl: {
    min: 18, max: 95, step: 1, defaultLow: 30, defaultMid: 55, defaultHigh: 82, unit: 'mg/dL',
    mechanismTitle: 'HDL cleanup trucks clearing spare cholesterol to the liver',
    describeLevel: (v, lo = 40, hi = 70) =>
      v < lo
        ? `At ${Math.round(v)} mg/dL (below interval), fewer HDL scavenger particles circulate to collect excess cholesterol back toward the liver.`
        : v > hi
          ? `At ${Math.round(v)} mg/dL (above interval), abundant HDL particles shuttle cholesterol from tissues back toward liver processing.`
          : `At ${Math.round(v)} mg/dL (within interval), HDL particles actively pick up excess cholesterol near vessel walls and shuttle it toward the liver.`,
  },
};

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBadge(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, bg: string, fg: string) {
  ctx.font = '600 10px Inter, system-ui, sans-serif';
  const padX = 7;
  const width = ctx.measureText(text).width + padX * 2;
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, x, y, width, 18, 4);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.fillText(text, x + padX, y + 12.5);
}

function renderSimulationFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: string,
  value: number,
  bounds: DemoBounds,
  time: number,
) {
  ctx.clearRect(0, 0, w, h);

  // Gallery white/neutral backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(1, '#f4f4f5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const norm = Math.max(0, Math.min(1, (value - bounds.min) / (bounds.max - bounds.min)));

  if (key === 'creatinine' || key === 'egfr') {
    const clearanceRatio = key === 'egfr' ? norm : 1 - norm * 0.78;
    // Upper capillary loop (blood)
    ctx.fillStyle = '#f8e6e2';
    drawRoundedRect(ctx, 18, 28, w - 36, 56, 22);
    ctx.fill();
    ctx.strokeStyle = '#c88074';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Porous glomerular filter barrier
    ctx.strokeStyle = '#628e7d';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(42, 98);
    ctx.lineTo(w - 42, 98);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lower filtrate tubule
    ctx.fillStyle = '#e5f0ea';
    drawRoundedRect(ctx, 18, 112, w - 36, 54, 18);
    ctx.fill();
    ctx.strokeStyle = '#4f8c7a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Flowing RBCs in blood (stay above filter)
    for (let i = 0; i < 6; i += 1) {
      const px = 34 + ((i * 78 + time * 42) % (w - 68));
      const py = 54 + Math.sin(time * 2 + i) * 7;
      ctx.fillStyle = '#bd685e';
      ctx.beginPath();
      ctx.ellipse(px, py, 10, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Creatinine particles: some cross filter into tubule, rest remain in blood
    const totalParticles = key === 'creatinine' ? Math.round(7 + norm * 16) : 14;
    for (let i = 0; i < totalParticles; i += 1) {
      const passes = (i / totalParticles) < clearanceRatio;
      const speed = 32 + (i % 4) * 9;
      const phase = ((i * 53 + time * speed) % (w - 84)) / (w - 84);
      const px = 42 + phase * (w - 84);
      let py = 46 + (i % 3) * 14;
      if (passes) {
        if (phase < 0.35) py = 60;
        else if (phase < 0.62) py = 60 + ((phase - 0.35) / 0.27) * 75;
        else py = 138 + Math.sin(i * 2) * 8;
      }
      ctx.fillStyle = passes ? '#377c6d' : '#c67d39';
      ctx.beginPath();
      ctx.arc(px, py, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fffefa';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    drawBadge(ctx, 'Blood capillary (RBCs stay inside)', 24, 8, '#f5ebe7', '#7b433b');
    drawBadge(ctx, 'Kidney filter barrier → urine filtrate', 24, h - 24, '#e4efe8', '#255d51');
    return;
  }

  if (key === 'alt') {
    // Hepatocytes row on top
    const cellW = (w - 56) / 4;
    const leakRate = Math.max(0.08, Math.min(0.95, norm));
    for (let i = 0; i < 4; i += 1) {
      const cx = 20 + i * (cellW + 5);
      ctx.fillStyle = leakRate > 0.55 ? '#f5eadf' : '#e6efe7';
      drawRoundedRect(ctx, cx, 24, cellW, 66, 10);
      ctx.fill();
      ctx.strokeStyle = leakRate > 0.55 ? '#c68449' : '#6f9c88';
      ctx.lineWidth = 1.8;
      if (leakRate > 0.55) ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      // Nucleus
      ctx.fillStyle = '#9aa8b8';
      ctx.beginPath();
      ctx.arc(cx + cellW * 0.5, 48, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sinusoid bloodstream below
    ctx.fillStyle = '#f8e6e2';
    drawRoundedRect(ctx, 18, 108, w - 36, 56, 20);
    ctx.fill();
    ctx.strokeStyle = '#c88074';
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 0; i < 5; i += 1) {
      const rx = 38 + ((i * 88 + time * 36) % (w - 76));
      ctx.fillStyle = '#bc665d';
      ctx.beginPath();
      ctx.ellipse(rx, 136 + Math.sin(time + i) * 7, 9, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // ALT enzymes inside cells vs released in blood
    const bloodCount = Math.round(2 + leakRate * 18);
    const cellCount = Math.max(4, 18 - Math.round(leakRate * 8));
    for (let i = 0; i < cellCount; i += 1) {
      const cellIdx = i % 4;
      const cx = 36 + cellIdx * (cellW + 5) + ((i * 19) % (cellW - 32));
      const cy = 36 + ((i * 13 + Math.sin(time * 2 + i) * 4) % 40);
      ctx.fillStyle = '#387d6d';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < bloodCount; i += 1) {
      const px = 34 + ((i * 47 + time * 44) % (w - 68));
      const py = 122 + ((i * 17) % 28);
      ctx.fillStyle = '#c97b38';
      ctx.beginPath();
      ctx.arc(px, py, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fffefa';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    drawBadge(ctx, 'Liver cells (ALT stored inside)', 24, 6, '#e6efe7', '#295b4e');
    drawBadge(ctx, `Bloodstream (${bloodCount} circulating ALT enzymes)`, 24, h - 24, '#f5ebe7', '#7b433b');
    return;
  }

  if (key === 'glucose') {
    // Bloodstream top, muscle cell bottom with GLUT gates
    ctx.fillStyle = '#f8e6e2';
    drawRoundedRect(ctx, 18, 28, w - 36, 62, 22);
    ctx.fill();
    ctx.strokeStyle = '#c88074';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#e7f0ea';
    drawRoundedRect(ctx, 18, 108, w - 36, 58, 12);
    ctx.fill();
    ctx.strokeStyle = '#689a86';
    ctx.lineWidth = 2;
    ctx.stroke();

    // GLUT gates along cell top membrane
    for (let g = 0; g < 3; g += 1) {
      const gx = 110 + g * 120;
      ctx.fillStyle = '#387c6d';
      drawRoundedRect(ctx, gx - 10, 96, 20, 18, 4);
      ctx.fill();
    }

    const count = Math.round(5 + norm * 24);
    for (let i = 0; i < count; i += 1) {
      const px = 32 + ((i * 41 + time * 42) % (w - 64));
      const entering = i % 3 === 0 && norm < 0.72;
      const py = entering ? 82 + ((Math.sin(time * 2 + i) + 1) * 0.5) * 54 : 44 + ((i * 19) % 34);
      ctx.fillStyle = '#d39244';
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fffefa';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    drawBadge(ctx, 'Bloodstream glucose', 24, 8, '#f5ebe7', '#7b433b');
    drawBadge(ctx, 'Tissue cells & uptake channels', 24, h - 24, '#e4efe8', '#255d51');
    return;
  }

  if (key === 'hba1c') {
    // 120-day vessel timeline showing percentage of glycated hemoglobin
    ctx.fillStyle = '#f8e6e2';
    drawRoundedRect(ctx, 18, 36, w - 36, 114, 24);
    ctx.fill();
    ctx.strokeStyle = '#c88074';
    ctx.lineWidth = 2;
    ctx.stroke();

    const pct = Math.max(3, Math.min(12, value));
    const totalHb = 24;
    const glycatedCount = Math.max(1, Math.round((pct / 15) * totalHb));

    for (let i = 0; i < 6; i += 1) {
      const cx = 56 + ((i * 74 + time * 26) % (w - 112));
      const cy = 92 + (i % 2 === 0 ? -20 : 20);
      ctx.fillStyle = '#c9786d';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      // 4 Hb spots inside each RBC
      for (let s = 0; s < 4; s += 1) {
        const idx = i * 4 + s;
        const sx = cx - 9 + (s % 2) * 18;
        const sy = cy - 5 + Math.floor(s / 2) * 10;
        const glycated = idx < glycatedCount;
        ctx.fillStyle = glycated ? '#e09d3e' : '#f4dad5';
        ctx.beginPath();
        ctx.arc(sx, sy, glycated ? 4.2 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Timeline arrow
    ctx.strokeStyle = '#6a867b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(28, h - 24);
    ctx.lineTo(w - 28, h - 24);
    ctx.stroke();
    ctx.fillStyle = '#536b67';
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.fillText('Day 1 (new red cell)', 28, h - 30);
    ctx.fillText('~120 days (~3-month glycation record)', w - 210, h - 30);
    drawBadge(ctx, `${pct.toFixed(1)}% hemoglobin with attached sugar`, 24, 10, '#f5eee2', '#8f5d29');
    return;
  }

  if (key === 'hemoglobin') {
    // Lung left -> tissue right O2 transport
    ctx.fillStyle = '#f8e6e2';
    drawRoundedRect(ctx, 18, 42, w - 36, 104, 28);
    ctx.fill();
    ctx.strokeStyle = '#c88074';
    ctx.lineWidth = 2;
    ctx.stroke();

    const rbcCount = Math.max(3, Math.round(3 + norm * 6));
    const o2PerCell = Math.max(1, Math.round(1 + norm * 3));
    for (let i = 0; i < rbcCount; i += 1) {
      const px = 42 + ((i * 58 + time * 46) % (w - 84));
      const py = 72 + (i % 3) * 22 + Math.sin(time * 2 + i) * 4;
      ctx.fillStyle = '#bf6358';
      ctx.beginPath();
      ctx.ellipse(px, py, 16, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let o = 0; o < o2PerCell; o += 1) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px - 6 + o * 5, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawBadge(ctx, 'Lungs: O₂ loads', 24, 12, '#e6eff3', '#3b647b');
    drawBadge(ctx, 'Tissues: O₂ delivered', w - 148, 12, '#e6efe8', '#255d51');
    return;
  }

  if (key === 'wbc') {
    ctx.fillStyle = '#f8e6e2';
    drawRoundedRect(ctx, 18, 34, w - 36, 122, 26);
    ctx.fill();
    ctx.strokeStyle = '#c88074';
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 0; i < 8; i += 1) {
      const rx = 34 + ((i * 58 + time * 38) % (w - 68));
      const ry = 56 + (i % 3) * 32;
      ctx.fillStyle = '#c77268';
      ctx.beginPath();
      ctx.ellipse(rx, ry, 10, 6, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    const wbcCount = Math.max(1, Math.round(1 + norm * 9));
    for (let i = 0; i < wbcCount; i += 1) {
      const wx = 44 + ((i * 73 + time * 24) % (w - 88));
      const wy = 62 + ((i * 29) % 66) + Math.cos(time + i) * 5;
      ctx.fillStyle = '#eef5f1';
      ctx.beginPath();
      ctx.arc(wx, wy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6c9888';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Multi-lobed nucleus
      ctx.fillStyle = '#7b6891';
      ctx.beginPath();
      ctx.arc(wx - 3, wy - 2, 4, 0, Math.PI * 2);
      ctx.arc(wx + 4, wy + 2, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    drawBadge(ctx, `${wbcCount} patrolling white blood cells shown`, 24, 10, '#eef2f6', '#4c4062');
    return;
  }

  if (key === 'platelets') {
    // Vessel wall with micro-gap in lower endothelium
    const gapCenter = w * 0.52;
    ctx.fillStyle = '#f8e6e2';
    ctx.fillRect(18, 42, w - 36, 104);

    ctx.strokeStyle = '#ba7369';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(18, 42);
    ctx.lineTo(w - 18, 42);
    ctx.moveTo(18, 146);
    ctx.lineTo(gapCenter - 26, 146);
    ctx.moveTo(gapCenter + 26, 146);
    ctx.lineTo(w - 18, 146);
    ctx.stroke();

    // Flowing RBCs
    for (let i = 0; i < 5; i += 1) {
      const rx = 38 + ((i * 88 + time * 48) % (w - 76));
      ctx.fillStyle = '#c56e64';
      ctx.beginPath();
      ctx.ellipse(rx, 80 + (i % 2) * 18, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const plateletCount = Math.max(4, Math.round(4 + norm * 22));
    const plugCount = Math.round(plateletCount * 0.55);
    for (let i = 0; i < plugCount; i += 1) {
      const px = gapCenter - 20 + ((i * 11) % 40);
      const py = 144 - Math.floor(i / 4) * 7 + Math.sin(time * 3 + i) * 1.2;
      ctx.fillStyle = '#d79e47';
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = plugCount; i < plateletCount; i += 1) {
      const px = 32 + ((i * 53 + time * 52) % (w - 64));
      const py = 62 + ((i * 19) % 64);
      ctx.fillStyle = '#e0ad58';
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    drawBadge(ctx, 'Vessel micro-break & platelet plug response', 24, 12, '#f5eee2', '#8f5d29');
    return;
  }

  // Lipoproteins: LDL vs HDL vs Total Cholesterol
  ctx.fillStyle = '#f8e6e2';
  drawRoundedRect(ctx, 18, 34, w - 36, 94, 18);
  ctx.fill();
  ctx.strokeStyle = '#c88074';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Arterial endothelium wall strip below
  ctx.fillStyle = '#ebd7cf';
  drawRoundedRect(ctx, 18, 136, w - 36, 30, 8);
  ctx.fill();
  ctx.strokeStyle = '#c49689';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (key === 'ldl' || key === 'total-cholesterol') {
    const ldlCount = Math.max(3, Math.round(3 + norm * 14));
    for (let i = 0; i < ldlCount; i += 1) {
      const px = 36 + ((i * 44 + time * 32) % (w - 72));
      const linger = i % 3 === 0 && norm > 0.55;
      const py = linger ? 124 + Math.sin(time + i) * 3 : 56 + ((i * 19) % 52);
      ctx.fillStyle = '#d99a47';
      ctx.beginPath();
      ctx.arc(px, py, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#996023';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  if (key === 'hdl' || key === 'total-cholesterol') {
    const hdlCount = key === 'hdl' ? Math.max(3, Math.round(3 + norm * 14)) : 5;
    for (let i = 0; i < hdlCount; i += 1) {
      // Moves right toward liver clearance & lifts off wall
      const px = 36 + ((i * 61 + time * 42) % (w - 72));
      const py = 112 - ((i * 17 + time * 14) % 56);
      ctx.fillStyle = '#387e6e';
      ctx.beginPath();
      ctx.arc(px, py, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fffefa';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  drawBadge(
    ctx,
    key === 'hdl'
      ? 'HDL clears cholesterol → toward liver'
      : key === 'ldl'
        ? 'LDL delivers cholesterol along vessel wall'
        : 'Combined LDL (amber) + HDL (green) cargo',
    24,
    10,
    key === 'hdl' ? '#e5f0eb' : '#f5eee2',
    key === 'hdl' ? '#235a4e' : '#8f5d29',
  );
  drawBadge(ctx, 'Artery lining', 24, h - 24, '#f2e6e1', '#774b3e');
}

export function InteractiveMarkerDemo({ result }: { result: LabResult }) {
  const canonicalKey = result.canonicalKey;
  const bounds = canonicalKey ? DEMO_CONFIG[canonicalKey] : undefined;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const effectiveBounds = useMemo(() => {
    if (!bounds) return undefined;
    const val = result.numericValue;
    if (typeof val !== 'number' || !Number.isFinite(val)) return bounds;
    return {
      ...bounds,
      min: Math.min(bounds.min, val),
      max: Math.max(bounds.max, val),
    };
  }, [bounds, result.numericValue]);

  const initialValue = result.numericValue ?? effectiveBounds?.defaultMid ?? 0;
  const [simValue, setSimValue] = useState<number>(initialValue);
  const [playing, setPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    setSimValue(result.numericValue ?? effectiveBounds?.defaultMid ?? 0);
  }, [result.id, result.numericValue, effectiveBounds?.defaultMid]);

  useEffect(() => {
    if (!canvasRef.current || !canonicalKey || !effectiveBounds) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (playing) time += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 440;
      const cssH = canvas.clientHeight || 194;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      renderSimulationFrame(ctx, cssW, cssH, canonicalKey, simValue, effectiveBounds, time);
      ctx.restore();

      if (playing) rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [canonicalKey, effectiveBounds, simValue, playing]);

  if (!canonicalKey || !effectiveBounds) return null;

  const reportStatus = getRangeStatus(result);
  const lowPreset = result.referenceLow !== undefined ? Math.max(effectiveBounds.min, result.referenceLow * 0.8) : effectiveBounds.defaultLow;
  const midPreset =
    result.referenceLow !== undefined && result.referenceHigh !== undefined
      ? Number(((result.referenceLow + result.referenceHigh) / 2).toFixed(effectiveBounds.step < 1 ? 1 : 0))
      : effectiveBounds.defaultMid;
  const highPreset = result.referenceHigh !== undefined ? Math.min(effectiveBounds.max, result.referenceHigh * 1.25) : effectiveBounds.defaultHigh;

  return (
    <section className="interactive-demo" aria-labelledby="interactive-demo-title">
      <div className="interactive-demo-head">
        <div>
          <h4 id="interactive-demo-title">{effectiveBounds.mechanismTitle}</h4>
          <p>Explore how biological behavior changes across lower, within-interval, and higher levels.</p>
        </div>
        <div className="demo-play-controls">
          <button type="button" className="demo-icon-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause simulation' : 'Play simulation'}>
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          {result.numericValue !== undefined && (
            <button type="button" className="demo-icon-btn" onClick={() => setSimValue(result.numericValue!)}>
              <RotateCcw size={13} aria-hidden="true" /> My value
            </button>
          )}
        </div>
      </div>

      <div className="demo-canvas-wrap">
        <canvas ref={canvasRef} className="demo-canvas" role="img" aria-label={`Interactive simulation for ${result.originalLabel}`} />
      </div>

      <div className="demo-slider-panel">
        <div className="demo-slider-top">
          <label htmlFor={`sim-slider-${result.id}`}>
            <SlidersHorizontal size={13} aria-hidden="true" /> Demonstrate level:
          </label>
          <strong className="demo-current-value">
            {effectiveBounds.step < 1 ? simValue.toFixed(1) : Math.round(simValue)} {result.unit ?? effectiveBounds.unit}
          </strong>
        </div>
        <input
          id={`sim-slider-${result.id}`}
          type="range"
          min={effectiveBounds.min}
          max={effectiveBounds.max}
          step={effectiveBounds.step}
          value={simValue}
          onChange={(event) => setSimValue(Number(event.currentTarget.value))}
        />
        <div className="demo-presets" role="group" aria-label="Level demonstration presets">
          <button type="button" onClick={() => setSimValue(lowPreset)}>Lower example</button>
          <button type="button" onClick={() => setSimValue(midPreset)}>Inside interval</button>
          <button type="button" onClick={() => setSimValue(highPreset)}>Higher example</button>
          {result.numericValue !== undefined && (
            <button type="button" className={`preset-report preset-${reportStatus}`} onClick={() => setSimValue(result.numericValue!)}>
              Report: {result.valueText}
            </button>
          )}
        </div>
      </div>

      <p className="demo-description">{effectiveBounds.describeLevel(simValue, result.referenceLow, result.referenceHigh)}</p>
      <p className="demo-disclaimer">
        Educational mechanism illustration only — does not simulate your individual organs or diagnose why a lab value changed.
      </p>
    </section>
  );
}
