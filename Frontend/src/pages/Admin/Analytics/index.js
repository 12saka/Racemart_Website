import { BarChart3, LineChart, TrendingUp, DollarSign, Percent, Calendar } from "lucide-react";
import { useState } from "react";
import { AdminPage } from "../../../components/admin/AdminPage";
import { formatCurrency } from "../../../utils/formatCurrency";

export default function Analytics() {
  const [hoveredSalesPoint, setHoveredSalesPoint] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);

  // Weekly Sales Trend Mock Data
  // Width: 500, Height: 200. Y axis is inverted in SVG (0 is top, 200 is bottom)
  const salesData = [
    { day: "Mon", sales: 12000, x: 40, y: 140 },
    { day: "Tue", sales: 19500, x: 110, y: 100 },
    { day: "Wed", sales: 15000, x: 180, y: 124 },
    { day: "Thu", sales: 28000, x: 250, y: 55 },
    { day: "Fri", sales: 22000, x: 320, y: 88 },
    { day: "Sat", sales: 38000, x: 390, y: 20 },
    { day: "Sun", sales: 32000, x: 460, y: 48 }
  ];

  // Category Distribution Mock Data
  const categoryData = [
    { name: "Engine Fluids", sales: 64000, percentage: 40, height: 120, x: 40, color: "#f97316" },
    { name: "Filters", sales: 48000, percentage: 30, height: 90, x: 140, color: "#3b82f6" },
    { name: "Brake Pads", sales: 32000, percentage: 20, height: 60, x: 240, color: "#10b981" },
    { name: "Batteries", sales: 16000, percentage: 10, height: 30, x: 340, color: "#8b5cf6" }
  ];

  // Path generator for Line Area Chart
  const linePath = salesData.map((d, i) => `${i === 0 ? "M" : "L"} ${d.x} ${d.y}`).join(" ");
  const areaPath = `${linePath} L 460 170 L 40 170 Z`;

  return (
    <AdminPage eyebrow="Insights" title="Analytics">
      
      {/* Overview Cards */}
      <div className="admin-card-grid three" style={{ marginBottom: "24px" }}>
        <article className="stat-card dark">
          <DollarSign size={20} className="text-mpesa-green" />
          <div>
            <span>Total Revenue</span>
            <strong>{formatCurrency(166500)}</strong>
          </div>
        </article>
        <article className="stat-card dark">
          <TrendingUp size={20} style={{ color: "var(--orange)" }} />
          <div>
            <span>Growth Rate</span>
            <strong>+18.4%</strong>
          </div>
        </article>
        <article className="stat-card dark">
          <Percent size={20} style={{ color: "#3b82f6" }} />
          <div>
            <span>Conversion Rate</span>
            <strong>3.2%</strong>
          </div>
        </article>
      </div>

      {/* SVG Charts Section */}
      <div className="admin-split-layout" style={{ display: "grid", gridTemplateColumns: "1.10fr 0.90fr", gap: "24px", alignItems: "stretch" }}>
        
        {/* Sales Trend Chart Card */}
        <div className="admin-panel" style={{ padding: "24px", background: "white", border: "1px solid var(--line)", borderRadius: "12px", display: "grid", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Weekly Sales Trend</h3>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--muted)" }}>Revenue overview across weekdays</p>
            </div>
            <Calendar size={18} style={{ color: "var(--muted)" }} />
          </div>

          <div style={{ position: "relative", width: "100%" }}>
            <svg viewBox="0 0 500 200" width="100%" height="auto" style={{ overflow: "visible" }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(249, 115, 22, 0.3)" />
                  <stop offset="100%" stopColor="rgba(249, 115, 22, 0.0)" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid lines */}
              <line x1="40" y1="20" x2="460" y2="20" stroke="var(--line)" strokeDasharray="3,3" />
              <line x1="40" y1="70" x2="460" y2="70" stroke="var(--line)" strokeDasharray="3,3" />
              <line x1="40" y1="120" x2="460" y2="120" stroke="var(--line)" strokeDasharray="3,3" />
              <line x1="40" y1="170" x2="460" y2="170" stroke="var(--line)" strokeWidth="1.5" />

              {/* Y Axis Grid values */}
              <text x="30" y="25" textAnchor="end" fontSize="9" fill="var(--muted)" fontWeight="600">40k</text>
              <text x="30" y="75" textAnchor="end" fontSize="9" fill="var(--muted)" fontWeight="600">25k</text>
              <text x="30" y="125" textAnchor="end" fontSize="9" fill="var(--muted)" fontWeight="600">10k</text>
              <text x="30" y="175" textAnchor="end" fontSize="9" fill="var(--muted)" fontWeight="600">0</text>

              {/* Filled Area */}
              <path d={areaPath} fill="url(#areaGrad)" />

              {/* Trend Line */}
              <path d={linePath} fill="none" stroke="var(--orange)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

              {/* Interactive Circles */}
              {salesData.map((d, i) => (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r={hoveredSalesPoint?.day === d.day ? 7 : 5}
                  fill="white"
                  stroke="var(--orange)"
                  strokeWidth={hoveredSalesPoint?.day === d.day ? 3 : 2}
                  style={{ cursor: "pointer", transition: "all 0.15s ease" }}
                  onMouseEnter={() => setHoveredSalesPoint(d)}
                  onMouseLeave={() => setHoveredSalesPoint(null)}
                />
              ))}

              {/* X Axis Labels */}
              {salesData.map((d, i) => (
                <text key={i} x={d.x} y="188" textAnchor="middle" fontSize="10" fill="var(--muted)" fontWeight="700">
                  {d.day}
                </text>
              ))}
            </svg>

            {/* Hover Tooltip display */}
            {hoveredSalesPoint && (
              <div style={{
                position: "absolute",
                top: `${hoveredSalesPoint.y - 45}px`,
                left: `${hoveredSalesPoint.x * 0.9}px`,
                background: "rgba(15, 23, 42, 0.9)",
                color: "white",
                padding: "6px 10px",
                borderRadius: "6px",
                fontSize: "0.8rem",
                pointerEvents: "none",
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.2)",
                zIndex: 10,
                transform: "translateX(-30%)"
              }}>
                <strong>{hoveredSalesPoint.day}</strong>: {formatCurrency(hoveredSalesPoint.sales)}
              </div>
            )}
          </div>
        </div>

        {/* Category Sales Distribution Chart */}
        <div className="admin-panel" style={{ padding: "24px", background: "white", border: "1px solid var(--line)", borderRadius: "12px", display: "grid", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Sales by Category</h3>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--muted)" }}>Category volume distribution</p>
            </div>
            <BarChart3 size={18} style={{ color: "var(--muted)" }} />
          </div>

          <div style={{ position: "relative", width: "100%" }}>
            <svg viewBox="0 0 420 200" width="100%" height="auto" style={{ overflow: "visible" }}>
              {/* Grid Lines */}
              <line x1="20" y1="170" x2="400" y2="170" stroke="var(--line)" strokeWidth="1.5" />
              
              {/* Category bars */}
              {categoryData.map((cat, i) => (
                <g key={i}>
                  <rect
                    x={cat.x}
                    y={170 - cat.height}
                    width="44"
                    height={cat.height}
                    fill={hoveredCategory?.name === cat.name ? "var(--orange)" : cat.color}
                    rx="4"
                    style={{ cursor: "pointer", transition: "fill 0.2s ease" }}
                    onMouseEnter={() => setHoveredCategory(cat)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  />
                  {/* Small top label */}
                  <text
                    x={cat.x + 22}
                    y={162 - cat.height}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="var(--ink)"
                  >
                    {cat.percentage}%
                  </text>
                </g>
              ))}

              {/* X Axis short labels */}
              {categoryData.map((cat, i) => (
                <text key={i} x={cat.x + 22} y="188" textAnchor="middle" fontSize="9.5" fill="var(--muted)" fontWeight="700">
                  {cat.name.split(" ")[0]}
                </text>
              ))}
            </svg>

            {/* Category Tooltip */}
            {hoveredCategory && (
              <div style={{
                position: "absolute",
                top: `${130 - hoveredCategory.height}px`,
                left: `${hoveredCategory.x * 0.9}px`,
                background: "rgba(15, 23, 42, 0.9)",
                color: "white",
                padding: "6px 10px",
                borderRadius: "6px",
                fontSize: "0.8rem",
                pointerEvents: "none",
                zIndex: 10,
                transform: "translateX(-20%)",
                whiteSpace: "nowrap"
              }}>
                <strong>{hoveredCategory.name}</strong><br />
                Sales: {formatCurrency(hoveredCategory.sales)} ({hoveredCategory.percentage}%)
              </div>
            )}
          </div>
        </div>

      </div>
    </AdminPage>
  );
}
