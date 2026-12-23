"use client";

import React, { useState } from "react";
import Image from "next/image";
import { projects, Project } from "@/data/projects";
import ProjectCard from "@/components/ProjectCard";
import VideoLightbox from "@/components/VideoLightbox";
import Shape, { ShapeColor, ShapeType } from "@/components/Shape";

type FilterType = "ALL" | "SHORT FORM" | "LONG FORM" | "AI SHORT FORM";

const STICKER_PALETTE: { type: ShapeType; fill: ShapeColor }[] = [
  { type: "starburst", fill: "lavender" },
  { type: "octagon", fill: "yellow" },
  { type: "scallop", fill: "amber" },
  { type: "flower", fill: "peach" },
  { type: "blob", fill: "sky" },
];

export default function WorkDone() {
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // 4 Featured projects
  const featuredProjects = projects.filter((p) => p.featured);

  // Non-featured projects for the grid
  const gridProjects = projects.filter((p) => !p.featured);

  // Filtered grid projects
  const filteredGrid = gridProjects.filter((p) => {
    if (filter === "SHORT FORM") return p.format === "short";
    if (filter === "LONG FORM") return p.format === "long";
    if (filter === "AI SHORT FORM") return p.collection === "ai";
    return true;
  });

  // At most 12 reels in the grid; rest behind "More projects"
  const visibleGridProjects = showAllProjects
    ? filteredGrid
    : filteredGrid.slice(0, 12);

  const hasMore = filteredGrid.length > 12;

  return (
    <>
      <section
        id="work"
        className="relative w-full bg-white text-black py-24 md:py-36 px-6 md:px-12 select-none border-b border-black overflow-hidden"
      >
        {/* Sticky Centred "WORK DONE" Title that cards scroll over */}
        <div className="sticky top-20 z-0 flex flex-col items-center justify-center text-center mb-12 pointer-events-none will-change-transform [transform:translateZ(0)]">
          <span className="px-5 py-1.5 rounded-full border border-black text-xs font-bold uppercase tracking-widest text-black mb-4 bg-white">
            Selected Works
          </span>
          <h2 className="text-6xl sm:text-8xl md:text-9xl lg:text-[140px] font-black uppercase tracking-tighter text-black opacity-15 leading-none">
            WORK DONE
          </h2>
        </div>

        {/* Content Container (z-10 to scroll over sticky title) */}
        <div className="relative z-10 max-w-[1200px] mx-auto space-y-24">
          {/* SECTION 1: 4 Featured Stacked Full-Width Cards */}
          <div className="space-y-12">
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">
                {`// FEATURED EDITS (${String(featuredProjects.length).padStart(2, "0")})`}
              </span>
              <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-500">
                FULL-BLEED SELECTION
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {featuredProjects.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpen={setSelectedProject}
                  index={idx}
                />
              ))}
            </div>
          </div>

          {/* SECTION 2: Filter Pills + Grid */}
          <div className="pt-12 border-t-2 border-black">
            {/* Header + Filter Pills */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12">
              <div>
                <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight">
                  Archive & Explorations
                </h3>
                <p className="text-sm font-medium text-neutral-500 mt-1">
                  Categorized by format and kinetic style
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 p-1.5 rounded-full border border-black bg-neutral-100">
                {(["ALL", "SHORT FORM", "LONG FORM", "AI SHORT FORM"] as FilterType[]).map((tab) => {
                  const isActive = filter === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      className={`px-5 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all duration-200 ${
                        isActive
                          ? "bg-black text-white shadow"
                          : "text-black hover:bg-neutral-200"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>


            {/* Dynamic Grid Layout */}
            {/* If filter is LONG FORM: 2 columns at 16:9 */}
            {filter === "LONG FORM" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {visibleGridProjects.map((project, idx) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpen={setSelectedProject}
                    index={idx}
                  />
                ))}
              </div>
            )}

            {/* If filter is SHORT FORM: 3 columns at 9:16 */}
            {filter === "SHORT FORM" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {visibleGridProjects.map((project, idx) => {
                  const sticker = STICKER_PALETTE[idx % STICKER_PALETTE.length];
                  return (
                    <article
                      key={project.id}
                      onClick={() => setSelectedProject(project)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedProject(project);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Play ${project.title}`}
                      className="group/card flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-white transition-all duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow"
                    >
                      {/* 9:16 Vertical Reel Frame */}
                      <div className="group/media relative w-full aspect-[9/16] overflow-hidden bg-neutral-900">
                        <Image
                          src={project.poster}
                          alt={project.title}
                          fill
                          unoptimized={project.poster.startsWith("http")}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover/media:scale-105 motion-reduce:transition-none"
                        />

                        {/* Play button overlay */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-300 ease-out group-hover/media:opacity-100 group-focus-visible/card:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
                        >
                          <div className="flex h-14 w-14 scale-90 items-center justify-center rounded-full bg-white pl-0.5 font-bold text-black shadow-lg transition-transform duration-300 ease-out group-hover/media:scale-100 group-focus-visible/card:scale-100 [@media(hover:none)]:scale-100 motion-reduce:transition-none">
                            ▶
                          </div>
                        </div>

                        {/* Top badge */}
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black text-white">
                            Short Form
                          </span>
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-5 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-extrabold text-base tracking-tight uppercase group-hover/card:text-black">
                            {project.title}
                          </h4>
                          <Shape
                            type={sticker.type}
                            fill={sticker.fill}
                            size={22}
                            spin={false}
                            pop={false}
                          />
                        </div>
                        <p className="text-xs text-neutral-500 font-medium">
                          {project.category}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* If filter is ALL: Mixed responsive presentation */}
            {filter === "ALL" && (
              <div className="space-y-12">
                {/* Long Form subset (2 columns 16:9) */}
                {visibleGridProjects.some((p) => p.format === "long") && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-neutral-500 mb-6">
                      Long-Form Projects
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {visibleGridProjects
                        .filter((p) => p.format === "long")
                        .map((project, idx) => (
                          <ProjectCard
                            key={project.id}
                            project={project}
                            onOpen={setSelectedProject}
                            index={idx}
                          />
                        ))}
                    </div>
                  </div>
                )}

                {/* Short Form subset (3 columns 9:16) */}
                {visibleGridProjects.some((p) => p.format === "short") && (
                  <div className="pt-8">
                    <h4 className="text-xs font-black uppercase tracking-widest text-neutral-500 mb-6">
                      Short-Form / Reels (9:16)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                      {visibleGridProjects
                        .filter((p) => p.format === "short")
                        .map((project, idx) => {
                          const sticker = STICKER_PALETTE[idx % STICKER_PALETTE.length];
                          return (
                            <article
                              key={project.id}
                              onClick={() => setSelectedProject(project)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  setSelectedProject(project);
                                }
                              }}
                              role="button"
                              tabIndex={0}
                              aria-label={`Play ${project.title}`}
                              className="group/card flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-white transition-all duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow"
                            >
                              <div className="group/media relative w-full aspect-[9/16] overflow-hidden bg-neutral-900">
                                <Image
                                  src={project.poster}
                                  alt={project.title}
                                  fill
                                  unoptimized={project.poster.startsWith("http")}
                                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                  className="object-cover transition-transform duration-700 ease-out group-hover/media:scale-105 motion-reduce:transition-none"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-300 ease-out group-hover/media:opacity-100 group-focus-visible/card:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
                                >
                                  <div className="flex h-14 w-14 scale-90 items-center justify-center rounded-full bg-white pl-0.5 font-bold text-black shadow-lg transition-transform duration-300 ease-out group-hover/media:scale-100 group-focus-visible/card:scale-100 [@media(hover:none)]:scale-100 motion-reduce:transition-none">
                                    ▶
                                  </div>
                                </div>
                                <div className="absolute top-4 left-4">
                                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black text-white">
                                    Reel
                                  </span>
                                </div>
                              </div>

                              <div className="p-5 flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="font-extrabold text-base tracking-tight uppercase group-hover/card:text-black">
                                    {project.title}
                                  </h4>
                                  <Shape
                                    type={sticker.type}
                                    fill={sticker.fill}
                                    size={22}
                                    spin={false}
                                    pop={false}
                                  />
                                </div>
                                <p className="text-xs text-neutral-500 font-medium">
                                  {project.category}
                                </p>
                              </div>
                            </article>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* More Projects Button */}
            {hasMore && (
              <div className="flex justify-center mt-16">
                <button
                  onClick={() => setShowAllProjects(!showAllProjects)}
                  className="px-8 py-4 rounded-full border-2 border-black bg-black text-white text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition-colors flex items-center gap-3 shadow-md"
                >
                  <span>{showAllProjects ? "Show Less" : "More projects"}</span>
                  <span className="text-sm">{showAllProjects ? "↑" : "↓"}</span>
                </button>
              </div>
            )}

            {filter === "ALL" || filter === "AI SHORT FORM" ? (
              <div className="mt-24 border-t-2 border-black pt-16">
                <div className="mb-10">
                  <span className="text-xs font-black uppercase tracking-widest text-neutral-500">AI Creative Case Study</span>
                  <h3 className="text-4xl md:text-6xl font-black uppercase tracking-tight mt-3">From Prompt to Motion</h3>
                  <p className="max-w-3xl mt-4 text-neutral-600 leading-relaxed">
                    Exploring the intersection of artificial intelligence, visual storytelling, and motion design. These projects transform concept and prompt development through ChatGPT into generated imagery and dynamic video sequences with Higgsfield and Magnific Spaces.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                  {projects.filter((p) => p.collection === "ai").map((project) => (
                    <article
                      key={project.id}
                      onClick={() => setSelectedProject(project)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedProject(project);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Play ${project.title}`}
                      className="group/card cursor-pointer overflow-hidden rounded-2xl border border-black/10 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow"
                    >
                      <div className="group/media relative aspect-[9/16] overflow-hidden bg-neutral-900 md:aspect-video">
                        <Image src={project.poster} alt={project.title} fill unoptimized={project.poster.startsWith("http")} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover/media:scale-105 motion-reduce:transition-none" />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity duration-300 ease-out group-hover/media:opacity-100 group-focus-visible/card:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
                        >
                          <div className="flex h-16 w-16 scale-90 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform duration-300 ease-out group-hover/media:scale-100 group-focus-visible/card:scale-100 [@media(hover:none)]:scale-100 motion-reduce:transition-none">▶</div>
                        </div>
                      </div>
                      <div className="p-6">
                        <h4 className="text-xl font-black uppercase">{project.title}</h4>
                        <p className="mt-3 text-sm text-neutral-600 leading-relaxed">{project.description}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {project.toolsUsed?.map((tool) => <span key={tool} className="px-3 py-1 rounded-full border border-neutral-200 text-xs font-bold">{tool}</span>)}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div>
                  <h3 className="text-2xl md:text-3xl font-black uppercase">Behind the AI Workflow</h3>
                  <p className="mt-3 max-w-3xl text-neutral-600">
                    A closer look at the creative process behind AI-generated visual content, from initial concept development and prompt engineering to image generation and cinematic motion.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                    <figure className="rounded-2xl border border-black/10 overflow-hidden bg-neutral-50">
                      <a href="/ai-higgsfield-workflow.jpg.jpeg" target="_blank" rel="noreferrer" className="relative block aspect-[16/10]"><Image src="/ai-higgsfield-workflow.jpg.jpeg" alt="Higgsfield AI motion and visual generation workspace" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain" /></a>
                      <figcaption className="p-6"><h4 className="font-black uppercase">Higgsfield — AI Motion &amp; Visual Generation</h4><p className="mt-2 text-sm text-neutral-600">Higgsfield is used to explore motion, camera movement, cinematic composition, and image-to-video generation. It helps transform generated imagery into engaging video sequences.</p></figcaption>
                    </figure>
                    <figure className="rounded-2xl border border-black/10 overflow-hidden bg-neutral-50">
                      <a href="/ai-magnific-workflow.jpg.jpeg" target="_blank" rel="noreferrer" className="relative block aspect-[16/10]"><Image src="/ai-magnific-workflow.jpg.jpeg" alt="Magnific Spaces visual development workspace" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain" /></a>
                      <figcaption className="p-6"><h4 className="font-black uppercase">Magnific Spaces — Visual Development</h4><p className="mt-2 text-sm text-neutral-600">Magnific Spaces is used as a visual experimentation environment for developing AI imagery, organising concepts, refining assets, and building a cohesive creative direction.</p></figcaption>
                    </figure>
                  </div>

                  <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      ["01", "Concept & Creative Direction", "Define the visual idea, narrative direction, and intended aesthetic."],
                      ["02", "Prompt Engineering", "Develop structured ChatGPT prompts describing subjects, environments, lighting, composition, and motion."],
                      ["03", "Image Generation", "Generate and explore visual assets using Higgsfield and Magnific Spaces."],
                      ["04", "Visual Refinement", "Iterate on generated images to improve quality, composition, and consistency."],
                      ["05", "Image-to-Video Generation", "Transform selected imagery into moving sequences using AI video tools."],
                      ["06", "Final Visual Output", "Review and refine generated sequences to achieve the intended creative result."],
                    ].map(([number, title, text]) => (
                      <div key={number} className="rounded-2xl border border-black/10 p-5">
                        <span className="text-xs font-black tracking-widest text-neutral-400">{number}</span>
                        <h4 className="mt-2 font-black uppercase">{title}</h4>
                        <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Video Lightbox */}
      {selectedProject && (
        <VideoLightbox
          key={selectedProject.id}
          isOpen={true}
          onClose={() => setSelectedProject(null)}
          youtubeId={selectedProject.youtubeId}
          embedUrl={selectedProject.embedUrl}
          originalUrl={selectedProject.originalUrl}
          poster={selectedProject.poster}
          aspectRatio={selectedProject.aspectRatio}
          projectPlayback
          title={selectedProject.title}
        />
      )}
    </>
  );
}
