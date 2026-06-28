import { useState, useRef, useEffect, useCallback } from "react";

const PAPER_SIZES = {
  A4: { w: 210, h: 297, label: "A4 (210×297mm)" },
  A3: { w: 297, h: 420, label: "A3 (297×420mm)" },
  A5: { w: 148, h: 210, label: "A5 (148×210mm)" },
  Letter: { w: 215.9, h: 279.4, label: "Letter (8.5×11in)" },
  Legal: { w: 215.9, h: 355.6, label: "Legal (8.5×14in)" },
  Custom: { w: 210, h: 297, label: "Custom" },
};

const TEMPLATES = [
  { id: "lined", label: "Lined Paper", icon: "≡", desc: "Classic ruled lines for writing" },
  { id: "graph", label: "Graph Paper", icon: "⊞", desc: "Square grid for math & engineering" },
  { id: "dot", label: "Dot Grid", icon: "⁚", desc: "Subtle dots for bullet journaling" },
  { id: "isometric", label: "Isometric", icon: "◇", desc: "3D triangle grid for design" },
  { id: "hexagonal", label: "Hexagonal", icon: "⬡", desc: "Hex grid for gaming & chemistry" },
  { id: "cornell", label: "Cornell Notes", icon: "▤", desc: "Study method with cue & summary" },
  { id: "music", label: "Music Staff", icon: "♩", desc: "5-line staves for composers" },
  { id: "calligraphy", label: "Calligraphy", icon: "✒", desc: "Slant & guide lines for lettering" },
  { id: "storyboard", label: "Storyboard", icon: "🎬", desc: "Frames for animation planning" },
  { id: "sketch", label: "Sketch Paper", icon: "✏", desc: "Light grid for artists" },
  { id: "seyes", label: "Séyes Ruled", icon: "⊟", desc: "French grands carreaux ruling" },
  { id: "project", label: "Project Planner", icon: "📋", desc: "Gantt-style planning layout" },
  { id: "chinese", label: "Chinese Grid", icon: "田", desc: "Tian Zi Ge for character practice" },
  { id: "blank", label: "Blank", icon: "□", desc: "Clean empty page" },
];

const COLORS = {
  blue: "#4a90d9",
  black: "#222222",
  gray: "#999999",
  lightgray: "#cccccc",
  red: "#e05050",
  green: "#4caf50",
  purple: "#8e44ad",
  orange: "#e67e22",
};

function mmToPx(mm, dpi = 96) {
  return (mm / 25.4) * dpi;
}

