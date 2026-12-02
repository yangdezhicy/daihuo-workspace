import { useStore } from '../data/store.jsx';
import { STATUS, isOverdueDue, overdueDays } from '../data/schema.js';
import FilterChips from '../components/FilterChips.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusPill from '../components/StatusPill.jsx';

export default function Samples() {
  const { data, ui, setQuery, setFilter, openForm, removeRecord } = useStore();
  const q = ui.q.sample.trim().toLowerCase();
  const f = ui.f.sample;

  const list = data.samples.filter((s) => {
    const hit = !q || [s.code, s.merchant, s.tracking, s.location, s.owner].join(' ').toLowerCase().includes(q);
    const fs = f === '全部' ? true : f === '逾期' ? isOverdueDue(s) : s.status === f;
    return hit && fs;
  });

  const counts = STATUS.sample.map((st) => data.samples.filter((x) => x.status === st).length);
  const overdue = list.filter(isOverdueDue).length;

  const columns = [
    {
      key: 'code',
      label: '商品',
      render: (s) => (
        <>
          <div className="cell-strong">{s.code}</div>
          <div className="cell-sub">{s.tracking ? `运单 ${s.tracking}` : '未填单号'}</div>
        </>
      ),
    },
    {
      key: 'merchant',
      label: '平台 / 商家',
      render: (s) => (
        <>
          <div>{s.platform || '—'}</div>
          <div className="cell-sub">{s.merchant || '—'}</div>
        </>
      ),
    },
    {
      key: 'status',
      label: '样品状态',
      render: (s) => <StatusPill ent="sample" id={s.id} status={s.status} />,
    },
    {
      key: 'due',
      label: '归还期限',
      render: (s) =>
        isOverdueDue(s) ? (
          <>
            <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{s.due}</span>
            <div className="cell-sub" style={{ color: 'var(--danger)' }}>已逾期 {overdueDays(s.due)} 天</div>
          </>
        ) : (
          <span>{s.due || '—'}</span>
        ),
    },
    { key: 'location', label: '存放位置', hideMobile: true, render: (s) => s.location || '—' },
    {
      key: 'shoots',
      label: '拍摄任务',
      hideMobile: true,
      render: (s) => {
        const n = data.shoots.filter((t) => t.sampleId === s.id).length;
        return n ? `${n} 个` : <span style={{ color: '#b6bcc7' }}>未安排</span>;
      },
    },
    {
      key: 'actions',
      label: '操作',
      width: 120,
      render: (s) => (
        <>
          <button className="btn sm" onClick={() => openForm('sample', s.id)}>编辑</button>{' '}
          <button className="btn sm ghost" onClick={() => removeRecord('sample', s.id)}>删</button>
        </>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>样品库</h2>
          <p>谁寄的、到没到、放哪、什么时候要还，一眼看清。</p>
        </div>
        <div className="spacer" />
        <button className="btn primary" onClick={() => openForm('sample')}>＋ 登记样品</button>
      </div>

      <div className="toolbar">
        <div className="field-search">
          <span className="mag">⌕</span>
          <input
            type="text"
            placeholder="搜商品 / 商家 / 快递单号"
            value={ui.q.sample}
            onChange={(e) => setQuery('sample', e.target.value)}
          />
        </div>
        <span className="hint">
          共 {list.length} 件{overdue ? ` · 其中逾期未寄回 ${overdue} 件` : ''}
        </span>
      </div>

      <div className="filters" style={{ marginBottom: 14 }}>
        <FilterChips
          statuses={STATUS.sample}
          active={f}
          counts={counts}
          total={data.samples.length}
          extra={[{ label: '逾期未寄回', val: '逾期', count: data.samples.filter(isOverdueDue).length, cls: 'danger' }]}
          onChange={(v) => setFilter('sample', v)}
        />
      </div>

      <DataTable
        columns={columns}
        rows={list}
        empty={
          <>
            没有符合条件的样品<br />
            <button className="btn sm" style={{ marginTop: 10 }} onClick={() => openForm('sample')}>＋ 登记样品</button>
          </>
        }
      />
    </>
  );
}
