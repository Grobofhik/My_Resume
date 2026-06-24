import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, X, ExternalLink, Send, Palette, Link } from 'lucide-react';
import axios from 'axios';
import type { Variants } from 'framer-motion';
import { getMediaUrl } from '../utils';

interface Project {
  id: number;
  title: string;
  description: string;
  fullDescription: string | null;
  role: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  gallery: string;
  link: string | null;
  repoLink: string | null;
  links: string;
  tags: string;
}

const getLinkIcon = (label: string) => {
  const cleanLabel = label.toLowerCase();
  if (cleanLabel.includes('github') || cleanLabel.includes('код') || cleanLabel.includes('repo')) {
    return <Code size={20} />;
  }
  if (cleanLabel.includes('telegram') || cleanLabel.includes('tg') || cleanLabel.includes('телеграм') || cleanLabel.includes('чат')) {
    return <Send size={20} />;
  }
  if (cleanLabel.includes('figma') || cleanLabel.includes('дизайн') || cleanLabel.includes('layout') || cleanLabel.includes('макет')) {
    return <Palette size={20} />;
  }
  if (cleanLabel.includes('сайт') || cleanLabel.includes('website') || cleanLabel.includes('демо') || cleanLabel.includes('demo') || cleanLabel.includes('live')) {
    return <ExternalLink size={20} />;
  }
  return <Link size={20} />;
};

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

