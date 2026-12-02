import { useEffect, useRef } from 'react';
import { useStore } from './data/store.jsx';
import Topbar from './components/Topbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Toast from './components/Toast.jsx';
import { FormModal, ConfirmDialog } from './components/Modal.jsx';
import Overview from './pages/Overview.jsx';
import Samples from './pages/Samples.jsx';
import Shoots from './pages/Shoots.jsx';
import Contents from './pages/Contents.jsx';
import Reviews from './pages/Reviews.jsx';

const PAGES = {
  overview: Overview,
  samples: Samples,
  shoots: Shoots,
  contents: Contents,
  reviews: Reviews,
};

export default function App() {
  const { ui } = useStore();
  const headerRef = useRef(null);
  const Page = PAGES[ui.tab] || Overview;

  /* 顶栏高度写进 CSS 变量，吸顶导航据此避让 */
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const sync = () => {
      const h = el.offsetHeight;
      if (h) document.documentElement.style.setProperty('--topbar-h', `${h}px`);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    window.addEventListener('orientationchange', sync);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', sync);
    };
  }, []);

  return (
    <div className="app">
      <Topbar ref={headerRef} />
      <Sidebar />
      <main className="main">
        <Page />
      </main>

      <FormModal />
      <ConfirmDialog />
      <Toast />
    </div>
  );
}
