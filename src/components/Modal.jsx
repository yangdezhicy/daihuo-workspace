import { useEffect, useRef, useState } from 'react';
import { useStore } from '../data/store.jsx';
import { COLL, SCHEMA, STATUS } from '../data/schema.js';
import { num } from '../lib/utils.js';

/** 单个表单控件 */
function Field({ field, value, error, onChange, inputRef, data }) {
  const common = { value: value ?? '', onChange: (e) => onChange(e.target.value) };
  const style = error ? { borderColor: 'var(--danger)' } : undefined;

  let control;
  if (field.type === 'select') {
    control = (
      <select {...common} ref={inputRef} style={style}>
        <option value="">未选择</option>
        {field.opts.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    );
  } else if (field.type === 'entity') {
    const arr = field.entity === 'sample' ? data.samples : field.entity === 'shoot' ? data.shoots : data.contents;
    control = (
      <select {...common} ref={inputRef} style={style}>
        <option value="">不关联</option>
        {arr.map((x) => (
          <option key={x.id} value={x.id}>{field.entity === 'sample' ? x.code : x.title}</option>
        ))}
      </select>
    );
  } else if (field.type === 'textarea') {
    control = <textarea rows={3} placeholder={field.ph || ''} {...common} ref={inputRef} style={style} />;
  } else {
    const type = field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text';
    control = (
      <input
        type={type}
        min={field.type === 'number' ? '0' : undefined}
        step={field.type === 'number' ? '0.01' : undefined}
        placeholder={field.ph || ''}
        {...common}
        ref={inputRef}
        style={style}
      />
    );
  }

  return (
    <div className={`fld${field.full ? ' full' : ''}`}>
      <label>
        {field.label}
        {field.req && <span className="req"> *</span>}
      </label>
      {control}
    </div>
  );
}

/** 新建 / 编辑表单 */
export function FormModal() {
  const { modal, closeForm, data, saveRecord, showToast } = useStore();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const firstRef = useRef(null);
  const schema = modal ? SCHEMA[modal.ent] : null;

  useEffect(() => {
    if (!modal) return;
    const rec = modal.id ? (data[COLL[modal.ent]] || []).find((x) => x.id === modal.id) : null;
    const init = {};
    SCHEMA[modal.ent].fields.forEach((f) => {
      const raw = rec?.[f.k];
      init[f.k] = raw ?? (f.k === 'status' ? STATUS[modal.ent][0] : '');
    });
    setValues(init);
    setErrors({});
    const t = setTimeout(() => firstRef.current?.focus(), 60);
    return () => clearTimeout(t);
    // 只在打开/切换记录时初始化
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    const onKey = (e) => e.key === 'Escape' && closeForm();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modal, closeForm]);

  if (!modal) return null;

  const setValue = (k, v) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    setErrors((prev) => (prev[k] ? { ...prev, [k]: false } : prev));
  };

  const save = () => {
    const miss = {};
    schema.fields.forEach((f) => {
      if (f.req && String(values[f.k] ?? '').trim() === '') miss[f.k] = true;
    });
    if (Object.keys(miss).length) {
      setErrors(miss);
      showToast('还有必填项没填');
      return;
    }
    const payload = {};
    schema.fields.forEach((f) => {
      const v = values[f.k];
      payload[f.k] = f.type === 'number' ? (v === '' || v == null ? '' : num(v)) : v ?? '';
    });
    saveRecord(modal.ent, payload, modal.id);
  };

  return (
    <div className="modal-bg show" onMouseDown={(e) => e.target === e.currentTarget && closeForm()}>
      <div className="modal">
        <div className="modal-head">
          <h3>{modal.id ? '编辑' : '新建'}{schema.name}</h3>
          <button className="x" onClick={closeForm}>✕</button>
        </div>
        <div className="modal-body">
          {schema.fields.map((f, i) => (
            <Field
              key={f.k}
              field={f}
              value={values[f.k]}
              error={errors[f.k]}
              onChange={(v) => setValue(f.k, v)}
              inputRef={i === 0 ? firstRef : null}
              data={data}
            />
          ))}
        </div>
        <div className="modal-foot">
          <button className="btn" onClick={closeForm}>取消</button>
          <button className="btn primary" onClick={save}>保存</button>
        </div>
      </div>
    </div>
  );
}

/** 自研确认弹窗（内嵌环境会拦截原生 confirm） */
export function ConfirmDialog() {
  const { dialog, answerDialog } = useStore();
  if (!dialog) return null;
  return (
    <div className="modal-bg show">
      <div className="modal" style={{ width: 400 }}>
        <div className="modal-head">
          <h3>{dialog.title}</h3>
        </div>
        <div className="modal-body" style={{ gridTemplateColumns: '1fr', maxHeight: 'none' }}>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.65, color: '#3d4450' }}>{dialog.msg}</p>
        </div>
        <div className="modal-foot">
          <button className="btn" onClick={() => answerDialog(false)}>取消</button>
          <button className="btn danger" onClick={() => answerDialog(true)}>确定</button>
        </div>
      </div>
    </div>
  );
}
