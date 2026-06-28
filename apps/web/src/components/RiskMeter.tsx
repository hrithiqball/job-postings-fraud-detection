import { useEffect, useRef } from "react";

interface Props {
  probability: number;
  category: "low" | "medium" | "high";
}

const COLORS = { low: "#22c55e", medium: "#f59e0b", high: "#ef4444" };
const LABELS = { low: "Low Risk", medium: "Medium Risk", high: "High Risk" };

export function RiskMeter({ probability, category }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H * 0.72;
    const r = W * 0.38;
    const lineW = W * 0.07;

    ctx.clearRect(0, 0, W, H);

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.lineWidth = lineW;
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineCap = "round";
    ctx.stroke();

    // Filled arc
    const angle = Math.PI + probability * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, angle);
    ctx.lineWidth = lineW;
    ctx.strokeStyle = COLORS[category];
    ctx.lineCap = "round";
    ctx.stroke();

    // Percentage text
    ctx.fillStyle = COLORS[category];
    ctx.font = `bold ${W * 0.16}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${(probability * 100).toFixed(1)}%`, cx, cy - r * 0.08);

    // Label text
    ctx.fillStyle = "#6b7280";
    ctx.font = `${W * 0.07}px system-ui`;
    ctx.fillText(LABELS[category], cx, cy + r * 0.35);
  }, [probability, category]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <canvas ref={canvasRef} width={220} height={130} style={{ display: "block" }} />
    </div>
  );
}
