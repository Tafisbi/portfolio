import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { Hero } from '../components/Hero';
import { SkillsWall } from '../components/SkillsWall';
import { ProjectsExplorer } from '../components/ProjectsExplorer';
import { LogicDesignLab } from '../components/LogicDesignLab';
import { StoryTimeline } from '../components/StoryTimeline';
import { CtaBlock } from '../components/CtaBlock';

import type { DoorDiveState } from '../components/DoorDiveOverlay';

interface HomePageProps {
  onOpenContact: () => void;
  onOpenResume?: () => void;
  onDiveDoor?: (state: DoorDiveState) => void;
  divingSlug?: string | null;
}

export function HomePage({
  onOpenContact,
  onOpenResume,
  onDiveDoor,
  divingSlug,
}: HomePageProps) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!location.hash) return;
    const targetId = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(targetId);
      target?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [location.hash, prefersReducedMotion]);

  return (
    <>
      <Hero onOpenContact={onOpenContact} onOpenResume={onOpenResume} />
      <SkillsWall onDiveDoor={onDiveDoor} divingSlug={divingSlug} />
      <ProjectsExplorer onOpenContact={onOpenContact} />
      <LogicDesignLab />
      <StoryTimeline />
      <CtaBlock onOpenContact={onOpenContact} />
    </>
  );
}
