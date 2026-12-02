import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '../data/store.jsx';
import { STATUS, PILL, dotColor } from '../data/schema.js';

/** 不可点击的状态标签（优先级、评级等） */
export function Pill({ text }) {
  if (!text) return <span className="muted-dash">—</span>;
  return (
    <span className={`pill ${PILL[text] || 'gray'}`}>
      <span className="dot" style={{ background: 'currentColor', opacity: 0.75 }} />
      {text}
    </span>
  );
}

/** 可点击的状态胶囊：点开浮层，直接切到目标状态（数据会真正迁移） */
export default function StatusPill({ ent, id, status }) {
  const { applyStatus } = useStore();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const popRef = useRef(null);

  /* 定位：贴着按钮，超出视口自动翻边 */
  useLayoutEffect(() => {
    if (!open) return;
    const r = btnRef.current.getBoundingClientRect();
    const w = Math.max(172, popRef.current.offsetWidth);
    const h = popRef.current.offsetHeight;
    let left = Math.min(Math.max(12, r.left), window.innerWidth - w - 12);
    let top = r.bottom + 6;
    if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 6);
    setPos({ left, top, width: w });
  }, [open]);

  /* 点空白 / ESC / 滚动都收起 */
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onScroll = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  if (!status) return <span className="muted-dash">—</span>;

  return (
    <>
      <button
        ref={btnRef}
        className={`pill st ${PILL[status] || 'gray'}`}
        title="点击切换状态"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="dot" style={{ background: dotColor(status) }} />
        {status}
        <span className="caret">▼</span>
      </button>

      {open && (
        <div ref={popRef} className="pop show" style={pos || { left: -9999, top: -9999 }}>
          <div className="pop-h">把这条记录切换到</div>
          {STATUS[ent].map((s) => (
            <button
              key={s}
              className={`pop-it${s === status ? ' cur' : ''}`}
              onClick={() => {
                setOpen(false);
                applyStatus(ent, id, s);
              }}
            >
              <span className="pdot" style={{ background: dotColor(s) }} />
              <span>{s}</span>
              {s === status && <span className="ck">✓</span>}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
