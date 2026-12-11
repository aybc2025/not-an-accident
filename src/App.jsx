import { AppBar } from './components/layout/AppBar.jsx';
import { TabBar } from './components/layout/TabBar.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { UpdateBanner } from './components/layout/UpdateBanner.jsx';
import { Loading, ErrorState } from './components/common/States.jsx';
import { useData } from './hooks/useData.js';
import { useHashRoute } from './hooks/useHashRoute.js';
import { MapPage } from './pages/MapPage.jsx';
import { TimelinePage } from './pages/TimelinePage.jsx';
import { AnalysisPage } from './pages/AnalysisPage.jsx';
import { SolutionsPage } from './pages/SolutionsPage.jsx';
import { CorridorsPage } from './pages/CorridorsPage.jsx';
import { ActPage } from './pages/ActPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';

const PAGES = { map: MapPage, timeline: TimelinePage, data: AnalysisPage, solutions: SolutionsPage, corridors: CorridorsPage, act: ActPage, about: AboutPage };

export function App() {
  const data = useData();
  const route = useHashRoute();
  const Page = PAGES[route.page] ?? MapPage;
  const page = PAGES[route.page] ? route.page : 'map';
  return (
    <>
      <AppBar page={page} />
      {data.status === 'loading' && <Loading />}
      {data.status === 'error' && <ErrorState onRetry={data.retry} />}
      {data.status === 'ready' && <Page data={data} route={route} />}
      {data.status === 'ready' && page !== 'map' && <Footer meta={data.meta} />}
      <TabBar page={page} />
      <UpdateBanner />
    </>
  );
}
