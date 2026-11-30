import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { SKILL_DOORS } from '../data/portfolioData';
import { ImageWithFallback } from './ImageWithFallback';
import { ProjectDetailModal, type ExtendedProjectItem } from './ProjectDetailModal';
import { trackEvent } from '../utils/analytics';

interface ProjectsExplorerProps {
  onOpenContact: () => void;
}

export function ProjectsExplorer({ onOpenContact }: ProjectsExplorerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeModalProject, setActiveModalProject] = useState<ExtendedProjectItem | null>(null);

  // Flatten all projects with their door metadata
  const allProjects: ExtendedProjectItem[] = useMemo(() => {
    return SKILL_DOORS.flatMap((door) =>
      door.projects.map((p) => ({
        ...p,
        doorTitle: door.title,
        doorRoute: door.route,
        doorNumber: door.number,
      }))
    );
  }, []);

  const categories = useMemo(() => {
    return [
      { id: 'all', label: 'All Works', count: allProjects.length },
      ...SKILL_DOORS.map((door) => ({
        id: door.slug,
        label: door.navLabel,
        count: door.projects.length,
      })),
    ];
  }, [allProjects]);

  // Filtered projects based on search query and category
  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        SKILL_DOORS.find((d) => d.slug === selectedCategory)?.projects.some(
          (p) => p.id === project.id
        );

      if (!matchesCategory) return false;
      if (!query) return true;

      const searchableText = `${project.title} ${project.client} ${project.category} ${project.summary} ${project.deliverables.join(' ')} ${project.outcome} ${project.year}`.toLowerCase();
      return searchableText.includes(query);
    });
  }, [allProjects, searchQuery, selectedCategory]);

  return (
    <section
      id="all-projects-explorer"
      aria-labelledby="explorer-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="explorer-heading"
              className="font-display text-2xl font-medium tracking-tight text-[#ededed] sm:text-4xl"
            >
              Selected Work &amp; Case Studies
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#aaa398] sm:text-base">
              Index of {allProjects.length} case studies across brand identity,
              digital video production, Linux server automation, and applied mathematics.
            </p>
          </div>

          <div className="text-right font-mono text-xs text-[#8a847a] tabular-nums">
            <span>Showing </span>
            <span className="font-medium text-[#ededed]">{filteredProjects.length}</span>
            <span> of {allProjects.length} case studies</span>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  trackEvent('project_category_filtered', { category: cat.id });
                }}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#FF5A36] text-[#141415]'
                    : 'border border-[#ededed]/8 bg-[#1c1a18] text-[#aaa398] hover:border-[#ededed]/16 hover:text-[#ededed]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`rounded px-1.5 py-0.2 text-[10px] font-mono ${
                    selectedCategory === cat.id ? 'bg-[#141415]/20 text-[#141415]' : 'bg-[#141415] text-[#8a847a]'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a847a]" aria-hidden="true" />
            <input
              type="text"
              aria-label="Filter case studies by tool, client, or keyword"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by tool, client, keyword..."
              className="h-9 w-full rounded-md border border-[#ededed]/8 bg-[#1c1a18] pr-8 pl-8 text-xs text-[#ededed] placeholder-[#8a847a] transition-colors focus:border-[#FF5A36] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8a847a] hover:text-[#ededed]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-[#ededed]/10 p-12 text-center">
            <p className="text-sm text-[#aaa398]">No case studies match &ldquo;{searchQuery}&rdquo;.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-3 text-xs font-medium text-[#FF5A36] hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div
            className={`mt-8 grid gap-4 sm:gap-6 md:grid-cols-2 ${
              filteredProjects.length === 4 || filteredProjects.length === 2
                ? 'lg:grid-cols-2'
                : 'lg:grid-cols-3'
            }`}
          >
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.25,
                  delay: prefersReducedMotion ? 0 : (idx % 6) * 0.03,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#ededed]/8 bg-[#1c1a18] transition-colors duration-150 hover:border-[#ededed]/18 hover:bg-[#201e1b]"
              >
                <button
                  type="button"
                  data-cursor-label="Inspect"
                  onClick={() => {
                    setActiveModalProject(project);
                    trackEvent('explorer_project_opened', { project: project.id });
                  }}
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
                        className="absolute inset-0 bg-gradient-to-t from-[#141415]/80 via-transparent to-transparent"
                      />
                    )}

                    {/* Door Badge */}
                    {project.doorTitle && (
                      <span className="absolute top-3 left-3 rounded bg-[#141415]/90 px-2 py-0.5 font-mono text-[10px] text-[#ededed]">
                        {project.doorNumber} · {project.doorTitle}
                      </span>
                    )}
                    {project.gallery && project.gallery.length > 1 && (
                      <span className="absolute top-3 right-3 rounded bg-[#141415]/90 px-2 py-0.5 font-mono text-[10px] text-[#ededed]">
                        {project.gallery.length} pieces
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-[#8a847a]">
                        <span className="font-medium text-[#aaa398]">{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{project.year}</span>
                      </div>

                      <h3 className="mt-1.5 font-display text-base font-medium tracking-tight text-[#ededed] transition-colors group-hover:text-[#FF5A36] sm:text-lg">
                        {project.title}
                      </h3>

                      <p className="mt-1.5 text-xs leading-relaxed text-[#aaa398] line-clamp-2">
                        {project.summary}
                      </p>

                      {/* Deliverables tags */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.deliverables.slice(0, 2).map((d) => (
                          <span
                            key={d}
                            className="rounded border border-[#ededed]/6 bg-[#141415] px-2 py-0.5 text-[10px] text-[#aaa398]"
                          >
                            {d}
                          </span>
                        ))}
                        {project.deliverables.length > 2 && (
                          <span className="rounded border border-[#ededed]/6 bg-[#141415] px-1.5 py-0.5 text-[10px] text-[#8a847a]">
                            +{project.deliverables.length - 2}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#ededed]/8 pt-3 text-xs">
                      <span className="truncate text-[#8a847a] max-w-[180px]">{project.client}</span>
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
        )}

        {/* Modal */}
        <ProjectDetailModal
          project={activeModalProject}
          projectsList={filteredProjects}
          onClose={() => setActiveModalProject(null)}
          onSelectProject={(p) => setActiveModalProject(p)}
          onOpenContact={onOpenContact}
        />
      </div>
    </section>
  );
}