function generateSVG(template, opts) {
  const { size, margin, spacing, color, lineWidth, orientation } = opts;
  let pw = size.w, ph = size.h;
  if (orientation === "landscape") { pw = size.h; ph = size.w; }

  const scale = 3.7795; // px per mm at 96dpi (≈ 96/25.4)
  const W = pw * scale;
  const H = ph * scale;
  const mx = margin * scale;
  const my = margin * scale;
  const sp = spacing * scale;
  const lw = lineWidth;
  const c = color;

  let inner = "";

  if (template === "blank") {
    // nothing
  } else if (template === "lined") {
    for (let y = my + sp; y < H - my; y += sp) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
    }
    // left margin line
    inner += `<line x1="${mx + sp * 2}" y1="${my}" x2="${mx + sp * 2}" y2="${H - my}" stroke="#e05050" stroke-width="0.8" opacity="0.5"/>`;
  } else if (template === "graph") {
    for (let x = mx; x <= W - mx; x += sp) {
      inner += `<line x1="${x.toFixed(1)}" y1="${my}" x2="${x.toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw}"/>`;
    }
    for (let y = my; y <= H - my; y += sp) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
    }
  } else if (template === "dot") {
    for (let x = mx; x <= W - mx; x += sp) {
      for (let y = my; y <= H - my; y += sp) {
        inner += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${lw * 1.2}" fill="${c}"/>`;
      }
    }
  } else if (template === "isometric") {
    const h = sp * Math.sqrt(3) / 2;
    for (let y = my; y <= H - my + h; y += h) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
    }
    for (let x = mx - H; x <= W - mx + H; x += sp) {
      inner += `<line x1="${(x + my / Math.tan(Math.PI / 3)).toFixed(1)}" y1="${my}" x2="${(x + (H - my) / Math.tan(Math.PI / 3)).toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw}"/>`;
      inner += `<line x1="${(x - my / Math.tan(Math.PI / 3)).toFixed(1)}" y1="${my}" x2="${(x - (H - my) / Math.tan(Math.PI / 3)).toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw}"/>`;
    }
  } else if (template === "hexagonal") {
    const r = sp;
    const hexH = Math.sqrt(3) * r;
    const hexW = 2 * r;
    const colW = hexW * 0.75;
    const hexPath = (cx, cy) => {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      });
      return `<polygon points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="${lw}"/>`;
    };
    for (let col = 0; col * colW < W - mx + hexW; col++) {
      const cx = mx + col * colW;
      const offset = col % 2 === 0 ? 0 : hexH / 2;
      for (let row = 0; row * hexH < H - my + hexH; row++) {
        const cy = my + row * hexH + offset;
        inner += hexPath(cx, cy);
      }
    }
  } else if (template === "cornell") {
    const cueX = mx + sp * 5;
    const sumY = H - my - sp * 5;
    for (let y = my + sp; y < H - my; y += sp) {
      if (Math.abs(y - sumY) > 1) {
        inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
      }
    }
    inner += `<line x1="${cueX}" y1="${my}" x2="${cueX}" y2="${sumY}" stroke="#e05050" stroke-width="1"/>`;
    inner += `<line x1="${mx}" y1="${sumY}" x2="${W - mx}" y2="${sumY}" stroke="#e05050" stroke-width="1"/>`;
    inner += `<text x="${(mx + cueX) / 2}" y="${my + 14}" text-anchor="middle" font-size="9" fill="#999" font-family="sans-serif">Cue</text>`;
    inner += `<text x="${(cueX + W - mx) / 2}" y="${my + 14}" text-anchor="middle" font-size="9" fill="#999" font-family="sans-serif">Notes</text>`;
    inner += `<text x="${(mx + W - mx) / 2}" y="${sumY + 14}" text-anchor="middle" font-size="9" fill="#999" font-family="sans-serif">Summary</text>`;
  } else if (template === "music") {
    const staffH = sp * 4;
    const staffGap = staffH + sp * 3;
    let y = my + sp * 2;
    while (y + staffH < H - my) {
      for (let i = 0; i < 5; i++) {
        const ly = y + i * sp;
        inner += `<line x1="${mx}" y1="${ly.toFixed(1)}" x2="${W - mx}" y2="${ly.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
      }
      y += staffGap;
    }
  } else if (template === "calligraphy") {
    const slant = 55;
    for (let y = my; y <= H - my; y += sp) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
    }
    for (let y = my; y <= H - my; y += sp * 3) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw * 2}"/>`;
    }
    const tanSlant = Math.tan((slant * Math.PI) / 180);
    for (let x = mx - H * tanSlant; x <= W - mx + H * tanSlant; x += sp * 2) {
      const x1 = x + my * tanSlant;
      const x2 = x + (H - my) * tanSlant;
      inner += `<line x1="${x1.toFixed(1)}" y1="${my}" x2="${x2.toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw * 0.5}" opacity="0.4"/>`;
    }
  } else if (template === "storyboard") {
    const cols = 2, rows = 3;
    const fw = (W - mx * 2 - sp * (cols + 1)) / cols;
    const fh = fw * 0.5625 + sp * 2;
    const totalH = fh * rows + sp * (rows + 1);
    const startY = my + (H - my * 2 - totalH) / 2;
    for (let r = 0; r < rows; r++) {
      for (let cc = 0; cc < cols; cc++) {
        const x = mx + sp + cc * (fw + sp);
        const y = startY + sp + r * (fh + sp);
        const frameH = fw * 0.5625;
        inner += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${fw.toFixed(1)}" height="${frameH.toFixed(1)}" fill="none" stroke="${c}" stroke-width="${lw * 1.5}" rx="2"/>`;
        inner += `<line x1="${x}" y1="${(y + frameH + 4).toFixed(1)}" x2="${(x + fw).toFixed(1)}" y2="${(y + frameH + 4).toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
        inner += `<line x1="${x}" y1="${(y + frameH + 10).toFixed(1)}" x2="${(x + fw).toFixed(1)}" y2="${(y + frameH + 10).toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
        inner += `<text x="${(x + fw / 2).toFixed(1)}" y="${(y + frameH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="10" fill="#ccc" font-family="sans-serif">${r * cols + cc + 1}</text>`;
      }
    }
  } else if (template === "sketch") {
    for (let x = mx; x <= W - mx; x += sp) {
      inner += `<line x1="${x.toFixed(1)}" y1="${my}" x2="${x.toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw}" opacity="0.35"/>`;
    }
    for (let y = my; y <= H - my; y += sp) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}" opacity="0.35"/>`;
    }
  } else if (template === "seyes") {
    let y = my;
    while (y <= H - my) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw * 1.5}"/>`;
      for (let i = 1; i < 4; i++) {
        const sy = y + i * (sp / 4);
        if (sy < H - my) {
          inner += `<line x1="${mx + sp * 2}" y1="${sy.toFixed(1)}" x2="${W - mx}" y2="${sy.toFixed(1)}" stroke="${c}" stroke-width="${lw * 0.6}" opacity="0.5"/>`;
        }
      }
      for (let vx = mx; vx <= W - mx; vx += sp) {
        inner += `<line x1="${vx.toFixed(1)}" y1="${my}" x2="${vx.toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw * 0.6}" opacity="0.3"/>`;
      }
      y += sp;
    }
  } else if (template === "chinese") {
    const cellSize = sp * 2;
    for (let x = mx; x <= W - mx; x += cellSize) {
      inner += `<line x1="${x.toFixed(1)}" y1="${my}" x2="${x.toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw}"/>`;
    }
    for (let y = my; y <= H - my; y += cellSize) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
    }
    for (let x = mx; x < W - mx; x += cellSize) {
      for (let y = my; y < H - my; y += cellSize) {
        inner += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + cellSize).toFixed(1)}" y2="${(y + cellSize).toFixed(1)}" stroke="${c}" stroke-width="${lw * 0.5}" opacity="0.4"/>`;
        inner += `<line x1="${(x + cellSize).toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + cellSize).toFixed(1)}" stroke="${c}" stroke-width="${lw * 0.5}" opacity="0.4"/>`;
        inner += `<line x1="${x.toFixed(1)}" y1="${(y + cellSize / 2).toFixed(1)}" x2="${(x + cellSize).toFixed(1)}" y2="${(y + cellSize / 2).toFixed(1)}" stroke="${c}" stroke-width="${lw * 0.5}" opacity="0.4"/>`;
        inner += `<line x1="${(x + cellSize / 2).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + cellSize / 2).toFixed(1)}" y2="${(y + cellSize).toFixed(1)}" stroke="${c}" stroke-width="${lw * 0.5}" opacity="0.4"/>`;
      }
    }
  } else if (template === "project") {
    const headerH = sp * 2;
    const rowH = sp * 1.5;
    const colW = (W - mx * 2) / 8;
    inner += `<rect x="${mx}" y="${my}" width="${W - mx * 2}" height="${headerH}" fill="${c}" opacity="0.08"/>`;
    const headers = ["Task", "Owner", "M1", "M2", "M3", "M4", "M5", "Status"];
    headers.forEach((h, i) => {
      inner += `<text x="${(mx + i * colW + colW / 2).toFixed(1)}" y="${(my + headerH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="8" fill="${c}" font-family="sans-serif" font-weight="bold">${h}</text>`;
    });
    let y = my + headerH;
    while (y < H - my) {
      inner += `<line x1="${mx}" y1="${y.toFixed(1)}" x2="${W - mx}" y2="${y.toFixed(1)}" stroke="${c}" stroke-width="${lw}"/>`;
      y += rowH;
    }
    for (let i = 0; i <= 8; i++) {
      const x = mx + i * colW;
      inner += `<line x1="${x.toFixed(1)}" y1="${my}" x2="${x.toFixed(1)}" y2="${H - my}" stroke="${c}" stroke-width="${lw}"/>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(1)}" height="${H.toFixed(1)}" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}">
  <rect width="${W}" height="${H}" fill="white"/>
  ${inner}
</svg>`;
}

export default function PaperMeApp() {
  const [template, setTemplate] = useState("lined");
  const [sizeKey, setSizeKey] = useState("A4");
  const [customSize, setCustomSize] = useState({ w: 210, h: 297 });
  const [orientation, setOrientation] = useState("portrait");
  const [margin, setMargin] = useState(15);
  const [spacing, setSpacing] = useState(7);
  const [colorKey, setColorKey] = useState("lightgray");
  const [lineWidth, setLineWidth] = useState(0.6);
  const [tab, setTab] = useState("templates");
  const [pages, setPages] = useState(1);
  const [showExport, setShowExport] = useState(false);
  const svgRef = useRef(null);

  const size = sizeKey === "Custom" ? customSize : PAPER_SIZES[sizeKey];
  const color = COLORS[colorKey];

  const opts = { size, margin, spacing, color, lineWidth, orientation };
  const svgContent = generateSVG(template, opts);

  const downloadSVG = () => {
    const allSVGs = Array.from({ length: pages }, () => svgContent);
    // For multi-page, wrap in a simple container
    const blob = new Blob([svgContent], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `paperme-${template}.svg`;
    a.click();
  };

  const downloadPDF = () => {
    // Use browser print for PDF export
    const pw = orientation === "landscape" ? size.h : size.w;
    const ph = orientation === "landscape" ? size.w : size.h;
    const allPages = Array.from({ length: pages }, (_, i) =>
      `<div class="page" style="width:${pw}mm;height:${ph}mm;page-break-after:${i < pages - 1 ? "always" : "avoid"}">${svgContent}</div>`
    ).join("");
    const win = window.open("", "_blank");
    win.document.write(`<!DOCTYPE html><html><head><style>
      @page{size:${pw}mm ${ph}mm;margin:0}
      body{margin:0;padding:0}
      .page{display:flex;align-items:center;justify-content:center;overflow:hidden}
      svg{width:100%;height:100%}
    </style></head><body>${allPages}<script>window.onload=()=>{window.print();window.close()}<\/script></body></html>`);
    win.document.close();
  };

  const templateInfo = TEMPLATES.find(t => t.id === template);

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", minHeight: "100vh", background: "#f7f8fa", color: "#1a1a2e" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid #e8eaf0", padding: "0 24px", display: "flex", alignItems: "center", gap: 16, height: 56 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: "#2d6cdf", letterSpacing: -1 }}>Paper</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e", letterSpacing: -1 }}>Studio</span>
        </div>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: "#888", background: "#f0f4ff", border: "1px solid #d0dbf7", borderRadius: 20, padding: "3px 12px" }}>
          ✓ Free · No signup · No watermarks
        </span>
      </header>

      <div style={{ display: "flex", height: "calc(100vh - 56px)" }}>
        {/* Sidebar */}
        <aside style={{ width: 300, background: "#fff", borderRight: "1px solid #e8eaf0", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #e8eaf0" }}>
            {["templates", "design"].map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{ flex: 1, padding: "12px 0", fontSize: 13, fontWeight: tab === t ? 600 : 400, color: tab === t ? "#2d6cdf" : "#666", background: "none", border: "none", borderBottom: tab === t ? "2px solid #2d6cdf" : "2px solid transparent", cursor: "pointer", textTransform: "capitalize", transition: "all 0.15s" }}>
                {t === "templates" ? "📄 Templates" : "🎨 Design"}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
            {tab === "templates" && (
              <div>
                <p style={{ fontSize: 11, color: "#999", marginBottom: 12, marginTop: 0 }}>Choose a paper type</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {TEMPLATES.map(t => (
                    <button key={t.id} onClick={() => setTemplate(t.id)}
                      style={{
                        display: "flex", alignItems: "center", gap: 12, padding: "10px 12px",
                        borderRadius: 8, border: template === t.id ? "1.5px solid #2d6cdf" : "1.5px solid #e8eaf0",
                        background: template === t.id ? "#f0f4ff" : "#fafafa",
                        cursor: "pointer", textAlign: "left", transition: "all 0.12s"
                      }}>
                      <span style={{ fontSize: 18, width: 24, textAlign: "center" }}>{t.icon}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: template === t.id ? "#2d6cdf" : "#1a1a2e" }}>{t.label}</div>
                        <div style={{ fontSize: 11, color: "#999" }}>{t.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === "design" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* Paper Size */}
                <section>
                  <label style={labelStyle}>Paper Size</label>
                  <select value={sizeKey} onChange={e => setSizeKey(e.target.value)} style={selectStyle}>
                    {Object.entries(PAPER_SIZES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                  {sizeKey === "Custom" && (
                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ ...labelStyle, fontSize: 11 }}>Width (mm)</label>
                        <input type="number" value={customSize.w} min={50} max={600}
                          onChange={e => setCustomSize(s => ({ ...s, w: +e.target.value }))} style={inputStyle} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ ...labelStyle, fontSize: 11 }}>Height (mm)</label>
                        <input type="number" value={customSize.h} min={50} max={900}
                          onChange={e => setCustomSize(s => ({ ...s, h: +e.target.value }))} style={inputStyle} />
                      </div>
                    </div>
                  )}
                </section>

                {/* Orientation */}
                <section>
                  <label style={labelStyle}>Orientation</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {["portrait", "landscape"].map(o => (
                      <button key={o} onClick={() => setOrientation(o)}
                        style={{ flex: 1, padding: "8px", borderRadius: 6, border: orientation === o ? "1.5px solid #2d6cdf" : "1.5px solid #e8eaf0", background: orientation === o ? "#f0f4ff" : "#fafafa", cursor: "pointer", fontSize: 12, fontWeight: orientation === o ? 600 : 400, color: orientation === o ? "#2d6cdf" : "#555" }}>
                        {o === "portrait" ? "▯ Portrait" : "▭ Landscape"}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Spacing */}
                <section>
                  <label style={labelStyle}>Spacing — {spacing}mm</label>
                  <input type="range" min={3} max={25} step={0.5} value={spacing}
onChange={e => setSpacing(+e.target.value)} style={{ width: "100%" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#aaa" }}>
                    <span>3mm</span><span>25mm</span>
                  </div>
                </section>

                {/* Margin */}
                <section>
                  <label style={labelStyle}>Margin — {margin}mm</label>
                  <input type="range" min={0} max={40} step={1} value={margin}
                    onChange={e => setMargin(+e.target.value)} style={{ width: "100%" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#aaa" }}>
                    <span>0mm</span><span>40mm</span>
                  </div>
                </section>

                {/* Line width */}
                <section>
                  <label style={labelStyle}>Line Weight — {lineWidth}px</label>
                  <input type="range" min={0.3} max={2} step={0.1} value={lineWidth}
                    onChange={e => setLineWidth(+e.target.value)} style={{ width: "100%" }} />
                </section>

                {/* Color */}
                <section>
                  <label style={labelStyle}>Line Color</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {Object.entries(COLORS).map(([k, v]) => (
                      <button key={k} title={k} onClick={() => setColorKey(k)}
                        style={{ width: 28, height: 28, borderRadius: "50%", background: v, border: colorKey === k ? "3px solid #2d6cdf" : "2px solid #e8eaf0", cursor: "pointer", transition: "transform 0.1s", transform: colorKey === k ? "scale(1.2)" : "scale(1)" }} />
                    ))}
                  </div>
                </section>

                {/* Pages */}
                <section>
                  <label style={labelStyle}>Pages — {pages}</label>
                  <input type="range" min={1} max={20} step={1} value={pages}
                    onChange={e => setPages(+e.target.value)} style={{ width: "100%" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#aaa" }}>
                    <span>1</span><span>20</span>
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* Export buttons */}
          <div style={{ padding: 16, borderTop: "1px solid #e8eaf0", display: "flex", flexDirection: "column", gap: 8 }}>
            <button onClick={downloadPDF}
              style={{ padding: "11px", borderRadius: 8, background: "#2d6cdf", color: "#fff", border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer", letterSpacing: 0.3 }}>
              ⬇ Download PDF
            </button>
            <button onClick={downloadSVG}
              style={{ padding: "9px", borderRadius: 8, background: "#f0f4ff", color: "#2d6cdf", border: "1.5px solid #d0dbf7", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              ⬇ Download SVG
            </button>
          </div>
        </aside>

        {/* Preview */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", overflowY: "auto", padding: "32px 24px", background: "#f0f2f8" }}>
          <div style={{ marginBottom: 16, textAlign: "center" }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#1a1a2e" }}>{templateInfo?.label}</h2>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#888" }}>
              {orientation === "landscape" ? `${size.h}×${size.w}` : `${size.w}×${size.h}`}mm · {spacing}mm spacing · {margin}mm margin · {pages} page{pages > 1 ? "s" : ""}
            </p>
          </div>

          {/* Paper preview */}
          <div style={{
            background: "#fff",
            boxShadow: "0 8px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
            maxWidth: "min(100%, 560px)",
            width: "100%",
            borderRadius: 4,
            overflow: "hidden",
          }}>
            <div
              ref={svgRef}
              style={{ width: "100%", aspectRatio: orientation === "landscape" ? `${size.h}/${size.w}` : `${size.w}/${size.h}` }}
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          </div>

          <p style={{ marginTop: 20, fontSize: 11, color: "#aaa", textAlign: "center" }}>
            Preview is scaled to fit · Export is millimeter-perfect
          </p>
        </main>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block", fontSize: 12, fontWeight: 600, color: "#444", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5
};
const selectStyle = {
  width: "100%", padding: "8px 10px", borderRadius: 6, border: "1.5px solid #e0e4ef", fontSize: 13, color: "#1a1a2e", background: "#fafafa", outline: "none"
};
const inputStyle = {
  width: "100%", padding: "7px 10px", borderRadius: 6, border: "1.5px solid #e0e4ef", fontSize: 13, color: "#1a1a2e", background: "#fafafa", boxSizing: "border-box"
};