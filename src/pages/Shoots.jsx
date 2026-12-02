import { useState } from 'react';
import { useStore } from '../data/store.jsx';
import { STATUS, NEXT, DONE_SHOOT, isLateShoot, dotColor } from '../data/schema.js';
import { relName } from '../lib/selectors.js';
import FilterChips from '../components/FilterChips.jsx';
import DataTable from '../components/DataTable.jsx';
import StatusPill, { Pill } from '../components/StatusPill.jsx';

export default function Shoots() {
  const { data, ui, setShootView, setQuery, setFilter, openForm, removeRecord, applyStatus } = useStore();
  const [overCol, setOverCol] = useState(null);
  const q = ui.q.shoot.trim().toLowerCase();
  const f = ui.f.shoot;

  const list = data.shoots.filter((t) => {
    const hit = !q || [t.title, relName(data, 'sample', t.sampleId), t.owner, t.form].join(' ').toLowerCase().includes(q);
    return hit && (f === '全部' || t.status === f);
  });

  const counts = STATUS.shoot.map((st) => data.shoots.filter((x) => x.status === st).length);

  const board = (
    <div className="board" style={{ display: ui.shootView === 'board' ? undefined : 'none' }}>
      {STATUS.shoot.map((st) => {
        const items = list.filter((t) => t.status === st);
        return (
          <div
            key={st}
            className={`col${items.length ? '' : ' is-empty'}${overCol === st ? ' over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              setOverCol(st);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOverCol((c) => (c === st ? null : c));
            }}
            onDrop={(e) => {
              e.preventDefault();
              setOverCol(null);
              const id = e.dataTransfer.getData('text/plain');
              if (id) applyStatus('shoot', id, st);
            }}
          >
            <div className="col-head">
              <span className="dot" style={{ background: dotColor(st) }} />
              <span className="cname">{st}</span>
              <span className="cc">{items.length}</span>
            </div>

            {items.map((t) => {
              const late = isLateShoot(t);
              const pr = t.priority === '高' ? 'high' : t.priority === '中' ? 'mid' : '';
              return (
                <div
                  key={t.id}
                  className="kcard"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', t.id);
                    e.dataTransfer.effectAllowed = 'move';
                    e.currentTarget.style.opacity = '0.45';
                  }}
                  onDragEnd={(e) => {
                    e.currentTarget.style.opacity = '';
                    setOverCol(null);
                  }}
                  onClick={() => openForm('shoot', t.id)}
                >
                  <div className="kt">{t.title}</div>
                  <div className="km">
                    <span className={late ? 'date-late' : ''}>
                      {t.date ? (late ? '⚠ ' : '') + t.date : '未排期'}
                    </span>
                    {t.form && <span>{t.form}</span>}
                    {t.priority && <span className={`kp ${pr}`}>{t.priority}</span>}
                  </div>
                  {t.sampleId && (
                    <div className="km" style={{ marginTop: 5 }}>
                      <span>样品 · {relName(data, 'sample', t.sampleId)}</span>
                    </div>
                  )}
                  <div className="kfoot">
                    {NEXT[t.status] ? (
                      <button
                        className="klink"
                        onClick={(e) => {
                          e.stopPropagation();
                          applyStatus('shoot', t.id, NEXT[t.status]);
                        }}
                      >
                        下一步 · {NEXT[t.status]}<span className="arw">→</span>
                      </button>
                    ) : (
                      <span style={{ fontSize: 11, color: '#b6bcc7' }}>已做完，可去写复盘</span>
                    )}
                  </div>
                </div>
              );
            })}

            {items.length === 0 && (
              <div style={{ fontSize: 11.5, color: '#b6bcc7', textAlign: 'center', padding: '14px 0' }}>
                拖动卡片到这里
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const columns = [
    {
      key: 'title',
      label: '任务',
      render: (t) => (
        <>
          <div className="cell-strong">{t.title}</div>
          <div className="cell-sub">{t.place || '未填地点'}</div>
        </>
      ),
    },
    {
      key: 'sample',
      label: '关联样品',
      render: (t) => (t.sampleId ? relName(data, 'sample', t.sampleId) : '—'),
    },
    { key: 'form', label: '拍摄形式', hideMobile: true, render: (t) => t.form || '—' },
    {
      key: 'date',
      label: '计划拍摄',
      render: (t) => (
        <span style={isLateShoot(t) ? { color: 'var(--danger)', fontWeight: 600 } : undefined}>
          {t.date || '未排期'}
        </span>
      ),
    },
    {
      key: 'status',
      label: '状态',
      render: (t) => <StatusPill ent="shoot" id={t.id} status={t.status} />,
    },
    { key: 'priority', label: '优先级', hideMobile: true, render: (t) => (t.priority ? <Pill text={t.priority} /> : '—') },
    { key: 'owner', label: '执行人', hideMobile: true, render: (t) => t.owner || '—' },
    {
      key: 'actions',
      label: '操作',
      width: 110,
      render: (t) => (
        <>
          <button className="btn sm" onClick={() => openForm('shoot', t.id)}>编辑</button>{' '}
          <button className="btn sm ghost" onClick={() => removeRecord('shoot', t.id)}>删</button>
        </>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>拍摄任务</h2>
          <p>拖卡片就能改进度，从待排期一路拖到已完成。</p>
        </div>
        <div className="spacer" />
        <div className="seg">
          <button className={ui.shootView === 'board' ? 'on' : ''} onClick={() => setShootView('board')}>看板</button>
          <button className={ui.shootView === 'table' ? 'on' : ''} onClick={() => setShootView('table')}>表格</button>
        </div>
        <button className="btn primary" onClick={() => openForm('shoot')}>＋ 新建任务</button>
      </div>

      <div className="toolbar">
        <div className="field-search">
          <span className="mag">⌕</span>
          <input
            type="text"
            placeholder="搜任务 / 样品 / 执行人"
            value={ui.q.shoot}
            onChange={(e) => setQuery('shoot', e.target.value)}
          />
        </div>
        <span className="hint">
          共 {list.length} 个任务 · 未完成 {list.filter((t) => !DONE_SHOOT.includes(t.status)).length} 个
        </span>
      </div>

      <div className="filters" style={{ marginBottom: 14 }}>
        <FilterChips
          statuses={STATUS.shoot}
          active={f}
          counts={counts}
          total={data.shoots.length}
          onChange={(v) => setFilter('shoot', v)}
        />
      </div>

      {board}

      {ui.shootView === 'table' && (
        <DataTable
          columns={columns}
          rows={list}
          empty={
            <>
              没有符合条件的任务<br />
              <button className="btn sm" style={{ marginTop: 10 }} onClick={() => openForm('shoot')}>＋ 新建任务</button>
            </>
          }
        />
      )}
    </>
  );
}
