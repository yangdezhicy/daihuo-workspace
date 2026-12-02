/**
 * 通用表格：桌面是标准表格，窄屏由 CSS 自动降级成卡片（每行一张卡，字段名做标签）
 * columns: [{ key, label, render, hideMobile, width }]
 */
export default function DataTable({ columns, rows, empty }) {
  return (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.hideMobile ? 'hide-m' : ''} style={c.width ? { width: c.width } : undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="empty">{empty}</div>
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label} className={c.hideMobile ? 'hide-m' : ''}>
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
