import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { COLL, DONE_SHOOT, isOverdueDue, isLateShoot, isLateContent } from './schema.js';
import { seedData } from './seed.js';
import { TODAY, uid } from '../lib/utils.js';
import { useMediaQuery } from '../lib/useMediaQuery.js';

const LS_KEY = 'creator_workbench_v2';

const VALID_TABS = ['overview', 'samples', 'shoots', 'contents', 'reviews'];

/** 支持 ?tab=samples 这样的直达链接，方便收藏某个页面 */
const initialTab = () => {
  const t = new URLSearchParams(window.location.search).get('tab');
  return VALID_TABS.includes(t) ? t : 'overview';
};

const emptyUi = () => ({
  tab: initialTab(),
  shootView: 'board',
  q: { sample: '', shoot: '' },
  f: { sample: '全部', shoot: '全部' },
  cal: { y: new Date().getFullYear(), m: new Date().getMonth() },
});

function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && ['samples', 'shoots', 'contents', 'reviews'].every((k) => Array.isArray(d[k]))) return d;
    }
  } catch (err) {
    /* 数据损坏就退回示例数据 */
  }
  return seedData();
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [data, setData] = useState(loadData);
  const [ui, setUi] = useState(emptyUi);
  const [modal, setModal] = useState(null); // { ent, id } | null
  const [dialog, setDialog] = useState(null); // { title, msg, resolve }
  const [toast, setToast] = useState(null); // { id, msg }
  const toastTimer = useRef(null);
  const narrow = useMediaQuery('(max-width: 820px)');

  /* 数据落盘 */
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    } catch (err) {
      setToast({ id: Date.now(), msg: '本地存储写入失败，可能是无痕模式' });
    }
  }, [data]);

  const showToast = useCallback((msg) => {
    setToast({ id: Date.now(), msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  /** 自研确认框（内嵌环境会拦截原生 confirm） */
  const confirm = useCallback(
    (msg, title = '确认操作') =>
      new Promise((resolve) => setDialog({ msg, title, resolve })),
    []
  );
  const answerDialog = (ok) => {
    setDialog((d) => {
      d?.resolve?.(ok);
      return null;
    });
  };

  const openForm = useCallback((ent, id = null) => setModal({ ent, id }), []);
  const closeForm = useCallback(() => setModal(null), []);

  /** 改状态：改数据 + 业务联动 + 筛选兜底，统一入口 */
  const applyStatus = useCallback(
    (ent, id, val) => {
      const rec = (data[COLL[ent]] || []).find((x) => x.id === id);
      if (!rec) return;
      const from = rec.status || '未设置';
      if (from === val) {
        showToast(`已经是「${val}」了`);
        return;
      }

      const next = {
        samples: [...data.samples],
        shoots: [...data.shoots],
        contents: [...data.contents],
        reviews: [...data.reviews],
      };
      const notes = [];
      const i = next[COLL[ent]].findIndex((x) => x.id === id);
      next[COLL[ent]][i] = { ...rec, status: val };

      /* 拍摄任务推进时联动样品状态 */
      if (ent === 'shoot') {
        const target = next[COLL[ent]][i];
        if (val === '已完成' && !target.doneAt) {
          target.doneAt = TODAY;
          notes.push('已补记完成日期');
        }
        if (target.sampleId) {
          const si = next.samples.findIndex((x) => x.id === target.sampleId);
          const sample = si > -1 ? next.samples[si] : null;
          const link = (status, note) => {
            next.samples[si] = { ...sample, status };
            notes.push(`样品「${sample.code}」同步为${note}`);
          };
          if (val === '已完成' && sample && ['拍摄中', '已收待拍'].includes(sample.status)) link('已拍待寄回', '已拍待寄回');
          if (val === '拍摄中' && sample && sample.status === '已收待拍') link('拍摄中', '拍摄中');
        }
      }

      /* 内容置为已发布时补记发布日期 */
      if (ent === 'content' && val === '已发布' && !rec.pubDate) {
        next[COLL[ent]][i].pubDate = TODAY;
        notes.push('已补记发布日');
      }

      setData(next);

      /* 当前筛选若不包含新状态，自动切回「全部」，避免记录“消失” */
      if ((ent === 'sample' || ent === 'shoot') && ui.f[ent] !== '全部' && ui.f[ent] !== val) {
        setUi((u) => ({ ...u, f: { ...u.f, [ent]: '全部' } }));
        notes.push('筛选已切回「全部」');
      }

      showToast(`「${from}」→「${val}」${notes.length ? ' · ' + notes.join('，') : ''}`);
    },
    [data, showToast, ui.f]
  );

  const saveRecord = useCallback(
    (ent, values, id) => {
      const col = COLL[ent];
      setData((prev) => {
        const arr = [...prev[col]];
        if (id) {
          const i = arr.findIndex((x) => x.id === id);
          if (i > -1) arr[i] = { ...arr[i], ...values };
        } else {
          arr.push({ id: uid(ent[0]), ...values });
        }
        return { ...prev, [col]: arr };
      });
      setModal(null);
      showToast('已保存');
    },
    [showToast]
  );

  const removeRecord = useCallback(
    async (ent, id) => {
      const label = { sample: '这件样品', shoot: '这个拍摄任务', content: '这条内容', review: '这条复盘记录' }[ent];
      const ok = await confirm(`确定删除${label}？删除后不可恢复。`, '删除确认');
      if (!ok) return;
      const col = COLL[ent];
      setData((prev) => ({ ...prev, [col]: prev[col].filter((x) => x.id !== id) }));
      showToast('已删除');
    },
    [confirm, showToast]
  );

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `带货工作台备份_${TODAY}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('已导出备份文件');
  }, [data, showToast]);

  const importData = useCallback(
    async (file) => {
      if (!file) return;
      try {
        const text = await file.text();
        const d = JSON.parse(text);
        if (!d || !['samples', 'shoots', 'contents', 'reviews'].every((k) => Array.isArray(d[k]))) {
          throw new Error('文件格式不对');
        }
        const ok = await confirm('导入会覆盖当前数据，确定继续？', '导入备份');
        if (!ok) return;
        setData(d);
        showToast('导入成功');
      } catch (err) {
        showToast(`导入失败：${err.message}`);
      }
    },
    [confirm, showToast]
  );

  const resetData = useCallback(async () => {
    const ok = await confirm('恢复示例数据会覆盖当前所有记录，确定继续？', '恢复示例数据');
    if (!ok) return;
    setData(seedData());
    showToast('已恢复示例数据');
  }, [confirm, showToast]);

  /* ===== UI 状态 ===== */
  const setTab = useCallback((tab) => {
    setUi((u) => ({ ...u, tab }));
    window.scrollTo({ top: 0 });
  }, []);
  const setShootView = useCallback((v) => setUi((u) => ({ ...u, shootView: v })), []);
  const setQuery = useCallback((key, v) => setUi((u) => ({ ...u, q: { ...u.q, [key]: v } })), []);
  const setFilter = useCallback((key, v) => setUi((u) => ({ ...u, f: { ...u.f, [key]: v } })), []);
  const moveMonth = useCallback((delta) => {
    setUi((u) => {
      let m = u.cal.m + delta;
      let y = u.cal.y;
      if (m < 0) { m = 11; y -= 1; }
      if (m > 11) { m = 0; y += 1; }
      return { ...u, cal: { y, m } };
    });
  }, []);
  const goThisMonth = useCallback(() => {
    setUi((u) => ({ ...u, cal: { y: new Date().getFullYear(), m: new Date().getMonth() } }));
  }, []);

  /* ===== 汇总数字 ===== */
  const counts = {
    overview: data.samples.filter(isOverdueDue).length,
    samples: data.samples.length,
    shoots: data.shoots.filter((t) => !DONE_SHOOT.includes(t.status)).length,
    contents: data.contents.filter((c) => c.status === '待发布').length,
    reviews: data.reviews.length,
  };
  const dangerCount =
    data.samples.filter(isOverdueDue).length +
    data.shoots.filter(isLateShoot).length +
    data.contents.filter(isLateContent).length;

  const value = {
    data,
    ui,
    counts,
    dangerCount,
    toast,
    modal,
    dialog,
    isNarrowMode: narrow,
    // actions
    setTab,
    setShootView,
    setQuery,
    setFilter,
    moveMonth,
    goThisMonth,
    applyStatus,
    saveRecord,
    removeRecord,
    openForm,
    closeForm,
    answerDialog,
    exportData,
    importData,
    resetData,
    showToast,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore 必须在 StoreProvider 内使用');
  return ctx;
}
