import { ReadingLanguageProvider } from './hooks/useReadingLanguage';
import { GlobalShell } from './components/layout';
import { HomePage } from './pages/HomePage';
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities';
import { usePreloadAssets } from './hooks/usePreloadAssets';

function PortfolioApp() {
  const { isMobile } = useDeviceCapabilities();
  const { loadingDone, progress, siteData } = usePreloadAssets();
  return (
    <GlobalShell
      progress={progress}
      loadingDone={loadingDone}
      isMobile={isMobile}
    >
      {(awake, replay) => (
        <HomePage siteData={siteData} isHeroAwake={awake} onReplay={replay} />
      )}
    </GlobalShell>
  );
}

export default function App() {
  return <ReadingLanguageProvider><PortfolioApp /></ReadingLanguageProvider>;
}

