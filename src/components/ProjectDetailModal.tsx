import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink, Mail, Share2, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { ImageWithFallback } from './ImageWithFallback';
import { trackEvent } from '../utils/analytics';

export type ExtendedProjectItem = ProjectItem & {
  doorTitle?: string;
  doorRoute?: string;
  doorNumber?: string;
};

interface ProjectDetailModalProps {
  project: ExtendedProjectItem | null;
  projectsList: ExtendedProjectItem[];
  onClose: () => void;
  onSelectProject: (p: ExtendedProjectItem) => void;
  onOpenContact?: () => void;
}

export function ProjectDetailModal({
  project,
  projectsList,
  onClose,
  onSelectProject,
  onOpenContact,
}: ProjectDetailModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [copied, setCopied] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [project?.id]);

  const currentIndex = project
    ? projectsList.findIndex((p) => p.id === project.id)
    : -1;

  const prevProject =
    currentIndex > 0 ? projectsList[currentIndex - 1] : projectsList[projectsList.length - 1];
  const nextProject =
    currentIndex < projectsList.length - 1 ? projectsList[currentIndex + 1] : projectsList[0];

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && prevProject) {
        onSelectProject(prevProject);
      } else if (e.key === 'ArrowRight' && nextProject) {
        onSelectProject(nextProject);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, prevProject, nextProject, onClose, onSelectProject]);

  const handleCopyShare = () => {
    if (!project) return;
    const shareText = `${project.title} (${project.year}) by Tafhimul Islam Tahabi — ${window.location.origin}${project.doorRoute ?? ''}`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    trackEvent('project_link_copied', { project: project.id });
    setTimeout(() => setCopied(false), 2000);
  };

  if (!project || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-project-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      >
        <motion.div
          initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#ededed]/10 bg-[#1c1a18]"
        >
          {/* Top action bar */}
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#ededed]/8 bg-[#1c1a18]/95 px-4 py-3 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#FF5A36] tabular-nums">
                {String((currentIndex >= 0 ? currentIndex : 0) + 1).padStart(2, '0')} /{' '}
                {String(projectsList.length).padStart(2, '0')}
              </span>
              {project.doorTitle && (
                <span className="rounded bg-[#141415] px-2 py-0.5 font-mono text-[10px] text-[#aaa398]">
                  {project.doorTitle}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Prev / Next buttons */}
              {projectsList.length > 1 && (
                <div className="mr-1 hidden items-center gap-1 sm:flex">
                  <button
                    type="button"
                    onClick={() => prevProject && onSelectProject(prevProject)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#ededed]/10 text-[#aaa398] transition-colors hover:border-[#ededed]/20 hover:text-[#ededed]"
                    title="Previous case study (Left Arrow)"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nextProject && onSelectProject(nextProject)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#ededed]/10 text-[#aaa398] transition-colors hover:border-[#ededed]/20 hover:text-[#ededed]"
                    title="Next case study (Right Arrow)"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex h-8 items-center gap-1.5 rounded border border-[#ededed]/10 px-2.5 text-xs text-[#aaa398] transition-colors hover:border-[#ededed]/20 hover:text-[#ededed]"
                title="Copy share info"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#4cc38a]" /> : <Share2 className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#ededed]/10 text-[#ededed] transition-colors hover:border-[#FF5A36] hover:text-[#FF5A36]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Modal Content */}
          <div className="p-4 sm:p-7">
            {(() => {
              const gallery =
                project.gallery && project.gallery.length > 0
                  ? project.gallery
                  : [{ src: project.image, alt: project.imageAlt }];
              const activeItem = gallery[activeMediaIndex] ?? gallery[0];
              const isVideo = activeItem.mediaType === 'video';
              const isContained = project.imageFit === 'contain';
              const isPaper = project.imageSurface === 'paper';

              return (
                <>
                  {/* Project Showcase Frame */}
                  <div
                    className={`relative w-full overflow-hidden rounded-lg ${
                      isPaper && !isVideo ? 'bg-[#F2EFE8]' : 'bg-[#141415]'
                    } ${
                      isContained || isVideo
                        ? 'h-[44vh] min-h-[280px] sm:h-[58vh]'
                        : 'aspect-[16/10] sm:aspect-[16/9]'
                    }`}
                  >
                    {isVideo ? (
                      <video
                        key={activeItem.src}
                        src={activeItem.src}
                        poster={activeItem.poster ?? project.image}
                        controls
                        playsInline
                        preload="metadata"
                        aria-label={activeItem.alt}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <ImageWithFallback
                        src={activeItem.src}
                        alt={activeItem.alt}
                        fallbackTitle={project.title}
                        className={`h-full w-full ${
                          isContained ? 'object-contain p-3 sm:p-6' : 'object-cover'
                        } ${project.imageScaleClass ?? ''}`}
                      />
                    )}
                  </div>

                  {/* Multi-variant artwork switcher when project contains multiple pieces */}
                  {gallery.length > 1 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {gallery.map((item, idx) => {
                        const selected = idx === activeMediaIndex;
                        return (
                          <button
                            key={item.src}
                            type="button"
                            onClick={() => setActiveMediaIndex(idx)}
                            className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                              selected
                                ? 'border-[#FF5A36] bg-[#FF5A36]/12 text-[#ededed]'
                                : 'border-[#ededed]/10 bg-[#141415] text-[#aaa398] hover:border-[#ededed]/22 hover:text-[#ededed]'
                            }`}
                          >
                            <span>{item.caption ?? `Piece ${String(idx + 1).padStart(2, '0')}`}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              );
            })()}

            {/* Details */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8a847a]">
                <span className="font-medium text-[#FF5A36]">{project.category}</span>
                <span>·</span>
                <span className="font-mono tabular-nums">{project.year}</span>
                <span>·</span>
                <span className="text-[#ededed]">{project.client}</span>
              </div>

              <h2
                id="modal-project-title"
                className="mt-2 font-display text-2xl font-medium tracking-tight text-[#ededed] sm:text-3xl"
              >
                {project.title}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#aaa398] sm:text-base">
                {project.summary}
              </p>

              {/* Deliverables pill matrix */}
              <div className="mt-5">
                <h3 className="text-xs font-mono text-[#8a847a]">Key Deliverables &amp; Artifacts</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {project.deliverables.map((d) => (
                    <span
                      key={d}
                      className="rounded border border-[#ededed]/8 bg-[#141415] px-2.5 py-1 text-xs text-[#ededed]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              {/* Outcome Box */}
              <div className="mt-5 rounded-lg border border-[#4cc38a]/20 bg-[#4cc38a]/5 p-3.5 text-xs sm:text-sm">
                <span className="font-medium text-[#4cc38a]">Impact &amp; Results: </span>
                <span className="text-[#ededed]">{project.outcome}</span>
              </div>

              {/* Optional EXIF specs */}
              {project.exif && (
                <div className="mt-4 rounded-lg border border-[#ededed]/8 bg-[#141415] p-3 font-mono text-xs text-[#8a847a]">
                  <span className="text-[#FF5A36]">EXIF / Capture Specs: </span>
                  {project.exif.camera} · {project.exif.lens} · {project.exif.settings} · {project.exif.location}
                </div>
              )}

              {/* Actions Footer */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#ededed]/8 pt-5">
                {onOpenContact && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenContact();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#FF5A36] px-4 py-2 text-xs font-medium text-[#141415] transition-colors hover:bg-[#FF7050] sm:text-sm"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Inquire about this work</span>
                  </button>
                )}

                {project.doorRoute && (
                  <a
                    href={project.doorRoute}
                    className="inline-flex items-center gap-1.5 text-xs text-[#aaa398] transition-colors hover:text-[#ededed] sm:text-sm"
                  >
                    <span>View all {project.doorTitle ?? 'door'} works</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
