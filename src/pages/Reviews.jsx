import { useStore } from '../data/store.jsx';
import { num, fmtN, money } from '../lib/utils.js';
import { relName } from '../lib/selectors.js';
import KpiCard from '../components/KpiCard.jsx';
import DataTable from '../components/DataTable.jsx';
import { Pill } from '../components/StatusPill.jsx';

export default function Reviews() {
  const { data, openForm, removeRecord } = useStore();
  const all = [...data.reviews].sort((a, b) => num(b.gmv) - num(a.gmv));

  const gmv = all.reduce((s, r) => s + num(r.gmv), 0);
  const views = all.reduce((s, r) => s + num(r.views), 0);
  const orders = all.reduce((s, r) => s + num(r.orders), 0);
  const hits = all.filter((r) => r.grade === '爆款').length;
  const ctr = views ? (orders / views) * 100 : 0;
  const avgViews = all.length ? Math.round(views / all.length) : 0;

  const columns = [
    {
      key: 'title',
      label: '复盘',
      render: (r) => (
        <>
          <div className="cell-strong">{r.title}</div>
          <div className="cell-sub">{r.statDate || '—'}</div>
        </>
      ),
    },
    {
      key: 'content',
      label: '关联内容',
      hideMobile: true,
      render: (r) => (r.contentId ? relName(data, 'content', r.contentId) : '—'),
    },
    {
      key: 'views',
      label: '播放 / 点赞',
      render: (r) => (
        <>
          <div>{fmtN(r.views)}</div>
          <div className="cell-sub">赞 {fmtN(r.likes)}</div>
        </>
      ),
    },
    { key: 'orders', label: '订单', render: (r) => fmtN(r.orders) },
    { key: 'ctr', label: '转化率', render: (r) => `${num(r.views) ? ((num(r.orders) / num(r.views)) * 100).toFixed(2) : '0.00'}%` },
    { key: 'gmv', label: 'GMV', render: (r) => <span className="cell-strong">{money(r.gmv)}</span> },
    { key: 'commission', label: '佣金', hideMobile: true, render: (r) => money(r.commission) },
    { key: 'grade', label: '评级', render: (r) => (r.grade ? <Pill text={r.grade} /> : '—') },
    {
      key: 'actions',
      label: '操作',
      width: 100,
      render: (r) => (
        <>
          <button className="btn sm" onClick={() => openForm('review', r.id)}>编辑</button>{' '}
          <button className="btn sm ghost" onClick={() => removeRecord('review', r.id)}>删</button>
        </>
      ),
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>数据复盘</h2>
          <p>每条内容跑成什么样，哪条值得复投，一表看清。</p>
        </div>
        <div className="spacer" />
        <button className="btn primary" onClick={() => openForm('review')}>＋ 录入数据</button>
      </div>

      <div className="grid kpi" style={{ marginBottom: 14 }}>
        <KpiCard label="累计 GMV" value={money(gmv)} note={`来自 ${all.length} 条内容`} small={money(gmv).length > 8} />
        <KpiCard tone="k2" label="累计播放" value={fmtN(views)} note={`平均 ${fmtN(avgViews)} / 条`} />
        <KpiCard tone="k3" label="成交转化率" value={`${ctr.toFixed(2)}%`} note={`订单 ${fmtN(orders)} 单`} />
        <KpiCard
          tone="k4"
          label="爆款条数"
          value={hits}
          note={hits ? '值得复投或追投' : '还没有爆款，继续测'}
        />
      </div>

      <DataTable
        columns={columns}
        rows={all}
        empty={
          <>
            还没有录入复盘数据<br />
            <button className="btn sm" style={{ marginTop: 10 }} onClick={() => openForm('review')}>＋ 录入数据</button>
          </>
        }
      />

      <div className="hint" style={{ padding: '10px 2px' }}>
        转化率 = 成交订单数 ÷ 播放量；GMV 与佣金取自平台后台实际结算数据。
      </div>
    </>
  );
}
