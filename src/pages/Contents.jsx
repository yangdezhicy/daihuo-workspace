import { useStore } from '../data/store.jsx';
import { isLateContent } from '../data/schema.js';
import { TODAY, pad, shift, weekdayCN } from '../lib/utils.js';
import { useMediaQuery } from '../lib/useMediaQuery.js';
import { relName } from '../lib/selectors.js';
import DataTable from '../components/DataTable.jsx';
import StatusPill from '../components/StatusPill.jsx';

const MONTH_WORDS = ['一', '二', '三', '四', '五', '六', '日'];

/** 月历（宽屏） */
function MonthGrid({ y, m, items, openForm }) {
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const startOff = (new Date(y, m, 1).getDay() + 6) % 7;
  const total = Math.ceil((startOff + daysInMonth) / 7) * 7;

  const cells = [];
  for (let i = 0; i < total; i++) {
    const dayNum = i - startOff + 1;
    if (dayNum < 1 || dayNum > daysInMonth) {
      cells.push(<div className="cal-c dim" key={`dim-${i}`} />);
      continue;
    }
    const ds = `${y}-${pad(m + 1)}-${pad(dayNum)}`;
    const dayItems = items.filter((c) => c.planDate === ds);
    cells.push(
      <div className={`cal-c${ds === TODAY ? ' today' : ''}`} key={ds}>
        <div className="dnum"><span>{dayNum}</span></div>
        {dayItems.map((c) => {
          const cls = c.status === '已发布' ? 'done' : isLateContent(c) ? 'past' : c.status === '待发布' && ds <= shift(2) ? 'warn' : '';
          return (
            <div className={`chip ${cls}`} title={c.title} key={c.id} onClick={() => openForm('content', c.id)}>
              {c.platform || '内容'} · {c.title}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="cal-wrap">
      <div className="cal">
        {MONTH_WORDS.map((w) => <div className="cal-w" key={w}>{w}</div>)}
        {cells}
      </div>
    </div>
  );
}

/** 日程列表（窄屏，比横向滚动的月历更好点） */
function AgendaList({ items, openForm }) {
  if (!items.length) {
    return (
      <div className="empty">
        本月还没有排期内容<br />
        <button className="btn sm" style={{ marginTop: 10 }} onClick={() => openForm('content')}>＋ 排一条内容</button>
      </div>
    );
  }

  const byDate = {};
  [...items]
    .sort((a, b) => ((a.planDate || '') < (b.planDate || '') ? -1 : 1))
    .forEach((c) => {
      byDate[c.planDate] = byDate[c.planDate] || [];
      byDate[c.planDate].push(c);
    });

  return (
    <div className="agenda">
      {Object.keys(byDate).sort().map((ds) => (
        <div className={`ag-day${ds === TODAY ? ' today' : ''}`} key={ds}>
          <div className="ag-dhd">
            <span>{ds.slice(5).replace('-', '/')} {weekdayCN(ds)}</span>
            {ds === TODAY && <span className="ag-td">今天</span>}
            <span className="ag-c">{byDate[ds].length} 条</span>
          </div>
          {byDate[ds].map((c) => (
            <div className="ag-item" key={c.id} onClick={() => openForm('content', c.id)}>
              <div className="ag-t">{c.title}</div>
              <div className="ag-m">
                {c.platform || '内容'}
                {c.account ? ` · ${c.account}` : ''} · {c.status}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Contents() {
  const { data, ui, moveMonth, goThisMonth, openForm, removeRecord } = useStore();
  const narrow = useMediaQuery('(max-width: 820px)');
  const { y, m } = ui.cal;

  const monthItems = data.contents.filter((c) => c.planDate && c.planDate.startsWith(`${y}-${pad(m + 1)}`));
  const publishedInMonth = monthItems.filter((c) => c.status === '已发布').length;

  const columns = [
    {
      key: 'title',
      label: '内容标题',
      render: (c) => (
        <>
          <div className="cell-strong">{c.title}</div>
          {c.link && <div className="cell-sub">{c.link}</div>}
        </>
      ),
    },
    {
      key: 'shoot',
      label: '关联拍摄',
      hideMobile: true,
      render: (c) => (c.shootId ? relName(data, 'shoot', c.shootId) : '—'),
    },
    {
      key: 'platform',
      label: '平台 / 账号',
      render: (c) => (
        <>
          <div>{c.platform || '—'}</div>
          <div className="cell-sub">{c.account || '—'}</div>
        </>
      ),
    },
    {
      key: 'planDate',
      label: '计划发布',
      render: (c) =>
        isLateContent(c) ? (
          <>
            <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{c.planDate}</span>
            <div className="cell-sub" style={{ color: 'var(--danger)' }}>逾期未发</div>
          </>
        ) : (
          <span>{c.planDate || '—'}</span>
        ),
    },
    {
      key: 'status',
      label: '状态',
      render: (c) => <StatusPill ent="content" id={c.id} status={c.status} />,
    },
    { key: 'pubDate', label: '实际发布', hideMobile: true, render: (c) => c.pubDate || '—' },
    {
      key: 'actions',
      label: '操作',
      width: 110,
      render: (c) => (
        <>
          <button className="btn sm" onClick={() => openForm('content', c.id)}>编辑</button>{' '}
          <button className="btn sm ghost" onClick={() => removeRecord('content', c.id)}>删</button>
        </>
      ),
    },
  ];

  const all = [...data.contents].sort((a, b) => ((a.planDate || '9999') < (b.planDate || '9999') ? -1 : 1));

  return (
    <>
      <div className="page-head">
        <div>
          <h2>内容排期</h2>
          <p>按月看发布节奏，点条目标题直接改状态和日期。</p>
        </div>
        <div className="spacer" />
        <button className="btn primary" onClick={() => openForm('content')}>＋ 排一条内容</button>
      </div>

      <div className="card panel">
        <div className="panel-head">
          <button className="btn ghost" onClick={() => moveMonth(-1)}>◀</button>
          <h3>{y} 年 {m + 1} 月</h3>
          <button className="btn ghost" onClick={() => moveMonth(1)}>▶</button>
          <button className="btn sm" style={{ marginLeft: 4 }} onClick={goThisMonth}>回到本月</button>
          <span className="more hint">本月计划 {monthItems.length} 条 · 已发布 {publishedInMonth} 条</span>
        </div>

        {narrow ? <AgendaList items={monthItems} openForm={openForm} /> : <MonthGrid y={y} m={m} items={monthItems} openForm={openForm} />}
      </div>

      <div style={{ marginTop: 14 }}>
        <DataTable
          columns={columns}
          rows={all}
          empty={
            <>
              还没有排内容<br />
              <button className="btn sm" style={{ marginTop: 10 }} onClick={() => openForm('content')}>＋ 排一条内容</button>
            </>
          }
        />
      </div>
    </>
  );
}
