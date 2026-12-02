import { useStore } from '../data/store.jsx';
import { STATUS, CLOSED_SAMPLE, DONE_SHOOT, dotColor } from '../data/schema.js';
import { TODAY, shift, weekRange, weekText, weekdayCN } from '../lib/utils.js';
import { buildAlerts } from '../lib/alerts.js';
import KpiCard from '../components/KpiCard.jsx';

function DistBars({ items, statuses }) {
  const counts = statuses.map((s) => items.filter((x) => x.status === s).length);
  const max = Math.max(1, ...counts);
  const rows = statuses
    .map((s, i) => ({ s, n: counts[i] }))
    .filter((r) => r.n > 0);

  if (!rows.length) return <div className="empty">暂无数据</div>;

  return rows.map(({ s, n }) => (
    <div className="bar-row" key={s}>
      <div className="nm">
        <span className="dot" style={{ background: dotColor(s) }} />
        <span>{s}</span>
      </div>
      <div className="track">
        <div className="fill" style={{ width: `${Math.round((n / max) * 100)}%` }} />
      </div>
      <div className="num">{n}</div>
    </div>
  ));
}

export default function Overview() {
  const { data, setTab, openForm } = useStore();
  const [ws, we] = weekRange();

  const inStock = data.samples.filter((s) => !CLOSED_SAMPLE.includes(s.status)).length;
  const shootThisWeek = data.shoots.filter(
    (t) => t.date && t.date >= ws && t.date <= we && !DONE_SHOOT.includes(t.status)
  ).length;
  const publishSoon = data.contents.filter((c) => c.status === '待发布' && c.planDate && c.planDate <= shift(7)).length;
  const overdueDue = data.samples.filter((s) => s.due && s.due < TODAY && !CLOSED_SAMPLE.includes(s.status)).length;
  const pendingShoots = data.shoots.filter((t) => !DONE_SHOOT.includes(t.status)).length;
  const published = data.contents.filter((c) => c.status === '已发布').length;

  const alerts = buildAlerts(data);
  const days = Array.from({ length: 7 }, (_, i) => shift(i));

  return (
    <>
      <div className="page-head">
        <div>
          <h2>今天要做的事</h2>
          <p>
            {TODAY} {weekText()} · 共 {alerts.filter((a) => a.level !== 'info').length} 件需要处理，
            {alerts.length} 条提醒
          </p>
        </div>
        <div className="spacer" />
        <button className="btn" onClick={() => setTab('shoots')}>去看拍摄看板 →</button>
      </div>

      <div className="grid kpi">
        <KpiCard
          label="样品在库"
          value={inStock}
          note={`共登记 ${data.samples.length} 件，已寄回 ${data.samples.length - inStock} 件`}
        />
        <KpiCard
          tone="k2"
          label="本周待拍"
          value={shootThisWeek}
          note={`未完成任务 ${pendingShoots} 个`}
        />
        <KpiCard
          tone="k3"
          label="7 天内待发布"
          value={publishSoon}
          note={`已发布累计 ${published} 条`}
        />
        <KpiCard
          tone="k4"
          label="逾期未寄回"
          value={overdueDue}
          note={overdueDue ? '尽快联系快递寄回' : '都在期限内，保持'}
        />
      </div>

      <div className="two-col">
        <div className="card panel">
          <div className="panel-head">
            <h3>需要你处理</h3>
            <span className="more hint">{alerts.length ? `共 ${alerts.length} 条` : ''}</span>
          </div>
          {alerts.length === 0 ? (
            <div className="empty">暂无待处理事项，今天的节奏很稳 👌</div>
          ) : (
            alerts.slice(0, 7).map((a) => (
              <div className={`alert ${a.level}`} key={`${a.ent}-${a.id}-${a.tag}`} onClick={() => openForm(a.ent, a.id)}>
                <span className="tag">{a.tag}</span>
                <div style={{ minWidth: 0 }}>
                  <div className="t">{a.title}</div>
                  <div className="d">{a.desc}</div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card panel">
          <div className="panel-head"><h3>样品流转分布</h3></div>
          <DistBars items={data.samples} statuses={STATUS.sample} />
          <div className="panel-head" style={{ marginTop: 18 }}><h3>拍摄进度分布</h3></div>
          <DistBars items={data.shoots} statuses={STATUS.shoot} />
        </div>
      </div>

      <div className="card panel" style={{ marginTop: 14 }}>
        <div className="panel-head">
          <h3>未来 7 天排期</h3>
          <span className="more hint">拍摄 + 发布</span>
        </div>
        <div className="tl-grid">
          {days.map((d) => {
            const isToday = d === TODAY;
            const shoots = data.shoots.filter((t) => t.date === d && !DONE_SHOOT.includes(t.status));
            const pubs = data.contents.filter((c) => c.planDate === d);
            return (
              <div
                key={d}
                style={{
                  border: `1px solid ${isToday ? '#d9d5fb' : '#f0f1f5'}`,
                  background: isToday ? '#f7f6ff' : '#fff',
                  borderRadius: 10,
                  padding: '9px 9px 10px',
                  minHeight: 92,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: isToday ? 'var(--brand)' : 'var(--muted)',
                    fontWeight: 650,
                    marginBottom: 7,
                  }}
                >
                  {isToday ? '今天' : weekdayCN(d)} · {d.slice(5)}
                </div>
                {shoots.map((t) => (
                  <div className="chip" style={{ marginBottom: 4 }} key={t.id} onClick={() => openForm('shoot', t.id)}>
                    拍 · {t.title}
                  </div>
                ))}
                {pubs.map((c) => (
                  <div
                    className={`chip${c.status === '已发布' ? ' done' : ''}`}
                    style={{ marginBottom: 4 }}
                    key={c.id}
                    onClick={() => openForm('content', c.id)}
                  >
                    发 · {c.title}
                  </div>
                ))}
                {shoots.length + pubs.length === 0 && <div style={{ fontSize: 11, color: '#b6bcc7' }}>空</div>}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
