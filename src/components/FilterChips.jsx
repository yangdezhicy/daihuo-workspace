import { dotColor } from '../data/schema.js';

/**
 * 筛选标签组：每个状态带计数徽章，零计数变淡；支持额外筛选项（如「逾期未寄回」）
 */
export default function FilterChips({ statuses, active, counts, total, extra = [], onChange }) {
  return (
    <>
      <button className={`fchip${active === '全部' ? ' on' : ''}`} onClick={() => onChange('全部')}>
        全部<span className="fc">{total}</span>
      </button>

      {statuses.map((s, i) => (
        <button
          key={s}
          className={`fchip${active === s ? ' on' : ''}${counts[i] === 0 ? ' zero' : ''}`}
          onClick={() => onChange(s)}
        >
          <span className="dot" style={{ background: dotColor(s) }} />
          {s}
          <span className="fc">{counts[i]}</span>
        </button>
      ))}

      {extra.map((x) => (
        <button
          key={x.val}
          className={`fchip ${x.cls || ''}${active === x.val ? ' on' : ''}`}
          onClick={() => onChange(x.val)}
        >
          {x.label}
          <span className="fc">{x.count}</span>
        </button>
      ))}
    </>
  );
}