const ProjectCard = ({ project, onClick }: ProjectCardProps) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  
  let parsedTags: string[] = [];
  try {
    parsedTags = JSON.parse(project.tags || '[]');
  } catch (e) {}

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6; // макс 6 градусов
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6; // макс 6 градусов
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
    const card = e.currentTarget;
    card.style.setProperty('--mouse-x', `0px`);
    card.style.setProperty('--mouse-y', `0px`);
  };

  const transformStyle = isHovered 
    ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.015, 1.015, 1.015)`
    : `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;

  return (
    <motion.div
      layoutId={`card-container-${project.id}`}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ transform: transformStyle }}
      className="spotlight-card group relative h-[380px] rounded-[28px] overflow-hidden flex flex-col cursor-pointer bg-[#0c0c0e]/95 border border-white/5 shadow-2xl transition-all duration-350"
    >
      {/* Обложка на весь фон */}
      <motion.div 
        layoutId={`card-image-${project.id}`} 
        className="absolute inset-0 w-full h-full -z-20 overflow-hidden bg-black"
      >
        {project.videoUrl ? (
          <video 
            src={getMediaUrl(project.videoUrl)} 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="w-full h-full object-cover opacity-60 group-hover:opacity-75 group-hover:scale-105 transition-all duration-700 ease-out" 
          />
        ) : project.imageUrl ? (
          <img 
            src={getMediaUrl(project.imageUrl)} 
            alt={project.title} 
            className="w-full h-full object-cover opacity-60 group-hover:opacity-75 group-hover:scale-105 transition-all duration-700 ease-out" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#86868b] opacity-40">Нет медиа</div>
        )}
        
        {/* Градиент затемнения */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-0" />
      </motion.div>

      {/* Контент */}
      <motion.div 
        layoutId={`card-content-${project.id}`} 
        className="relative z-10 mt-auto p-6 md:p-8 flex flex-col w-full text-left"
      >
        <motion.div
          animate={isHovered ? { y: -8 } : { y: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
        >
          {project.role && (
            <span className="text-[#2997ff] text-xs font-semibold tracking-wider uppercase mb-2 block">
              {project.role}
            </span>
          )}
          
          <motion.h3 
            layoutId={`card-title-${project.id}`} 
            className="text-2xl md:text-3xl font-bold text-white mb-2 tracking-tight drop-shadow-md"
          >
            {project.title}
          </motion.h3>

          {/* Плавно раскрывающееся описание */}
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={isHovered ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="text-[#d2d2d7] text-sm md:text-[15px] leading-relaxed font-normal mb-4 line-clamp-3">
              {project.description}
            </p>
          </motion.div>
          
          {/* Теги */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {parsedTags.map((tag, i) => (
              <span 
                key={i} 
                className="text-[11px] font-semibold tracking-wide px-2.5 py-1 bg-white/5 hover:bg-white/10 text-[#f5f5f7] rounded-lg border border-white/5 transition-colors"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

export const Projects = ({ onModalToggle }: { onModalToggle?: (open: boolean) => void }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('Все');
  
  // Состояние для открытой модалки
  const [selectedId, setSelectedId] = useState<number | null>(null);
  
  // Состояние для активного фото в галерее модального окна
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);

  // Состояние для вертикального медиафайла
  const [isVerticalMedia, setIsVerticalMedia] = useState(false);

  // Сбрасываем выбранный слайд галереи и ориентацию при переключении проекта
  useEffect(() => {
    setActiveGalleryIdx(0);
    setIsVerticalMedia(false);
  }, [selectedId]);

  // Сбрасываем ориентацию при переключении слайда
  useEffect(() => {
    setIsVerticalMedia(false);
  }, [activeGalleryIdx]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await axios.get('/api/projects');
        setProjects(response.data);
      } catch (error) {
        console.error('Error fetching projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    projects.forEach(p => {
      try {
        const tags = JSON.parse(p.tags || '[]');
        tags.forEach((t: string) => tagsSet.add(t));
      } catch (e) {}
    });
    return ['Все', ...Array.from(tagsSet)];
  }, [projects]);

  const filteredProjects = projects.filter(p => {
    if (activeFilter === 'Все') return true;
    try {
      const tags = JSON.parse(p.tags || '[]');
      return tags.includes(activeFilter);
    } catch (e) {
      return false;
    }
  });

  // Блокируем скролл фона, если модалка открыта
  useEffect(() => {
    if (selectedId) {
      document.body.style.overflow = 'hidden';
      onModalToggle?.(true);
    } else {
      document.body.style.overflow = 'unset';
      onModalToggle?.(false);
    }
  }, [selectedId, onModalToggle]);

  // Данные для открытого проекта
  const activeProject = projects.find(p => p.id === selectedId);

  const activeTags = useMemo<string[]>(() => {
    if (!activeProject) return [];
    try { return JSON.parse(activeProject.tags || '[]'); } catch (e) { return []; }
  }, [activeProject]);

  const activeGallery = useMemo<string[]>(() => {
    if (!activeProject) return [];
    try { return JSON.parse(activeProject.gallery || '[]'); } catch (e) { return []; }
  }, [activeProject]);

  const unifiedMedia = useMemo(() => {
    if (!activeProject) return [];
    const mediaList: { type: 'video' | 'image'; url: string }[] = [];
    if (activeProject.videoUrl) {
      mediaList.push({ type: 'video', url: activeProject.videoUrl });
    } else if (activeProject.imageUrl) {
      mediaList.push({ type: 'image', url: activeProject.imageUrl });
    }
    activeGallery.forEach((url: string) => {
      const isVideo = url.endsWith('.mp4') || url.endsWith('.webm') || url.endsWith('.mov');
      mediaList.push({ type: isVideo ? 'video' : 'image', url });
    });
    return mediaList;
  }, [activeProject, activeGallery]);

  const currentMedia = unifiedMedia[activeGalleryIdx] || unifiedMedia[0] || null;

  if (loading) {
    return <div className="py-32 text-center text-[#86868b] text-xl font-medium">Загрузка проектов...</div>;
  }

  if (projects.length === 0) {
    return (
      <section className="py-20 md:py-32 bg-[#000000] relative z-10" id="projects">
        <div className="px-4 md:px-8 max-w-[1400px] mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-semibold text-[#f5f5f7] tracking-tight mb-4">
            Проекты
          </h2>
          <p className="text-xl text-[#86868b] font-medium max-w-xl mx-auto">
            Здесь пока нет проектов. Зайдите в админ-панель, чтобы добавить свою первую работу.
          </p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="py-20 md:py-32 bg-[#000000] relative z-10" id="projects">
        <div className="px-4 md:px-8 max-w-[1400px] mx-auto relative">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-12 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8"
          >
            <div>
              <h2 className="text-4xl md:text-5xl font-semibold text-[#f5f5f7] tracking-tight">
                Избранные проекты
              </h2>
              <p className="mt-4 text-xl text-[#86868b] font-medium max-w-xl">
                Нажмите на карточку, чтобы узнать больше подробностей и посмотреть галерею.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 md:justify-end">
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setActiveFilter(tag)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                    activeFilter === tag 
                      ? 'bg-[#f5f5f7] text-[#000000]' 
                      : 'bg-[#1c1c1e] text-[#a1a1a6] hover:bg-[#2c2c2e] hover:text-[#f5f5f7]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 auto-rows-[minmax(320px,auto)]"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <ProjectCard 
                  key={project.id} 
                  project={project} 
                  onClick={() => setSelectedId(project.id)} 
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Модальное окно (Obsidian Split Dashboard Layout) */}
      <AnimatePresence>
        {selectedId && activeProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
            {/* Размытый оверлей заднего фона */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedId(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-2xl"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-6xl max-h-[90vh] bg-[#0c0c0e]/95 border border-white/10 rounded-[32px] overflow-hidden flex flex-col shadow-2xl z-10"
            >
              {/* Кнопка закрытия */}
              <button 
                onClick={() => setSelectedId(null)}
                className="absolute top-6 right-6 z-30 w-11 h-11 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 hover:bg-white hover:text-black hover:scale-105 transition-all duration-300 shadow-lg cursor-pointer"
              >
                <X size={20} />
              </button>

              {/* Главный скролл-контейнер */}
              <div className="overflow-y-auto overflow-x-hidden custom-scrollbar h-full max-h-[90vh]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-10 lg:p-12">
                  
                  {/* Левая секция (Медиаплеер, описание, галерея) - занимает 8 колонок на десктопе */}
                  <div className="lg:col-span-8 space-y-8 text-left">
                    
                    {/* Герой-Медиаплеер с Ambient Glow */}
                    {currentMedia && (
                      <div className="relative">
                        {/* Эффект Ambient Glow (свечение в тон картинки) */}
                        <div className={`absolute inset-0 -z-10 scale-105 blur-[60px] opacity-35 transition-all duration-700 pointer-events-none select-none overflow-hidden rounded-2xl ${
                          isVerticalMedia 
                            ? 'max-w-[320px] mx-auto aspect-[9/16] h-[480px] md:h-[560px]' 
                            : 'w-full aspect-video'
                        }`}>
                          {currentMedia.type === 'video' ? (
                            <video 
                              src={getMediaUrl(currentMedia.url)} 
                              autoPlay 
                              loop 
                              muted 
                              playsInline 
                              className="w-full h-full object-cover" 
                            />
                          ) : (
                            <img 
                              src={getMediaUrl(currentMedia.url)} 
                              alt="Glow background" 
                              className="w-full h-full object-cover" 
                            />
                          )}
                        </div>

                        {/* Основной контейнер плеера */}
                        <div className={`relative rounded-2xl overflow-hidden bg-black/50 border border-white/10 shadow-2xl flex items-center justify-center group transition-all duration-500 ease-out ${
                          isVerticalMedia 
                            ? 'max-w-[320px] mx-auto aspect-[9/16] h-[480px] md:h-[560px]' 
                            : 'w-full aspect-video'
                        }`}>
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={activeGalleryIdx}
                              initial={{ opacity: 0, scale: 0.98 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.98 }}
                              transition={{ duration: 0.3, ease: 'easeOut' }}
                              className="w-full h-full"
                            >
                              {currentMedia.type === 'video' ? (
                                <video 
                                  src={getMediaUrl(currentMedia.url)} 
                                  autoPlay 
                                  loop 
                                  muted 
                                  playsInline 
                                  controls
                                  className="w-full h-full object-contain" 
                                  onLoadedMetadata={(e) => {
                                    const { videoWidth, videoHeight } = e.currentTarget;
                                    if (videoHeight > videoWidth) {
                                      setIsVerticalMedia(true);
                                    }
                                  }}
                                />
                              ) : (
                                <img 
                                  src={getMediaUrl(currentMedia.url)} 
                                  alt={activeProject.title} 
                                  className="w-full h-full object-contain" 
                                  onLoad={(e) => {
                                    const { naturalWidth, naturalHeight } = e.currentTarget;
                                    if (naturalHeight > naturalWidth) {
                                      setIsVerticalMedia(true);
                                    }
                                  }}
                                />
                              )}
                            </motion.div>
                          </AnimatePresence>
                        </div>
                      </div>
                    )}

                    {/* Ряд миниатюр (Thumbnails Carousel) */}
                    {unifiedMedia.length > 1 && (
                      <div className="flex gap-3 overflow-x-auto py-2 px-1 custom-scrollbar shrink-0">
                        {unifiedMedia.map((media, idx) => (
                          <button
                            key={idx}
                            onClick={() => setActiveGalleryIdx(idx)}
                            className={`relative rounded-xl overflow-hidden aspect-video h-16 md:h-20 flex-shrink-0 border transition-all duration-300 transform active:scale-95 cursor-pointer ${
                              activeGalleryIdx === idx 
                                ? 'border-[#2997ff] ring-2 ring-[#2997ff]/30 scale-[1.03] opacity-100 shadow-md' 
                                : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/30'
                            }`}
                          >
                            {media.type === 'video' ? (
                              <div className="w-full h-full bg-black/40 relative flex items-center justify-center">
                                <video src={getMediaUrl(media.url)} muted className="w-full h-full object-contain" />
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                  <div className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                    <div className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[6px] border-l-white ml-0.5" />
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <img src={getMediaUrl(media.url)} alt={`Thumbnail ${idx}`} className="w-full h-full object-contain bg-black/40" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Текстовая информация */}
                    <div className="space-y-6 pt-4 border-t border-white/5">
                      <div>
                        {activeProject.role && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#2997ff]/10 text-[#2997ff] text-xs font-semibold tracking-wider uppercase rounded-full border border-[#2997ff]/20 mb-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2997ff] animate-pulse" />
                            {activeProject.role}
                          </div>
                        )}
                        <h3 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight drop-shadow-md leading-tight">
                          {activeProject.title}
                        </h3>
                      </div>

                      <div className="space-y-6 text-[#d2d2d7] text-base md:text-lg leading-relaxed font-light">
                        <div className="prose prose-invert max-w-none">
                          <h4 className="text-xl font-semibold text-white mb-3">Описание проекта</h4>
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {activeProject.fullDescription || activeProject.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Правая секция (Липкий сайдбар) - занимает 4 колонки на десктопе */}
                  <div className="lg:col-span-4 lg:sticky lg:top-0 self-start space-y-6 text-left">
                    {/* Карточка характеристик */}
                    <div className="bg-[#1c1c1e]/75 backdrop-blur-md p-6 md:p-8 rounded-3xl border border-white/10 shadow-xl space-y-6">
                      <h4 className="text-lg font-bold text-white tracking-tight border-b border-white/5 pb-3">Характеристики</h4>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#86868b] font-medium">Статус проекта</span>
                          <span className="flex items-center gap-2 text-white font-semibold">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#30d158] shadow-[0_0_10px_rgba(48,209,88,0.5)] animate-pulse" />
                            Завершен
                          </span>
                        </div>
                        {activeProject.role && (
                          <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                            <span className="text-[#86868b] font-medium">Моя роль</span>
                            <span className="text-white font-semibold">{activeProject.role}</span>
                          </div>
                        )}
                        <div className="flex justify-between items-start text-sm border-t border-white/5 pt-3">
                          <span className="text-[#86868b] font-medium pt-1">Стек технологий</span>
                          <div className="flex flex-wrap gap-1.5 justify-end max-w-[65%]">
                            {activeTags.map((tag, i) => (
                              <span 
                                key={i} 
                                className="text-[10px] md:text-[11px] font-semibold px-2 py-0.5 bg-white/5 text-[#f5f5f7] border border-white/10 rounded-md"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Стек кнопок ссылок */}
                    <div className="bg-[#1c1c1e]/75 backdrop-blur-md p-6 md:p-8 rounded-3xl border border-white/10 shadow-xl space-y-4">
                      <h4 className="text-lg font-bold text-white tracking-tight border-b border-white/5 pb-3">Ссылки</h4>
                      
                      <div className="flex flex-col gap-3">
                        {(() => {
                          let parsedLinks: { label: string; url: string }[] = [];
                          try {
                            parsedLinks = JSON.parse(activeProject.links || '[]');
                          } catch (e) {}

                          // Если динамических ссылок нет, но есть старые поля, используем их
                          if (parsedLinks.length === 0) {
                            if (activeProject.link) parsedLinks.push({ label: 'Перейти на сайт', url: activeProject.link });
                            if (activeProject.repoLink) parsedLinks.push({ label: 'Исходный код', url: activeProject.repoLink });
                          }

                          if (parsedLinks.length === 0) {
                            return <p className="text-[#86868b] text-sm py-2">Ссылки не указаны</p>;
                          }

                          return parsedLinks.map((item, idx) => {
                            const isPrimary = idx === 0;
                            return (
                              <a 
                                key={idx} 
                                href={item.url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className={`flex items-center justify-center gap-3 w-full py-3.5 px-5 rounded-2xl transition-all font-semibold text-sm transform active:scale-[0.97] hover:scale-[1.01] duration-300 ${
                                  isPrimary 
                                    ? 'bg-gradient-to-r from-[#2997ff] to-[#0071e3] hover:from-[#40a6ff] hover:to-[#0077ed] text-white shadow-lg shadow-blue-500/10' 
                                    : 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-[#f5f5f7]'
                                }`}
                              >
                                {getLinkIcon(item.label)}
                                {item.label}
                              </a>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
