import { useCallback, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { PROFILE, SKILL_DOORS } from './data/portfolioData';
import { initAnalytics, trackPageView } from './utils/analytics';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { DoorDiveOverlay, type DoorDiveState } from './components/DoorDiveOverlay';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ContactModal } from './components/ContactModal';
import { ResumeModal } from './components/ResumeModal';
import { HomePage } from './pages/HomePage';
import { SkillPage } from './pages/SkillPage';
import { LegalPage } from './pages/LegalPage';

function getPageSeo(pathname: string): { title: string; description: string } {
  const matchedSkill = SKILL_DOORS.find((door) => door.route === pathname);
  if (matchedSkill) {
    return {
      title: `${matchedSkill.title} — ${PROFILE.name}`,
      description: `${matchedSkill.headline} Explore selected ${matchedSkill.navLabel.toLowerCase()} work by ${PROFILE.name}.`,
    };
  }
  if (pathname === '/legal') {
    return {
      title: `Privacy & Credits — ${PROFILE.name}`,
      description: `Privacy notice, analytics disclosure, and colophon for ${PROFILE.name}'s portfolio.`,
    };
  }
  return {
    title: `${PROFILE.name} — Graphic Designer, Video Editor & Applied Math Student`,
    description: `Portfolio of ${PROFILE.name} — Applied Mathematics undergraduate at the University of Dhaka exploring graphic design, video editing, and Linux server operations.`,
  };
}

function updateDocumentMeta(title: string, description: string, pathname: string): void {
  document.title = title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.content = content;
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);

  const canonicalUrl = `${window.location.origin}${pathname}`;
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [contactOpen, setContactOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [divingDoor, setDivingDoor] = useState<DoorDiveState | null>(null);

  const handleDiveNavigate = useCallback(
    (route: string) => {
      navigate(route);
    },
    [navigate]
  );

  const handleDiveComplete = useCallback(() => {
    setDivingDoor(null);
  }, []);

  const [preloaderVisible, setPreloaderVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return false;
    }
    try {
      return window.sessionStorage.getItem('portfolio_entered') !== '1';
    } catch {
      return true;
    }
  });

  // Initialize Google Analytics 4 once
  useEffect(() => {
    initAnalytics();
  }, []);

  // Track route changes in Google Analytics, update SEO tags, and reset scroll on new path
  useEffect(() => {
    const seo = getPageSeo(location.pathname);
    updateDocumentMeta(seo.title, seo.description, location.pathname);
    trackPageView(`${location.pathname}${location.search}`, seo.title);

    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.search, location.hash]);

  const handlePreloaderEnter = () => {
    try {
      window.sessionStorage.setItem('portfolio_entered', '1');
    } catch {
      // Ignore storage errors in restricted iframes
    }
    setPreloaderVisible(false);
  };

  return (
    <div className="relative isolate min-h-screen bg-[#141415] text-[#ededed]">
      {/* Skip to content link for keyboard users */}
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      {/* Hardware-accelerated contextual action cursor */}
      <CustomCursor />

      {/* Full-screen 3D dive-into-doorway transition */}
      <DoorDiveOverlay
        diveState={divingDoor}
        onNavigate={handleDiveNavigate}
        onComplete={handleDiveComplete}
      />

      {/* Full-screen Preloader */}
      <Preloader visible={preloaderVisible} onEnter={handlePreloaderEnter} />

      {/* Persistent Header */}
      <Header
        onOpenContact={() => setContactOpen(true)}
        onOpenResume={() => setResumeOpen(true)}
      />

      {/* Page Content with animated route transitions */}
      <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={
              prefersReducedMotion
                ? false
                : divingDoor
                ? { opacity: 0.75, scale: 0.97, y: 10 }
                : { opacity: 0, y: 10 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? undefined
                : divingDoor
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, y: -8 }
            }
            transition={{
              duration: divingDoor ? 0.32 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Routes location={location}>
              <Route
                path="/"
                element={
                  <HomePage
                    onOpenContact={() => setContactOpen(true)}
                    onOpenResume={() => setResumeOpen(true)}
                    onDiveDoor={setDivingDoor}
                    divingSlug={divingDoor?.door.slug ?? null}
                  />
                }
              />
              {SKILL_DOORS.map((door) => (
                <Route
                  key={door.slug}
                  path={door.route}
                  element={
                    <SkillPage
                      skill={door}
                      onOpenContact={() => setContactOpen(true)}
                    />
                  }
                />
              ))}
              <Route
                path="/legal"
                element={<LegalPage onOpenContact={() => setContactOpen(true)} />}
              />
              <Route path="/ui-ux-designer" element={<Navigate to="/" replace />} />
              <Route path="/web-developer" element={<Navigate to="/linux-systems" replace />} />
              <Route path="/app-developer" element={<Navigate to="/applied-math" replace />} />
              <Route path="/photographer" element={<Navigate to="/video-editor" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Footer */}
      <div className="relative z-10">
        <Footer
          onOpenContact={() => setContactOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />
      </div>

      {/* 5-step Contact Modal */}
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />

      {/* Interactive Curriculum Vitae / Resume Modal */}
      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        onOpenContact={() => {
          setResumeOpen(false);
          setContactOpen(true);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  );
}
