import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  SKILL_DOORS,
  type ProjectItem,
  type SkillDoor,
} from '../data/portfolioData';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { CtaBlock } from '../components/CtaBlock';
import { ProjectDetailModal, type ExtendedProjectItem } from '../components/ProjectDetailModal';
import { trackEvent } from '../utils/analytics';

interface SkillPageProps {
  skill: SkillDoor;
  onOpenContact: () => void;
}

export function SkillPage({ skill, onOpenContact }: SkillPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const currentIdx = SKILL_DOORS.findIndex((item) => item.slug === skill.slug);
  const nextDoor = SKILL_DOORS[(currentIdx + 1) % SKILL_DOORS.length];

  useEffect(() => {
    setSelectedProject(null);
  }, [skill.slug]);

  return (
    <div>
      {/* Skill Hero */}
      <section className="mx-auto max-w-[1380px] px-4 pt-6 pb-10 sm:px-8 sm:pt-14 sm:pb-16 lg:px-12 lg:pb-24">
        <Link
          to="/#skills-wall"
          className="inline-flex min-h-[40px] items-center gap-2 text-xs text-[#aaa398] transition-colors hover:text-[#FF5A36] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all doors</span>
        </Link>

        <div className="mt-4 grid items-end gap-7 sm:mt-8 sm:gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] text-[#FF5A36] tabular-nums sm:text-xs">
              Door {skill.number} · {skill.shortRole}
            </p>
            <h1 className="mt-2 font-display text-[2rem] leading-[1.08] font-medium tracking-tight text-[#ededed] sm:mt-3 sm:text-[clamp(2.4rem,5vw,4.5rem)] sm:leading-[1.05]">
              {skill.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#ededed]/90 sm:mt-5 sm:text-lg">
              {skill.headline}
            </p>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#aaa398] sm:mt-4 sm:text-base">
              {skill.lead}
            </p>
          </div>

          <div className="pt-5 sm:pt-6 lg:col-span-4 lg:pt-0 lg:pl-8">
            <h2 className="text-xs font-medium text-[#aaa398]">
              Core capabilities
            </h2>
            <ul className="mt-3 space-y-2 text-[13px] text-[#ededed] sm:mt-3.5 sm:space-y-2.5 sm:text-sm">
              {skill.capabilities.map((capability, idx) => (
                <li key={capability} className="flex items-baseline gap-2.5 sm:gap-3">
                  <span className="font-mono text-[11px] text-[#FF5A36] tabular-nums sm:text-xs">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Project Grid */}
      <section
        aria-labelledby="projects-heading"
        className="py-11 sm:py-24"
      >
        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3 sm:gap-4">
            <h2
              id="projects-heading"
              className="font-display text-xl font-medium tracking-tight text-[#ededed] sm:text-3xl"
            >
              Selected projects
            </h2>
            <span className="font-mono text-[11px] text-[#aaa398] tabular-nums sm:text-xs">
              {String(skill.projects.length).padStart(2, '0')} case studies
            </span>
          </div>

          <div
            className={`mt-6 grid gap-5 sm:mt-10 sm:gap-8 md:grid-cols-2 ${
              skill.projects.length === 4 || skill.projects.length === 2
                ? 'lg:grid-cols-2'
                : 'lg:grid-cols-3'
            }`}
          >
            {skill.projects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReducedMotion ? 0 : idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#ededed]/10 bg-[#1c1a18] transition-colors hover:border-[#ededed]/22 sm:rounded-2xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProject(project);
                    trackEvent('project_opened', {
                      skill: skill.slug,
                      project: project.id,
                    });
                  }}
                  data-cursor-label="View"
                  className="flex flex-1 flex-col text-left focus-visible:outline-none"
                >
                  <div
                    className={`relative aspect-[16/10] w-full overflow-hidden sm:aspect-[4/3] ${
                      project.imageSurface === 'paper' ? 'bg-[#F2EFE8]' : 'bg-[#141415]'
                    }`}
                  >
                    <ImageWithFallback
                      src={project.image}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      className={`h-full w-full ${
                        project.imageFit === 'contain'
                          ? 'object-contain p-3 sm:p-4'
                          : 'object-cover'
                      } ${project.imageScaleClass ?? ''}`}
                    />
                    {project.imageFit !== 'contain' && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#141415]/60 via-transparent to-transparent"
                      />
                    )}
                    {project.gallery &&
                      (project.gallery.length > 1 ||
                        project.gallery.some((item) => item.mediaType === 'video')) && (
                      <span className="absolute top-3 right-3 rounded bg-[#141415]/88 px-2 py-0.5 font-mono text-[10px] text-[#ededed]">
                        {project.gallery.some((item) => item.mediaType === 'video')
                          ? project.gallery.length > 1
                            ? `Video · ${project.gallery.length} items`
                            : 'Video'
                          : `${project.gallery.length} pieces`}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-[#aaa398] sm:text-xs">
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{project.year}</span>
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-medium tracking-tight text-[#ededed] transition-colors group-hover:text-[#FF5A36] sm:mt-2.5 sm:text-xl">
                        {project.title}
                      </h3>

                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#aaa398] sm:mt-2 sm:text-sm">
                        {project.summary}
                      </p>

                      {project.exif && (
                        <p className="mt-2.5 font-mono text-[11px] text-[#ededed]/70 tabular-nums sm:mt-3 sm:text-xs">
                          {project.exif.camera} · {project.exif.lens} · {project.exif.settings}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#ededed]/8 pt-3 text-xs sm:mt-6 sm:pt-4">
                      <span className="text-[#aaa398]">{project.client}</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#ededed] transition-colors group-hover:text-[#FF5A36]">
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              </motion.article>
            ))}
          </div>

          {/* Next Door Navigation */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 pt-6 sm:mt-14 sm:gap-4 sm:pt-8">
            <span className="text-xs text-[#aaa398] sm:text-sm">
              Continue exploring the wall
            </span>
            <Link
              to={nextDoor.route}
              className="group inline-flex min-h-[44px] items-center gap-2.5 font-display text-lg font-medium tracking-tight text-[#ededed] transition-colors hover:text-[#FF5A36] sm:gap-3 sm:text-xl"
            >
              <span className="font-mono text-[11px] font-normal text-[#aaa398] tabular-nums sm:text-xs">
                Door {nextDoor.number}
              </span>
              <span>{nextDoor.title}</span>
              <ArrowRight
                className="h-4 w-4 transition-colors group-hover:text-[#FF5A36] sm:h-5 sm:w-5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>

      <CtaBlock onOpenContact={onOpenContact} secondaryLabel="Back to all doors" />

      {/* Fullscreen Lightbox / Project Detail Modal with cycling navigation */}
      <ProjectDetailModal
        project={selectedProject ? { ...selectedProject, doorTitle: skill.title, doorRoute: skill.route, doorNumber: skill.number } : null}
        projectsList={skill.projects.map((p) => ({ ...p, doorTitle: skill.title, doorRoute: skill.route, doorNumber: skill.number }))}
        onClose={() => setSelectedProject(null)}
        onSelectProject={(p) => setSelectedProject(p)}
        onOpenContact={onOpenContact}
      />
    </div>
  );
}
