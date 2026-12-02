import { forwardRef, useEffect, useRef, useState } from 'react';
import { useStore } from '../data/store.jsx';

const ADD_ITEMS = [
  { ent: 'sample', label: '登记样品' },
  { ent: 'shoot', label: '新建拍摄任务' },
  { ent: 'content', label: '排一条内容' },
  { ent: 'review', label: '录入复盘数据' },
];

const Topbar = forwardRef(function Topbar(props, ref) {
  const { exportData, importData, resetData, openForm } = useStore();
  const [menu, setMenu] = useState(null); // 'add' | 'more' | null
  const wrapRef = useRef(null);
  const fileRef = useRef(null);

  /* 点击别处收起菜单 */
  useEffect(() => {
    if (!menu) return;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setMenu(null);
    };
    const onKey = (e) => e.key === 'Escape' && setMenu(null);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  const pick = (ent) => {
    setMenu(null);
    openForm(ent);
  };

  return (
    <header className="topbar" ref={ref}>
      <div className="brand">
        <div className="logo">带</div>
        <div>
          <h1>带货达人工作台</h1>
          <div className="sub">样品 · 拍摄 · 排期 · 复盘 一站式管理</div>
        </div>
      </div>

      <div className="top-actions" ref={wrapRef}>
        <button className="btn desk-only" onClick={exportData}>导出备份</button>
        <button className="btn desk-only" onClick={() => fileRef.current?.click()}>导入备份</button>

        <div className="add-wrap">
          <button className="btn primary" onClick={() => setMenu(menu === 'add' ? null : 'add')}>
            <span className="plus">＋</span>
            <span className="txt"> 新建记录</span>
          </button>
          <div className={`add-menu${menu === 'add' ? ' show' : ''}`}>
            {ADD_ITEMS.map((it) => (
              <button key={it.ent} onClick={() => pick(it.ent)}>{it.label}</button>
            ))}
          </div>
        </div>

        <div className="add-wrap more-wrap">
          <button className="btn more-btn" title="更多" onClick={() => setMenu(menu === 'more' ? null : 'more')}>⋯</button>
          <div className={`add-menu${menu === 'more' ? ' show' : ''}`}>
            <button onClick={() => { setMenu(null); exportData(); }}>导出备份</button>
            <button onClick={() => { setMenu(null); fileRef.current?.click(); }}>导入备份</button>
            <button onClick={() => { setMenu(null); resetData(); }}>恢复示例数据</button>
          </div>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        style={{ display: 'none' }}
        onChange={(e) => {
          importData(e.target.files[0]);
          e.target.value = '';
        }}
      />
    </header>
  );
});

export default Topbar;
