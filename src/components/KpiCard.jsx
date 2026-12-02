/** 指标卡：tone 控制左侧色条（'' | k2 | k3 | k4） */
export default function KpiCard({ tone = '', label, value, note, small = false }) {
  return (
    <div className={`card kpi-card ${tone}`}>
      <div className="bar" />
      <div className="lbl"><span>{label}</span></div>
      <div className="val" style={small ? { fontSize: 20 } : undefined}>{value}</div>
      <div className="note">{note}</div>
    </div>
  );
}
