import { useState, useMemo, useEffect } from "react";

const EMPLOYEES = [
  { id: "bili",    name: "BILI",    role: "Spesialis / Senior", rate: 100000, bonus: 100000, specialRule: true },
  { id: "nasikin", name: "NASIKIN", role: "Staf Operasional",   rate: 65000,  bonus: 100000 },
  { id: "diki",    name: "DIKI",    role: "Staf Operasional",   rate: 65000,  bonus: 100000 },
  { id: "rizki",   name: "RIZKI",   role: "Staf Operasional",   rate: 65000,  bonus: 100000 },
];

function getBonusPct(absentCount) {
  if (absentCount <= 2) return 100;
  if (absentCount === 3) return 75;
  if (absentCount === 4) return 50;
  if (absentCount === 5) return 25;
  return 0;
}

function fmt(n) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const SHEET_URL = "https://script.google.com/macros/s/AKfycbzDv34j3nY8-c9jk376xJQAO1F9qqT-UHOJwpNm_7oPJyQHOGnRx69OrhVmfevxO9sWMg/exec";

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

// ── Royal Sapphire Executive Ledger Theme ─────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  :root {
    --sapphire-950: #091747;
    --sapphire-900: #0D2C8E;
    --sapphire-800: #1746A2;
    --sapphire-500: #3B82F6;
    --sapphire-300: #7DB2FF;
    --sapphire-100: #E6F0FF;

    --bg-page: var(--sapphire-100);
    --bg-card: #ffffff;
    --bg-subtle: #f5f9ff;

    --ink-primary: var(--sapphire-950);
    --ink-secondary: #1e3a6e;
    --ink-muted: #4b6491;

    --accent: var(--sapphire-800);
    --accent-hover: var(--sapphire-900);
    --accent-soft: var(--sapphire-100);

    --accent-emerald: #047857;
    --accent-rose: #be123c;
    --accent-amber: #b45309;

    --border-hairline: #cdddfb;
    --border-color: var(--sapphire-300);

    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 20px;

    --shadow-sm: 0 1px 2px rgba(9, 23, 71, 0.06);
    --shadow-card: 0 1px 3px rgba(9, 23, 71, 0.06), 0 8px 24px -12px rgba(13, 44, 142, 0.12);
    --shadow-modal: 0 24px 48px -12px rgba(9, 23, 71, 0.32);

    --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  }

  body {
    background-color: var(--bg-page);
    color: var(--ink-primary);
    font-family: var(--font-sans);
    min-height: 100vh;
    line-height: 1.55;
  }

  .app-container {
    max-width: 1080px;
    margin: 0 auto;
    padding: 28px 20px 64px;
  }

  /* Header */
  .header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    padding-bottom: 22px;
    margin-bottom: 22px;
    border-bottom: 1px solid var(--border-hairline);
    text-align: left;
  }

  .brand-title {
    font-size: clamp(1.375rem, 2.4vw, 1.75rem);
    font-weight: 800;
    color: var(--ink-primary);
    letter-spacing: -0.025em;
    line-height: 1.15;
  }

  .brand-sub {
    margin-top: 4px;
    font-size: 13px;
    font-weight: 500;
    color: var(--ink-muted);
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  /* Unified 4-Column Ledger Summary Strip */
  .summary-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    background: var(--bg-card);
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
    margin-bottom: 22px;
    overflow: hidden;
  }
  .summary-card {
    min-width: 0;
    padding: 18px 20px;
    text-align: left;
    border-right: 1px solid var(--border-hairline);
  }
  .summary-card:last-child {
    border-right: none;
  }
  .summary-card.highlight {
    background: var(--sapphire-900);
  }
  .summary-top {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-muted);
    margin-bottom: 6px;
  }
  .summary-card.highlight .summary-top {
    color: var(--sapphire-100);
    font-weight: 600;
  }
  .summary-val {
    font-size: clamp(1.05rem, 2vw, 1.35rem);
    font-weight: 800;
    color: var(--ink-primary);
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  .summary-card.highlight .summary-val {
    color: #ffffff;
  }

  /* Controls & Segmented Step Tabs */
  .controls-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 22px;
    gap: 12px;
    flex-wrap: wrap;
  }

  .tabs-wrapper {
    background: #d5e4ff;
    border: 1px solid var(--border-hairline);
    padding: 4px;
    border-radius: var(--radius-md);
    display: inline-flex;
    gap: 4px;
    flex-wrap: wrap;
  }
  .tab-btn {
    min-height: 44px;
    padding: 9px 18px;
    font-size: 13px;
    font-weight: 700;
    border: none;
    background: transparent;
    color: var(--ink-secondary);
    cursor: pointer;
    transition: background-color 0.15s, color 0.15s;
    border-radius: 9px;
  }
  .tab-btn:hover:not(.active) {
    color: var(--ink-primary);
    background: rgba(255, 255, 255, 0.55);
  }
  .tab-btn.active {
    background: var(--bg-card);
    color: var(--accent);
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
  }

  .period-selector {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .select-box {
    min-height: 44px;
    border: 1px solid var(--border-color);
    padding: 8px 14px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-primary);
    background: var(--bg-card);
    cursor: pointer;
  }
  .select-box:hover {
    border-color: var(--ink-muted);
  }

  /* Employee Card */
  .emp-card {
    min-width: 0;
    background: var(--bg-card);
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-lg);
    margin-bottom: 18px;
    box-shadow: var(--shadow-card);
    overflow: hidden;
    text-align: left;
  }
  .emp-header {
    padding: 18px 24px;
    border-bottom: 1px solid var(--border-hairline);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    background: var(--bg-subtle);
  }
  .emp-profile {
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
  }
  .emp-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--ink-primary);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 15px;
    flex-shrink: 0;
  }
  .emp-name {
    font-weight: 700;
    font-size: 16px;
    color: var(--ink-primary);
    text-align: left;
  }
  .emp-role {
    font-size: 12px;
    font-weight: 500;
    color: var(--ink-muted);
    text-align: left;
  }
  .emp-rate {
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-primary);
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
  .emp-tag {
    font-size: 11px;
    font-weight: 700;
    color: var(--accent);
    background: var(--accent-soft);
    border: 1px solid #bfdbfe;
    padding: 2px 8px;
    border-radius: 6px;
  }

  .emp-body {
    padding: 22px 24px 24px;
  }

  /* Progress Bar */
  .progress-wrap {
    margin-bottom: 16px;
  }
  .progress-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-secondary);
    margin-bottom: 6px;
    font-variant-numeric: tabular-nums;
  }
  .progress-track {
    width: 100%;
    height: 6px;
    background: var(--sapphire-100);
    border-radius: 999px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    background: var(--sapphire-500);
    border-radius: 999px;
    transition: width 0.25s ease;
  }

  /* Legend Box */
  .legend-box {
    background: var(--bg-card);
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-lg);
    padding: 16px 20px;
    margin-bottom: 18px;
    box-shadow: var(--shadow-sm);
    text-align: left;
  }
  .legend-title {
    font-size: 12px;
    font-weight: 700;
    color: var(--ink-primary);
    margin-bottom: 10px;
  }
  .legend-items {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 18px;
    align-items: center;
    margin-bottom: 10px;
  }
  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 500;
    color: var(--ink-secondary);
  }
  .legend-dot {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    display: inline-block;
    flex-shrink: 0;
  }
  .legend-dot.present { background: #059669; border: 1px solid #047857; }
  .legend-dot.half { background: #0284c7; border: 1px solid #0369a1; }
  .legend-dot.izin { background: #eab308; border: 1px solid #ca8a04; }
  .legend-dot.alpha { background: #dc2626; border: 1px solid #b91c1c; }
  .legend-dot.holiday { background: #cbd5e1; border: 1.5px dashed #475569; }
  .legend-flow {
    font-size: 12px;
    color: var(--ink-muted);
    font-weight: 500;
    padding-top: 8px;
    border-top: 1px solid var(--border-hairline);
  }

  /* Calendar Grid (Absensi) */
  .days-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
    gap: 7px;
    margin-bottom: 20px;
  }
  .day-btn {
    min-height: 58px;
    padding: 6px 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    background: #ffffff;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s;
    font-family: var(--font-mono);
  }
  .day-btn:hover {
    border-color: var(--accent);
    background: var(--bg-subtle);
  }
  .day-btn.present {
    background: #059669;
    border-color: #047857;
    color: #ffffff;
  }
  .day-btn.half {
    background: #0284c7;
    border-color: #0369a1;
    color: #ffffff;
  }
  .day-btn.izin {
    background: #eab308;
    border-color: #ca8a04;
    color: var(--sapphire-950);
  }
  .day-btn.absent, .day-btn.alpha {
    background: #dc2626;
    border-color: #b91c1c;
    color: #ffffff;
  }
  .day-btn.holiday {
    background: #e2e8f0;
    border: 1.5px dashed #64748b;
    color: #334155;
  }
  .day-btn.holiday.present,
  .day-btn.holiday.half {
    background: var(--sapphire-800);
    border: 1.5px solid var(--sapphire-900);
    color: #ffffff;
  }
  .day-num { font-size: 14px; font-weight: 700; line-height: 1.2; }
  .day-status { font-size: 9px; font-weight: 700; margin-top: 3px; letter-spacing: 0.02em; }

  /* Holiday 7-Column Calendar */
  .cal-grid-wrap {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
    gap: 16px;
  }
  .cal-emp-box {
    min-width: 0;
    padding: 18px;
    background: var(--bg-subtle);
    border-radius: var(--radius-md);
    border: 1px solid var(--border-hairline);
  }
  .cal-emp-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
  }
  .cal-7 {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 5px;
  }
  .cal-weekday {
    text-align: center;
    font-size: 10px;
    font-weight: 700;
    color: var(--ink-muted);
    padding-bottom: 4px;
    text-transform: uppercase;
  }
  .cal-day-btn {
    min-height: 44px;
    border-radius: 8px;
    border: 1px solid var(--border-hairline);
    background: #ffffff;
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-primary);
    cursor: pointer;
    transition: background-color 0.15s, border-color 0.15s;
  }
  .cal-day-btn:hover {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .cal-day-btn.selected {
    background: var(--accent);
    border-color: var(--accent);
    color: #ffffff;
  }

  /* Kasbon Box */
  .kasbon-box {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    padding: 12px 14px;
    margin-bottom: 14px;
    background: var(--bg-subtle);
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-sm);
  }
  .kasbon-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .kasbon-label {
    font-size: 12px;
    font-weight: 700;
    color: var(--ink-primary);
  }
  .kasbon-hint {
    font-size: 11px;
    font-weight: 500;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }
  .kasbon-controls {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .kasbon-input {
    min-height: 44px;
    width: 150px;
    padding: 8px 12px;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-primary);
    background: #ffffff;
    font-variant-numeric: tabular-nums;
  }
  .kasbon-input:disabled {
    background: #f1f5f9;
    color: var(--ink-muted);
  }

  /* Stats Grid */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 10px;
  }
  .stat-card {
    background: var(--bg-subtle);
    border: 1px solid var(--border-hairline);
    padding: 12px 14px;
    border-radius: var(--radius-sm);
  }
  .stat-card.total {
    background: var(--ink-primary);
    border-color: var(--ink-primary);
    grid-column: span 2;
  }
  .stat-card.total .stat-label { color: #cbd5e1; }
  .stat-card.total .stat-value { color: #ffffff; font-size: 18px; }

  .stat-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--ink-muted);
    margin-bottom: 4px;
    display: block;
  }
  .stat-value {
    font-size: 15px;
    font-weight: 700;
    color: var(--ink-primary);
    font-variant-numeric: tabular-nums;
  }

  /* Horizontal Bar Chart */
  .chart-card {
    min-width: 0;
    background: var(--bg-card);
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-lg);
    padding: 20px 24px;
    margin-bottom: 18px;
    box-shadow: var(--shadow-card);
    text-align: left;
  }
  .chart-title {
    font-size: 15px;
    font-weight: 700;
    color: var(--ink-primary);
    margin-bottom: 16px;
  }
  .bar-row {
    display: grid;
    grid-template-columns: 92px 1fr 124px;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }
  .bar-row:last-child { margin-bottom: 0; }
  .bar-name {
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-primary);
  }
  .bar-track {
    height: 10px;
    background: var(--sapphire-100);
    border-radius: 999px;
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    background: var(--sapphire-500);
    border-radius: 999px;
    transition: width 0.3s ease;
  }
  .bar-amount {
    font-size: 13px;
    font-weight: 700;
    color: var(--ink-primary);
    text-align: right;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  /* Table */
  .rekap-card {
    min-width: 0;
    background: var(--bg-card);
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-lg);
    overflow: hidden;
    box-shadow: var(--shadow-card);
    text-align: left;
  }
  .table-scroll {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .rekap-table {
    width: 100%;
    min-width: 600px;
    border-collapse: collapse;
  }
  .rekap-table th {
    background: var(--bg-subtle);
    padding: 13px 20px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: var(--ink-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid var(--border-hairline);
  }
  .rekap-table td {
    padding: 15px 20px;
    border-bottom: 1px solid var(--border-hairline);
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .rekap-table .total-row td {
    background: var(--bg-subtle);
    font-weight: 800;
    color: var(--ink-primary);
    border-bottom: none;
  }

  /* Alert Banner */
  .alert-banner {
    background: #fffbeb;
    border: 1px solid #fcd34d;
    color: #92400e;
    padding: 14px 18px;
    border-radius: var(--radius-md);
    margin-bottom: 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    font-size: 13px;
    font-weight: 600;
    text-align: left;
  }

  /* Buttons */
  .btn {
    min-height: 44px;
    padding: 10px 18px;
    font-size: 13px;
    font-weight: 700;
    border-radius: var(--radius-sm);
    cursor: pointer;
    border: 1px solid transparent;
    transition: background-color 0.15s, border-color 0.15s, color 0.15s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .btn-primary {
    background: var(--accent);
    color: #ffffff;
  }
  .btn-primary:hover:not(:disabled) {
    background: var(--accent-hover);
  }
  .btn-secondary {
    background: #ffffff;
    border-color: var(--border-color);
    color: var(--ink-primary);
  }
  .btn-secondary:hover:not(:disabled) {
    background: var(--bg-subtle);
    border-color: var(--ink-muted);
  }
  .btn-danger {
    background: #ffffff;
    color: var(--accent-rose);
    border-color: #fecdd3;
  }
  .btn-danger:hover {
    background: #fff1f2;
    border-color: #fda4af;
  }

  /* Modal (Print-ready Slip Receipt) */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.52);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }
  .modal-content {
    background: #ffffff;
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-xl);
    max-width: 500px;
    width: 100%;
    max-height: 92vh;
    overflow-y: auto;
    box-shadow: var(--shadow-modal);
    text-align: left;
  }
  .modal-header {
    padding: 22px 24px;
    border-bottom: 1px solid var(--border-hairline);
    background: var(--bg-subtle);
    color: var(--ink-primary);
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .modal-body {
    padding: 22px 24px;
  }
  .slip-row {
    display: flex;
    justify-content: space-between;
    padding: 9px 0;
    border-bottom: 1px solid #f1f5f9;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .slip-cal-section {
    margin-top: 16px;
    padding: 14px;
    background: var(--bg-subtle);
    border: 1px solid var(--border-hairline);
    border-radius: var(--radius-md);
  }
  .slip-cal-title {
    font-size: 11px;
    font-weight: 700;
    color: var(--ink-secondary);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 10px;
  }
  .slip-cal-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
  }
  .slip-cal-weekday {
    text-align: center;
    font-size: 9px;
    font-weight: 700;
    color: var(--ink-muted);
    padding-bottom: 2px;
  }
  .slip-cal-cell {
    min-height: 32px;
    border-radius: 6px;
    border: 1px solid var(--border-color);
    background: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: var(--font-mono);
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .slip-cal-cell.present {
    background: #059669;
    border-color: #047857;
    color: #ffffff;
  }
  .slip-cal-cell.half {
    background: #0284c7;
    border-color: #0369a1;
    color: #ffffff;
  }
  .slip-cal-cell.izin {
    background: #eab308;
    border-color: #ca8a04;
    color: var(--sapphire-950);
  }
  .slip-cal-cell.alpha {
    background: #dc2626;
    border-color: #b91c1c;
    color: #ffffff;
  }
  .slip-cal-cell.holiday {
    background: #e2e8f0;
    border: 1px dashed #64748b;
    color: #334155;
  }
  .slip-cal-cell.holiday.present,
  .slip-cal-cell.holiday.half {
    background: var(--sapphire-800);
    border: 1px solid var(--sapphire-900);
    color: #ffffff;
  }
  .slip-cal-day { font-size: 11px; font-weight: 700; line-height: 1.1; }
  .slip-cal-code { font-size: 8px; font-weight: 700; line-height: 1; margin-top: 1px; }
  .slip-cal-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid var(--border-hairline);
    font-size: 10px;
    font-weight: 600;
    color: var(--ink-muted);
  }
  .slip-total {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 2px solid var(--ink-primary);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-variant-numeric: tabular-nums;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade { animation: fadeIn 0.2s ease-out both; }

  @media (prefers-reduced-motion: reduce) {
    .animate-fade { animation: none; }
    .day-btn, .cal-day-btn, .btn, .tab-btn, .progress-fill, .bar-fill { transition: none; }
  }

  @media (max-width: 900px) {
    .summary-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .summary-card { border-bottom: 1px solid var(--border-hairline); }
    .summary-card:nth-child(2n) { border-right: none; }
    .summary-card:nth-last-child(-n+2) { border-bottom: none; }
    .controls-bar { align-items: stretch; }
  }
  @media (max-width: 640px) {
    .app-container { padding: 18px 14px 44px; }
    .header { padding-bottom: 16px; }
    .tabs-wrapper { width: 100%; }
    .tab-btn { flex: 1 1 auto; padding: 9px 10px; font-size: 13px; }
    .period-selector { width: 100%; }
    .select-box { flex: 1; }
    .days-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
    .bar-row { grid-template-columns: 74px 1fr 98px; gap: 8px; }
    .stat-card.total { grid-column: 1 / -1; }
  }
  @media (max-width: 480px) {
    .summary-strip { grid-template-columns: 1fr; }
    .summary-card { border-right: none; border-bottom: 1px solid var(--border-hairline); }
    .summary-card:last-child { border-bottom: none; }
    .days-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .bar-row { grid-template-columns: 1fr auto; gap: 6px 10px; }
    .bar-track { grid-column: 1 / -1; order: 3; }
    .bar-amount { order: 2; }
  }

  @media print {
    body { background: #ffffff; }
    .modal-overlay { position: static; background: none; padding: 0; }
    .modal-content { border: 1px solid #000; box-shadow: none; max-height: none; overflow: visible; }
    .header, .summary-strip, .controls-bar, .emp-card, .rekap-card, .chart-card, .legend-box, .modal-actions { display: none !important; }
  }
`;

function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch { return initialValue; }
  });
  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch { /* ignore */ }
  };
  return [storedValue, setValue];
}

export default function App() {
  const now = new Date();
  const [tab, setTab] = useState("libur");
  const [month, setMonth] = useLocalStorage("payroll_month", now.getMonth());
  const [year, setYear] = useLocalStorage("payroll_year", now.getFullYear());
  const [slipTarget, setSlipTarget] = useState(null);

  const [attendance, setAttendance] = useLocalStorage("payroll_attendance", {});
  const [izinOrder, setIzinOrder] = useLocalStorage("payroll_izin_order", {});
  const [holidays, setHolidays] = useLocalStorage("payroll_holidays", {});
  const [, setHolidayInput] = useLocalStorage("payroll_holidayinput", {});
  const [kasbon, setKasbon] = useLocalStorage("payroll_kasbon", {});

  const daysInMonth = getDaysInMonth(year, month);
  const allDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const firstDayOffset = new Date(year, month, 1).getDay();

  const missingHolidayEmps = EMPLOYEES.filter(emp => (holidays[emp.id] || []).length === 0);
  const allHolidaysConfigured = missingHolidayEmps.length === 0;
  const configuredHolidayCount = EMPLOYEES.length - missingHolidayEmps.length;

  function getHolidaysForEmp(empId) {
    return (holidays[empId] || []);
  }

  function getAttendance(empId, day) {
    const val = attendance[empId]?.[day] || null;
    return val === "absent" ? "alpha" : val;
  }

  function toggleDay(empId, day) {
    const hols = getHolidaysForEmp(empId);
    if (hols.length === 0) {
      alert("Wajib atur hari libur terlebih dahulu untuk karyawan ini di tab 'Atur Libur'!");
      setTab("libur");
      return;
    }

    const isHol = hols.includes(day);
    const cur = getAttendance(empId, day);

    let next;
    if (isHol) {
      if (!cur) next = "present";
      else if (cur === "present") next = "half";
      else next = null;
    } else {
      if (!cur) next = "present";
      else if (cur === "present") next = "half";
      else if (cur === "half") next = "izin";
      else if (cur === "izin") next = "alpha";
      else next = null;
    }

    setAttendance(prev => ({
      ...prev,
      [empId]: { ...(prev[empId] || {}), [day]: next }
    }));

    if (next === "izin") {
      setIzinOrder(prev => {
        const list = prev[day] || [];
        if (list.includes(empId)) return prev;
        return { ...prev, [day]: [...list, empId] };
      });
    } else if (cur === "izin") {
      setIzinOrder(prev => {
        const list = (prev[day] || []).filter(id => id !== empId);
        return { ...prev, [day]: list };
      });
    }
  }

  function toggleHoliday(empId, day) {
    const current = holidays[empId] || [];
    const next = current.includes(day)
      ? current.filter(d => d !== day)
      : [...current, day].sort((a, b) => a - b);
    setHolidays(prev => ({ ...prev, [empId]: next }));
    setHolidayInput(prev => ({ ...prev, [empId]: next.join(", ") }));
  }

  // Mengembalikan Map<day, Set<empId>> berisi karyawan yang bonusnya hangus pada hari tersebut
  function getBonusHangusByDay() {
    const hangusMap = {};
    for (const day of allDays) {
      const alphaEmps = [];
      const izinEmps = [];

      for (const emp of EMPLOYEES) {
        if (emp.id === "bili") continue;
        const hols = getHolidaysForEmp(emp.id);
        if (hols.includes(day)) continue;

        const att = getAttendance(emp.id, day);
        if (att === "alpha") alphaEmps.push(emp.id);
        else if (att === "izin") izinEmps.push(emp.id);
      }

      const totalAbsent = alphaEmps.length + izinEmps.length;
      if (totalAbsent >= 2) {
        const hangusSet = new Set();
        // Jika 2 orang atau lebih tidak masuk tanpa izin, semua yang tidak masuk hangus bonusnya
        if (alphaEmps.length >= 2) {
          alphaEmps.forEach(id => hangusSet.add(id));
          izinEmps.forEach(id => hangusSet.add(id));
        } else {
          // Yang tanpa izin di hari ramai tetap hangus
          alphaEmps.forEach(id => hangusSet.add(id));
          // Untuk yang izin: hanya orang pertama yang izin tetap dapat bonus, selanjutnya hangus
          const ordered = (izinOrder[day] || []).filter(id => izinEmps.includes(id));
          for (const id of izinEmps) {
            if (!ordered.includes(id)) ordered.push(id);
          }
          ordered.slice(1).forEach(id => hangusSet.add(id));
        }
        hangusMap[day] = hangusSet;
      }
    }
    return hangusMap;
  }

  function calcSummary(emp, bonusHangusByDay) {
    const hols = getHolidaysForEmp(emp.id);
    let absentDays = 0;
    let bonusHangus = false;
    let presentDays = 0;
    let workedHolidayDays = 0;
    let potonganHari = 0;
    let biliExtraAbsent = 0;

    for (const day of allDays) {
      const isHol = hols.includes(day);
      const att = getAttendance(emp.id, day);

      if (isHol) {
        if (att === "present") {
          presentDays += 1;
          workedHolidayDays += 1;
        } else if (att === "half") {
          presentDays += 0.5;
          workedHolidayDays += 0.5;
        }
        continue;
      }

      if (att === "present") {
        presentDays += 1;
      } else if (att === "half") {
        presentDays += 0.5;
      } else if (att === "alpha" || att === "izin") {
        if (emp.id === "bili") {
          biliExtraAbsent++;
          if (biliExtraAbsent > 2) potonganHari++;
        } else {
          if (bonusHangusByDay[day]?.has(emp.id)) {
            bonusHangus = true;
          }
          absentDays++;
        }
      }
    }

    let paidDays = presentDays;
    if (emp.id === "bili") {
      paidDays = presentDays + Math.min(biliExtraAbsent, 2);
    } else {
      // Potongan gaji akhir bulan: selisih hari tidak masuk di luar kompensasi masuk di hari libur
      potonganHari = Math.max(0, absentDays - workedHolidayDays);
    }
    const baseGaji = Math.round(paidDays * emp.rate);

    let bonusPct;
    if (emp.id === "bili") {
      bonusPct = 100;
    } else if (bonusHangus) {
      bonusPct = 0;
    } else {
      bonusPct = getBonusPct(absentDays);
    }

    const bonusValue = Math.round(emp.bonus * bonusPct / 100);
    const rawKasbon = Math.max(0, Number(kasbon[emp.id]) || 0);
    const effectiveKasbon = Math.min(rawKasbon, baseGaji);
    const total = baseGaji + bonusValue - effectiveKasbon;

    return {
      workDays: daysInMonth - hols.length,
      presentDays,
      workedHolidayDays,
      absentDays: emp.id === "bili" ? biliExtraAbsent : absentDays,
      potonganHari,
      baseGaji,
      bonusPct,
      bonusHangus,
      bonus: bonusValue,
      kasbon: effectiveKasbon,
      rawKasbon,
      total
    };
  }

  const summaries = useMemo(() => {
    const bonusHangusByDay = getBonusHangusByDay();
    const out = {};
    for (const emp of EMPLOYEES) out[emp.id] = calcSummary(emp, bonusHangusByDay);
    return out;
  // eslint-disable-next-line
  }, [attendance, izinOrder, holidays, kasbon, month, year]);

  const [syncStatus, setSyncStatus] = useState(null);
  const [syncError, setSyncError] = useState(null);

  const API_URL = "http://localhost:3001/api/slip";

  async function syncToExcel() {
    setSyncStatus("loading");
    setSyncError(null);
    try {
      const now = new Date();
      const saveTimestamp = now.toLocaleString("id-ID");
      const uniqueSaveId = Date.now();

      const slips = EMPLOYEES.map((emp, index) => {
        const s = summaries[emp.id];
        return {
          id: `SLIP-${uniqueSaveId}-${index + 1}-${emp.id}`,
          periode_bulan: MONTHS[month],
          periode_tahun: year,
          karyawan_id: emp.id,
          nama_karyawan: emp.name,
          jabatan: emp.role,
          tarif_harian: emp.rate,
          hari_hadir: s.presentDays,
          hari_absen: s.absentDays,
          gaji_dasar: s.baseGaji,
          bonus_persen: `${s.bonusPct}%`,
          bonus_nominal: s.bonus,
          total_gaji: s.total,
          created_at: saveTimestamp
        };
      });

      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slips })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Gagal menyimpan ke database Excel.");
      }

      setSyncStatus("ok");
      setTimeout(() => setSyncStatus(null), 3000);
    } catch (err) {
      setSyncStatus("error");
      setSyncError(err.message);
    }
  }

  async function syncSlipToExcel(emp) {
    const s = summaries[emp.id];
    const now = new Date();
    const slip = {
      id: `SLIP-${now.getTime()}-${emp.id}`,
      periode_bulan: MONTHS[month],
      periode_tahun: year,
      karyawan_id: emp.id,
      nama_karyawan: emp.name,
      jabatan: emp.role,
      tarif_harian: emp.rate,
      hari_hadir: s.presentDays,
      hari_absen: s.absentDays,
      gaji_dasar: s.baseGaji,
      bonus_persen: `${s.bonusPct}%`,
      bonus_nominal: s.bonus,
      total_gaji: s.total,
      created_at: now.toLocaleString("id-ID")
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slips: [slip] })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert("⚠️ Perhatian: " + (data.message || "Gagal menyimpan slip ke database Excel."));
      }
    } catch (err) {
      console.error("Gagal terhubung ke backend database:", err);
    }
  }

  const totalPayroll = EMPLOYEES.reduce((sum, emp) => sum + summaries[emp.id].total, 0);
  const totalPresent = EMPLOYEES.reduce((sum, emp) => sum + summaries[emp.id].presentDays, 0);
  const maxTotalSalary = Math.max(1, ...EMPLOYEES.map(emp => summaries[emp.id].total));

  useEffect(() => {
    if (!slipTarget) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setSlipTarget(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slipTarget]);

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        {/* Header */}
        <header className="header animate-fade">
          <div>
            <h1 className="brand-title">Novi Jaya Telur</h1>
            <p className="brand-sub">Penggajian & Absensi Bulanan</p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (window.confirm("Hapus semua data bulan ini?")) {
                  setAttendance({});
                  setIzinOrder({});
                  setHolidays({});
                  setHolidayInput({});
                  setKasbon({});
                }
              }}
            >
              Hapus Semua Data
            </button>
          </div>
        </header>

        <main>
        {/* 4 Summary Cards */}
        <div className="summary-strip animate-fade">
          <div className="summary-card highlight">
            <div className="summary-top">Total Gaji {MONTHS[month]}</div>
            <div className="summary-val">{fmt(totalPayroll)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-top">Jumlah Karyawan</div>
            <div className="summary-val">{EMPLOYEES.length} Orang</div>
          </div>
          <div className="summary-card">
            <div className="summary-top">Total Kehadiran</div>
            <div className="summary-val">{totalPresent} Hari</div>
          </div>
          <div className="summary-card">
            <div className="summary-top">Libur Sudah Diatur</div>
            <div className="summary-val">{configuredHolidayCount} / {EMPLOYEES.length}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="controls-bar animate-fade">
          <div className="tabs-wrapper" role="tablist" aria-label="Tahapan penggajian">
            <button type="button" role="tab" aria-selected={tab === 'libur'} className={`tab-btn ${tab === 'libur' ? 'active' : ''}`} onClick={() => setTab('libur')}>
              1. Atur Libur
            </button>
            <button type="button" role="tab" aria-selected={tab === 'absensi'} className={`tab-btn ${tab === 'absensi' ? 'active' : ''}`} onClick={() => setTab('absensi')}>
              2. Isi Absensi
            </button>
            <button type="button" role="tab" aria-selected={tab === 'rekap'} className={`tab-btn ${tab === 'rekap' ? 'active' : ''}`} onClick={() => setTab('rekap')}>
              3. Gaji & Slip
            </button>
          </div>

          <div className="period-selector">
            <select className="select-box" aria-label="Pilih bulan" value={month} onChange={e => setMonth(+e.target.value)}>
              {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
            <select className="select-box" aria-label="Pilih tahun" value={year} onChange={e => setYear(+e.target.value)}>
              {[2026, 2027, 2028, 2029, 2030].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {!allHolidaysConfigured && tab !== "libur" && (
          <div className="alert-banner animate-fade" role="status">
            <span>
              <strong>Wajib Atur Libur:</strong> Harap isi tanggal libur untuk semua karyawan ({missingHolidayEmps.map(e => e.name).join(", ")}) terlebih dahulu.
            </span>
            <button type="button" className="btn btn-primary" onClick={() => setTab("libur")}>
              Isi Hari Libur
            </button>
          </div>
        )}

        {/* Tab: Absensi */}
        {tab === "absensi" && (
          <div className="animate-fade">
            <div className="legend-box">
              <div className="legend-title">Panduan Warna & Cara Ketuk Tanggal</div>
              <div className="legend-items">
                <span className="legend-item"><span className="legend-dot present" /> Hadir (Hijau)</span>
                <span className="legend-item"><span className="legend-dot half" /> Setengah Hari (Biru)</span>
                <span className="legend-item"><span className="legend-dot izin" /> Izin (Kuning)</span>
                <span className="legend-item"><span className="legend-dot alpha" /> Alpha / Tanpa Izin (Merah)</span>
                <span className="legend-item"><span className="legend-dot holiday" /> Libur (Abu-abu putus-putus)</span>
              </div>
              <div className="legend-flow">
                Mekanisme pengisian: Ketuk tanggal hari kerja secara berulang untuk mengganti status kehadiran (Belum Diisi, Hadir, Setengah Hari, Izin, Alpha). Pada tanggal libur, ketuk untuk mencatat kehadiran di hari libur (Hadir* atau 1/2*).
              </div>
            </div>

            {EMPLOYEES.map(emp => {
              const hols = getHolidaysForEmp(emp.id);
              const s = summaries[emp.id];
              const filledWorkDays = allDays.filter(d => !hols.includes(d) && getAttendance(emp.id, d) !== null).length;
              const progressPct = s.workDays > 0 ? Math.min(100, Math.round((filledWorkDays / s.workDays) * 100)) : 0;
              return (
                <div className="emp-card" key={emp.id}>
                  <div className="emp-header">
                    <div className="emp-profile">
                      <div className="emp-avatar">{emp.name.charAt(0)}</div>
                      <div>
                        <div className="emp-name">{emp.name}</div>
                        <div className="emp-role">{emp.role}</div>
                      </div>
                    </div>
                    <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                      {emp.specialRule && <span className="emp-tag">Aturan Khusus</span>}
                      <span className="emp-rate">{fmt(emp.rate)} / hari</span>
                    </div>
                  </div>

                  <div className="emp-body">
                    <div className="progress-wrap">
                      <div className="progress-head">
                        <span>Absensi terisi: {filledWorkDays} dari {s.workDays} hari kerja</span>
                        <span>{progressPct}%</span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                      </div>
                    </div>

                    <div className="days-grid">
                      {allDays.map(day => {
                        const isHol = hols.includes(day);
                        const att = getAttendance(emp.id, day);
                        let cls = "day-btn";
                        if (isHol) cls += " holiday";
                        if (att === "present") cls += " present";
                        else if (att === "half") cls += " half";
                        else if (att === "izin") cls += " izin";
                        else if (att === "alpha") cls += " alpha";

                        let label = "-";
                        if (isHol) {
                          if (att === "present") label = "HADIR*";
                          else if (att === "half") label = "1/2*";
                          else label = "LBR";
                        } else if (att === "present") {
                          label = "HADIR";
                        } else if (att === "half") {
                          label = "1/2";
                        } else if (att === "izin") {
                          const idx = (izinOrder[day] || []).indexOf(emp.id);
                          label = idx >= 0 ? `IZIN#${idx + 1}` : "IZIN";
                        } else if (att === "alpha") {
                          label = "ALPHA";
                        }

                        return (
                          <button
                            type="button"
                            key={day}
                            className={cls}
                            onClick={() => toggleDay(emp.id, day)}
                            title={isHol ? "Hari libur (klik jika masuk penuh atau setengah hari)" : "Klik: Hadir -> Setengah Hari -> Izin -> Alpha -> Kosong"}
                          >
                            <span className="day-num">{day}</span>
                            <span className="day-status">{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="kasbon-box">
                      <div className="kasbon-info">
                        <label className="kasbon-label" htmlFor={`kasbon-${emp.id}`}>
                          Kasbon (Maksimal: {fmt(s.baseGaji)})
                        </label>
                        <span className="kasbon-hint">
                          {s.baseGaji === 0
                            ? "Belum bisa kasbon sebelum ada gaji pokok dari hari masuk."
                            : `Batas kasbon sesuai gaji pokok (${s.presentDays} hari masuk).`}
                        </span>
                      </div>
                      <div className="kasbon-controls">
                        <input
                          id={`kasbon-${emp.id}`}
                          type="number"
                          min={0}
                          max={s.baseGaji}
                          step={5000}
                          disabled={s.baseGaji === 0}
                          className="kasbon-input"
                          placeholder="0"
                          value={kasbon[emp.id] ?? ""}
                          onChange={e => {
                            const raw = e.target.value;
                            if (raw === "") {
                              setKasbon(prev => ({ ...prev, [emp.id]: 0 }));
                              return;
                            }
                            const val = Math.max(0, Math.min(s.baseGaji, Number(raw) || 0));
                            setKasbon(prev => ({ ...prev, [emp.id]: val }));
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={s.baseGaji === 0}
                          onClick={() => setKasbon(prev => ({ ...prev, [emp.id]: s.baseGaji }))}
                        >
                          Maksimal
                        </button>
                        {s.kasbon > 0 && (
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => setKasbon(prev => ({ ...prev, [emp.id]: 0 }))}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="stats-grid">
                      <div className="stat-card">
                        <span className="stat-label">Hadir</span>
                        <span className="stat-value" style={{color: 'var(--accent-emerald)'}}>
                          {s.presentDays}
                          {s.workedHolidayDays > 0 && <span style={{fontSize:'11px', color:'var(--sapphire-800)'}}> (+{s.workedHolidayDays} lbr)</span>}
                        </span>
                      </div>
                      <div className="stat-card">
                        <span className="stat-label">Absen</span>
                        <span className="stat-value" style={{color: 'var(--accent-rose)'}}>{s.absentDays}</span>
                      </div>
                      <div className="stat-card">
                        <span className="stat-label">Gaji Pokok</span>
                        <span className="stat-value">{fmt(s.baseGaji)}</span>
                      </div>
                      <div className="stat-card">
                        <span className="stat-label">Bonus</span>
                        <span className="stat-value">
                          {s.bonusHangus ? <span style={{color: "var(--accent-rose)"}}>0%</span> : `${s.bonusPct}%`}
                        </span>
                      </div>
                      <div className="stat-card">
                        <span className="stat-label">Kasbon</span>
                        <span className="stat-value" style={{color: s.kasbon > 0 ? 'var(--accent-rose)' : 'var(--ink-muted)'}}>
                          {s.kasbon > 0 ? `- ${fmt(s.kasbon)}` : fmt(0)}
                        </span>
                      </div>
                      <div className="stat-card total">
                        <span className="stat-label">Total Gaji</span>
                        <span className="stat-value">{fmt(s.total)}</span>
                      </div>
                    </div>

                    <div style={{marginTop: '16px', display: 'flex', justifyContent: 'flex-end'}}>
                      <button type="button" className="btn btn-secondary" onClick={() => setSlipTarget(emp)}>
                        Lihat Slip
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab: Libur */}
        {tab === "libur" && (
          <div className="emp-card animate-fade" style={{padding:'24px'}}>
            <h2 style={{fontSize: '20px', fontWeight: 800, color: 'var(--sapphire-950)', marginBottom: '6px'}}>
              1. Atur Hari Libur Karyawan
            </h2>
            <p style={{fontSize: '13px', color: 'var(--text-muted)', marginBottom: '18px'}}>
              Ketuk tanggal pada kalender untuk menandai hari libur (ketuk lagi untuk membatalkan). Setiap karyawan wajib memiliki minimal 1 hari libur.
            </p>
            <div className="cal-grid-wrap">
              {EMPLOYEES.map(emp => {
                const empHols = holidays[emp.id] || [];
                return (
                  <div key={emp.id} className="cal-emp-box">
                    <div className="cal-emp-head">
                      <div className="emp-profile">
                        <div className="emp-avatar" style={{width:'36px', height:'36px', fontSize:'15px'}}>{emp.name.charAt(0)}</div>
                        <div>
                          <div className="emp-name" style={{fontSize:'15px'}}>{emp.name}</div>
                          <div className="emp-role">{emp.role}</div>
                        </div>
                      </div>
                      <span style={{fontSize:'11px', fontWeight:800, color: empHols.length === 0 ? 'var(--accent-rose)' : 'var(--sapphire-900)'}}>
                        {empHols.length} hari
                      </span>
                    </div>
                    <div className="cal-7">
                      {WEEKDAYS.map(w => (
                        <div key={w} className="cal-weekday">{w}</div>
                      ))}
                      {Array.from({ length: firstDayOffset }, (_, i) => (
                        <div key={`empty-${i}`} />
                      ))}
                      {allDays.map(day => {
                        const selected = empHols.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            className={`cal-day-btn ${selected ? "selected" : ""}`}
                            onClick={() => toggleHoliday(emp.id, day)}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{marginTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px'}}>
              <span style={{fontSize:'13px', fontWeight:600, color: allHolidaysConfigured ? 'var(--accent-emerald)' : 'var(--text-muted)'}}>
                {allHolidaysConfigured
                  ? "✓ Semua karyawan sudah memiliki jadwal libur."
                  : `Belum diatur: ${missingHolidayEmps.map(e => e.name).join(", ")}`}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!allHolidaysConfigured}
                onClick={() => setTab("absensi")}
              >
                Lanjut Isi Absensi
              </button>
            </div>
          </div>
        )}

        {/* Tab: Rekap */}
        {tab === "rekap" && (
          <div className="animate-fade">
            <div className="chart-card">
              <div className="chart-title">Perbandingan Total Gaji ({MONTHS[month]} {year})</div>
              {EMPLOYEES.map(emp => {
                const s = summaries[emp.id];
                const pct = Math.round((s.total / maxTotalSalary) * 100);
                return (
                  <div key={emp.id} className="bar-row">
                    <div className="bar-name">{emp.name}</div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="bar-amount">{fmt(s.total)}</div>
                  </div>
                );
              })}
            </div>

            <div className="rekap-card">
              <div style={{padding:'20px 24px', display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #e2e8f0', flexWrap:'wrap', gap:'12px'}}>
                <div>
                  <h2 style={{fontSize:'18px', fontWeight:800, color:'var(--sapphire-950)'}}>Rekapitulasi Gaji (Excel Database)</h2>
                  {syncStatus === 'ok' && <span style={{fontSize:'12px', color:'var(--accent-emerald)', fontWeight:700}}>✓ Berhasil disimpan ke Excel!</span>}
                  {syncStatus === 'error' && <span style={{fontSize:'12px', color:'var(--accent-rose)', fontWeight:700}}>⚠️ {syncError || "Gagal menyimpan."}</span>}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (!allHolidaysConfigured) {
                      alert("Wajib atur hari libur untuk semua karyawan terlebih dahulu!");
                      setTab("libur");
                      return;
                    }
                    syncToExcel();
                  }}
                  disabled={syncStatus === 'loading'}
                >
                  {syncStatus === 'loading' ? 'Menyinkronkan...' : 'Simpan ke Excel'}
                </button>
              </div>
              <div className="table-scroll">
                <table className="rekap-table">
                  <thead>
                    <tr>
                      <th>Karyawan</th>
                      <th>Absen</th>
                      <th>Gaji Pokok</th>
                      <th>Bonus</th>
                      <th>Kasbon</th>
                      <th>Total</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {EMPLOYEES.map(emp => {
                      const s = summaries[emp.id];
                      return (
                        <tr key={emp.id}>
                          <td><strong>{emp.name}</strong></td>
                          <td>{s.absentDays} hari</td>
                          <td>{fmt(s.baseGaji)}</td>
                          <td>{s.bonusPct}%</td>
                          <td style={{color: s.kasbon > 0 ? 'var(--accent-rose)' : 'var(--ink-muted)'}}>
                            {s.kasbon > 0 ? `- ${fmt(s.kasbon)}` : fmt(0)}
                          </td>
                          <td><strong>{fmt(s.total)}</strong></td>
                          <td style={{textAlign:'right'}}>
                            <button type="button" className="btn btn-secondary" onClick={() => setSlipTarget(emp)}>Slip</button>
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="total-row">
                      <td>TOTAL</td>
                      <td></td>
                      <td colSpan={3}></td>
                      <td>{fmt(totalPayroll)}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        </main>
      </div>

      {/* Slip Modal */}
      {slipTarget && (() => {
        const emp = slipTarget;
        const s = summaries[emp.id];
        const empHols = getHolidaysForEmp(emp.id);
        return (
          <div className="modal-overlay" onClick={() => setSlipTarget(null)}>
            <div
              className="modal-content animate-fade"
              role="dialog"
              aria-modal="true"
              aria-labelledby="slip-modal-title"
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <div style={{fontSize:'10px', fontWeight:800, opacity:0.8}}>SLIP GAJI</div>
                  <div id="slip-modal-title" style={{fontSize:'20px', fontWeight:800}}>{emp.name}</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:'12px'}}>{MONTHS[month]} {year}</div>
                </div>
              </div>
              <div className="modal-body">
                <div className="slip-row"><span>Gaji Per Hari</span><strong>{fmt(emp.rate)}</strong></div>
                <div className="slip-row"><span>Hadir</span><strong>{s.presentDays} Hari</strong></div>
                <div className="slip-row"><span>Absen</span><strong style={{color:'var(--accent-rose)'}}>{s.absentDays} Hari</strong></div>
                <div className="slip-row"><span>Gaji Dasar</span><strong>{fmt(s.baseGaji)}</strong></div>
                <div className="slip-row"><span>Bonus ({s.bonusPct}%)</span><strong style={{color:'var(--accent-emerald)'}}>{fmt(s.bonus)}</strong></div>
                <div className="slip-row">
                  <span>Kasbon</span>
                  <strong style={{color: s.kasbon > 0 ? 'var(--accent-rose)' : 'var(--ink-muted)'}}>
                    {s.kasbon > 0 ? `- ${fmt(s.kasbon)}` : fmt(0)}
                  </strong>
                </div>

                <div className="slip-cal-section">
                  <div className="slip-cal-title">Kalender Kehadiran ({MONTHS[month]} {year})</div>
                  <div className="slip-cal-grid">
                    {WEEKDAYS.map(w => (
                      <div key={w} className="slip-cal-weekday">{w}</div>
                    ))}
                    {Array.from({ length: firstDayOffset }, (_, i) => (
                      <div key={`slip-empty-${i}`} />
                    ))}
                    {allDays.map(day => {
                      const isHol = empHols.includes(day);
                      const att = getAttendance(emp.id, day);
                      let cls = "slip-cal-cell";
                      if (isHol) cls += " holiday";
                      if (att === "present") cls += " present";
                      else if (att === "half") cls += " half";
                      else if (att === "izin") cls += " izin";
                      else if (att === "alpha") cls += " alpha";

                      let code = "-";
                      if (isHol) {
                        if (att === "present") code = "H*";
                        else if (att === "half") code = "½*";
                        else code = "L";
                      } else if (att === "present") code = "H";
                      else if (att === "half") code = "½";
                      else if (att === "izin") code = "I";
                      else if (att === "alpha") code = "A";

                      return (
                        <div key={day} className={cls}>
                          <span className="slip-cal-day">{day}</span>
                          <span className="slip-cal-code">{code}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="slip-cal-legend">
                    <span>H: Hadir</span>
                    <span>½: Setengah Hari</span>
                    <span>I: Izin</span>
                    <span>A: Alpha</span>
                    <span>L: Libur</span>
                    <span>H*/½*: Masuk Libur</span>
                  </div>
                </div>

                <div className="slip-total">
                  <span style={{fontWeight:700}}>TOTAL DITERIMA</span>
                  <span style={{fontSize:'20px', fontWeight:800, color:'var(--primary)'}}>{fmt(s.total)}</span>
                </div>
              </div>
              <div className="modal-actions" style={{padding:'0 24px 24px', display:'flex', gap:'8px'}}>
                <button type="button" className="btn btn-primary" style={{flex:1}} onClick={() => { syncSlipToExcel(emp); window.print(); }}>Cetak PDF</button>
                <button type="button" className="btn btn-secondary" onClick={() => setSlipTarget(null)}>Tutup</button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
