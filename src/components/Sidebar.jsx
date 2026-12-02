import { useStore } from '../data/store.jsx';

const NAV = [
  { id: 'overview', ico: '◈', label: '总览' },
  { id: 'samples', ico: '▣', label: '样品库' },
  { id: 'shoots', ico: '▤', label: '拍摄任务' },
  { id: 'contents', ico: '◷', label: '内容排期' },
  { id: 'reviews', ico: '◎', label: '数据复盘' },
];

export default function Sidebar() {
  const { ui, setTab, counts, dangerCount, exportData, resetData } = useStore();

  return (
    <aside className="sidebar">
      <div className="nav-label">工作区</div>
      {NAV.map((n) => (
        <button
          key={n.id}
          className={`nav-item${ui.tab === n.id ? ' on' : ''}`}
          onClick={() => setTab(n.id)}
        >
          <span className="ico">{n.ico}</span>
          <span>{n.label}</span>
          <span className="cnt">{n.id === 'overview' ? dangerCount : counts[n.id]}</span>
        </button>
      ))}

      <div className="side-foot">
        <button className="btn sm" onClick={exportData}>导出 JSON 备份</button>
        <button className="btn sm" onClick={resetData}>恢复示例数据</button>
        <div className="hint" style={{ padding: '2px 2px 0' }}>
          数据保存在本浏览器本地，换设备请先导出再导入。
        </div>
      </div>
    </aside>
  );
}
