import React, { useState } from "react";

interface MatrixEntity {
  id: string;
  name: string;
  domain: string;
  score: number;
}

interface RiskMatrixProps {
  entities: MatrixEntity[];
}

export default function RiskMatrix({ entities }: RiskMatrixProps) {
  const [selectedCell, setSelectedCell] = useState<{ l: number; i: number } | null>(null);

  // Helper to place entity into 5x5 grid based on risk score (0-100)
  // L = Likelihood (1-5), I = Impact (1-5)
  const getCellCoords = (score: number) => {
    if (score >= 85) return { l: 5, i: 5 };
    if (score >= 70) return { l: 4, i: 5 };
    if (score >= 55) return { l: 3, i: 4 };
    if (score >= 40) return { l: 3, i: 3 };
    if (score >= 25) return { l: 2, i: 2 };
    return { l: 1, i: 1 };
  };

  // Build grid data
  const grid: Record<string, MatrixEntity[]> = {};
  for (let l = 1; l <= 5; l++) {
    for (let i = 1; i <= 5; i++) {
      grid[`${l},${i}`] = [];
    }
  }

  entities.forEach((entity) => {
    const { l, i } = getCellCoords(entity.score);
    const key = `${l},${i}`;
    if (grid[key]) {
      grid[key].push(entity);
    } else {
      grid[key] = [entity];
    }
  });

  // Cell color helper
  const getCellColor = (l: number, i: number, isSelected: boolean) => {
    const val = l + i;
    let base = "rgba(255, 255, 255, 0.02)";
    let border = "rgba(255, 255, 255, 0.06)";
    
    if (val >= 8) {
      base = isSelected ? "rgba(239, 68, 68, 0.28)" : "rgba(239, 68, 68, 0.12)";
      border = "rgba(239, 68, 68, 0.25)";
    } else if (val >= 6) {
      base = isSelected ? "rgba(245, 158, 11, 0.28)" : "rgba(245, 158, 11, 0.12)";
      border = "rgba(245, 158, 11, 0.25)";
    } else if (val >= 4) {
      base = isSelected ? "rgba(16, 185, 129, 0.22)" : "rgba(16, 185, 129, 0.08)";
      border = "rgba(16, 185, 129, 0.20)";
    }
    
    return { base, border };
  };

  const activeCellKey = selectedCell ? `${selectedCell.l},${selectedCell.i}` : null;
  const highlightedEntities = activeCellKey ? grid[activeCellKey] : [];

  return (
    <div className="glass-panel" style={{ padding: 20 }}>
      <h3 style={{ fontSize: "1.1rem", marginBottom: 15, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "var(--color-primary)" }}></span>
        Enterprise Risk Heat Matrix (5x5)
      </h3>
      <p style={{ fontSize: "0.8rem", color: "var(--text-med)", marginBottom: 20 }}>
        An interactive Likelihood vs Impact visualizer. Click a cell to display prioritized mitigation items.
      </p>

      <div style={{ display: "flex", gap: 24, flexDirection: "row", flexWrap: "wrap" }}>
        
        {/* Matrix Grid */}
        <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column" }}>
          
          {/* Y Axis Label (Likelihood) */}
          <div style={{ display: "flex", position: "relative" }}>
            <div style={{
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              textAlign: "center",
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "var(--text-med)",
              paddingRight: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              LIKELIHOOD →
            </div>

            {/* Matrix Cells */}
            <div style={{ display: "grid", gridTemplateRows: "repeat(5, 1fr)", gap: 6, flexGrow: 1 }}>
              {[5, 4, 3, 2, 1].map((l) => (
                <div key={l} style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
                  {[1, 2, 3, 4, 5].map((i) => {
                    const key = `${l},${i}`;
                    const items = grid[key] || [];
                    const isSelected = selectedCell?.l === l && selectedCell?.i === i;
                    const { base, border } = getCellColor(l, i, isSelected);
                    
                    return (
                      <div
                        key={i}
                        onClick={() => setSelectedCell(isSelected ? null : { l, i })}
                        style={{
                          aspectRatio: "1.2",
                          background: base,
                          border: `1px solid ${border}`,
                          borderRadius: 8,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          position: "relative",
                          transition: "all 0.2s ease"
                        }}
                      >
                        {items.length > 0 && (
                          <div style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.2)",
                            borderRadius: "50%",
                            width: 22,
                            height: 22,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: "#fff"
                          }}>
                            {items.length}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          
          {/* X Axis Label (Impact) */}
          <div style={{
            textAlign: "center",
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "var(--text-med)",
            marginTop: 10,
            paddingLeft: 30,
            letterSpacing: "0.05em"
          }}>
            IMPACT →
          </div>
        </div>

        {/* Highlighted Drawer */}
        <div style={{
          flex: "1 1 250px",
          background: "rgba(0, 0, 0, 0.2)",
          border: "1px solid rgba(255,255,255,0.04)",
          borderRadius: 12,
          padding: 16,
          minHeight: 200,
          display: "flex",
          flexDirection: "column"
        }}>
          {selectedCell ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 8 }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-primary)" }}>
                  Cell: Likelihood {selectedCell.l} / Impact {selectedCell.i}
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-med)" }}>
                  {highlightedEntities.length} identified
                </span>
              </div>
              
              <div style={{ overflowY: "auto", flexGrow: 1, maxHeight: 180 }}>
                {highlightedEntities.length === 0 ? (
                  <p style={{ fontSize: "0.8rem", color: "var(--text-low)", textAlign: "center", padding: "20px 0" }}>
                    No entities in this sector.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {highlightedEntities.map((ent) => (
                      <div
                        key={ent.id}
                        style={{
                          background: "rgba(255,255,255,0.02)",
                          border: "1px solid rgba(255,255,255,0.05)",
                          borderRadius: 8,
                          padding: 8,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center"
                        }}
                      >
                        <div>
                          <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#f8fafc" }}>
                            {ent.id} - {ent.name}
                          </span>
                          <span style={{ fontSize: "0.7rem", color: "var(--text-low)" }}>
                            Domain: {ent.domain.toUpperCase()}
                          </span>
                        </div>
                        <span style={{
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          color: ent.score >= 70 ? "var(--risk-high)" : ent.score >= 35 ? "var(--risk-medium)" : "var(--risk-low)"
                        }}>
                          {ent.score.toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexGrow: 1, color: "var(--text-low)", textAlign: "center" }}>
              <span style={{ fontSize: "1.2rem", marginBottom: 6 }}>🎛️</span>
              <p style={{ fontSize: "0.8rem" }}>
                Select a cell on the risk heat grid to query detailed threat mappings.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
