import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Link as LinkIcon, Tag, Save, Lock, LogIn, Trash2, UploadCloud, X, Images, Pencil, Film } from 'lucide-react';
import axios from 'axios';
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

export const AdminPanel = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [existingProjects, setExistingProjects] = useState<Project[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '', // Краткое описание
    fullDescription: '', // Подробное описание
    role: '', // Роль в проекте
    link: '',
    repoLink: '',
    tags: ''
  });
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  
  // Дополнительные состояния для редактирования медиафайлов
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [existingVideoUrl, setExistingVideoUrl] = useState<string | null>(null);
  const [existingGalleryUrls, setExistingGalleryUrls] = useState<string[]>([]);
  const [removeImage, setRemoveImage] = useState(false);
  const [removeVideo, setRemoveVideo] = useState(false);
  
  // Состояние для динамических ссылок проекта
  const [projectLinks, setProjectLinks] = useState<{ label: string; url: string }[]>([]);
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  // --- ВОССТАНОВЛЕНИЕ CTRL+V ---
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!isAuthenticated) return;
      
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            setImageFile(file);
            setRemoveImage(false);
            e.preventDefault();
          }
          break;
        }
      }
    };
    
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isAuthenticated]);

  useEffect(() => {
    const savedPassword = localStorage.getItem('admin_password');
    if (savedPassword) {
      verifyPassword(savedPassword);
    } else {
      setIsCheckingAuth(false);
    }
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get('/api/projects');
      setExistingProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const verifyPassword = async (passToVerify: string) => {
    try {
      await axios.post('/api/auth/verify', { password: passToVerify });
      setIsAuthenticated(true);
      setAuthError(false);
      localStorage.setItem('admin_password', passToVerify);
      setPassword(passToVerify); 
      fetchProjects();
    } catch (e) {
      setIsAuthenticated(false);
      setAuthError(true);
      localStorage.removeItem('admin_password');
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот проект?')) return;
    try {
      await axios.delete(`/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${password}` }
      });
      fetchProjects(); 
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Ошибка при удалении');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    verifyPassword(password);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    localStorage.removeItem('admin_password');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setGalleryFiles(prev => [...prev, ...filesArray].slice(0, 10)); // Ограничим до 10 фото
    }
  };

  const removeGalleryImage = (index: number) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleEdit = (project: Project) => {
    setEditingId(project.id);
    let parsedTags = [];
    try { parsedTags = JSON.parse(project.tags || '[]'); } catch(e){}
    
    setFormData({
      title: project.title || '',
      description: project.description || '',
      fullDescription: project.fullDescription || '',
      role: project.role || '',
      link: project.link || '',
      repoLink: project.repoLink || '',
      tags: parsedTags.join(', ')
    });
    
    setExistingImageUrl(project.imageUrl);
    setExistingVideoUrl(project.videoUrl);
    
    let parsedGallery = [];
    try { parsedGallery = JSON.parse(project.gallery || '[]'); } catch(e){}
    setExistingGalleryUrls(parsedGallery);
    
    // Парсим динамические ссылки проекта
    let parsedLinks = [];
    try { parsedLinks = JSON.parse(project.links || '[]'); } catch(e){}
    // Если links пустой, но старые ссылки есть, переносим их для удобства
    if (parsedLinks.length === 0) {
      if (project.link) parsedLinks.push({ label: 'Сайт', url: project.link });
      if (project.repoLink) parsedLinks.push({ label: 'GitHub', url: project.repoLink });
    }
    setProjectLinks(parsedLinks);
    
    setImageFile(null);
    setVideoFile(null);
    setGalleryFiles([]);
    setRemoveImage(false);
    setRemoveVideo(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '', description: '', fullDescription: '', role: '', link: '', repoLink: '', tags: ''
    });
    setImageFile(null);
    setVideoFile(null);
    setGalleryFiles([]);
    setExistingImageUrl(null);
    setExistingVideoUrl(null);
    setExistingGalleryUrls([]);
    setProjectLinks([]);
    setRemoveImage(false);
    setRemoveVideo(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const tagsArray = formData.tags
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);
      
      const payload = new FormData();
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      if (formData.fullDescription) payload.append('fullDescription', formData.fullDescription);
      if (formData.role) payload.append('role', formData.role);
      payload.append('tags', JSON.stringify(tagsArray));
      
      if (imageFile) payload.append('image', imageFile);
      if (videoFile) payload.append('video', videoFile);
      
      galleryFiles.forEach(file => {
        payload.append('gallery', file);
      });

      // Для обратной совместимости вытаскиваем первую ссылку на сайт и гитхаб
      const webLink = projectLinks.find(l => {
        const lbl = l.label.toLowerCase();
        return lbl === 'сайт' || lbl === 'website' || lbl === 'демо' || lbl === 'demo';
      });
      const gitLink = projectLinks.find(l => {
        const lbl = l.label.toLowerCase();
        return lbl === 'github' || lbl === 'гитхаб';
      });
      payload.append('link', webLink ? webLink.url : '');
      payload.append('repoLink', gitLink ? gitLink.url : '');
      
      // Отправляем массив ссылок
      payload.append('links', JSON.stringify(projectLinks));

      if (editingId) {
        payload.append('existingGallery', JSON.stringify(existingGalleryUrls));
        payload.append('removeImage', removeImage ? 'true' : 'false');
        payload.append('removeVideo', removeVideo ? 'true' : 'false');
        
        await axios.put(`/api/projects/${editingId}`, payload, {
          headers: {
            Authorization: `Bearer ${password}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await axios.post('/api/projects', payload, {
          headers: {
            Authorization: `Bearer ${password}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      }
      
      setStatus('success');
      cancelEdit();
      
      fetchProjects();
      
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  if (isCheckingAuth) {
    return <div className="min-h-screen bg-[#000000] flex items-center justify-center text-[#86868b]">Проверка доступа...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#000000] flex items-center justify-center px-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          className="bg-[#1c1c1e] border border-white/5 rounded-[32px] p-8 md:p-12 w-full max-w-md text-center"
        >
          <div className="w-16 h-16 bg-[#2c2c2e] rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="text-[#f5f5f7]" size={32} />
          </div>
          <h2 className="text-3xl font-semibold text-[#f5f5f7] tracking-tight mb-2">Вход в панель</h2>
          <p className="text-[#86868b] font-medium mb-8">Введите секретный ключ для доступа к управлению портфолио.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Секретный пароль..."
                className="w-full bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-2xl px-5 py-4 text-white text-center outline-none transition-colors"
                required
              />
            </div>
            {authError && <p className="text-red-500 text-sm font-medium">Неверный пароль. Попробуйте еще раз.</p>}
            
            <button type="submit" className="w-full py-4 rounded-2xl bg-[#2997ff] hover:bg-[#40a6ff] text-white font-semibold text-lg flex items-center justify-center gap-2 transition-colors">
              <LogIn size={20} /> Войти
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#f5f5f7] py-12 px-4 relative z-10">
      <div className="max-w-3xl mx-auto">
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight mb-2">
              {editingId ? 'Редактировать проект' : 'Добавить проект'}
            </h1>
            <p className={editingId ? "text-blue-400 font-medium" : "text-[#86868b]"}>
              {editingId ? 'Режим редактирования (загруженные медиа файлы заменят старые)' : 'Можно добавить несколько фото для галереи и подробное описание.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleLogout} className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-full text-sm font-medium transition-colors">
              Выйти
            </button>
            <a href="/" className="flex items-center gap-2 px-4 py-2 bg-[#1c1c1e] hover:bg-[#2c2c2e] rounded-full text-sm font-medium transition-colors">
              <ArrowLeft size={16} /> На сайт
            </a>
          </div>
        </motion.div>

        <motion.form 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="bg-[#1c1c1e] border border-white/5 rounded-[32px] p-6 md:p-10 space-y-6"
        >
          {/* Базовые поля */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#86868b] mb-2">Название проекта *</label>
              <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-xl px-4 py-3 text-white outline-none transition-colors" placeholder="Например: Aesthetic Dashboard" />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#86868b] mb-2">Моя роль в проекте</label>
              <input type="text" name="role" value={formData.role} onChange={handleChange} className="w-full bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-xl px-4 py-3 text-white outline-none transition-colors" placeholder="Например: Frontend Developer, Fullstack, Solo Developer" />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#86868b] mb-2">Краткое описание (для карточки) *</label>
              <textarea required name="description" value={formData.description} onChange={handleChange} rows={2} className="w-full bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-xl px-4 py-3 text-white outline-none transition-colors resize-none" placeholder="1-2 предложения для карточки на главной..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#86868b] mb-2">Подробное описание (для модального окна)</label>
              <textarea name="fullDescription" value={formData.fullDescription} onChange={handleChange} rows={6} className="w-full bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-xl px-4 py-3 text-white outline-none transition-colors resize-none" placeholder="Расскажите подробнее о проекте, какие трудности были, что использовали..." />
            </div>
          </div>

          <div className="h-px w-full bg-white/10 my-6" />

          {/* Главное фото / Видео */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Обложка */}
              <div>
                <h3 className="text-lg font-medium mb-3">Главное фото (Обложка)</h3>
                {editingId && existingImageUrl && !removeImage ? (
                  <div className="w-full h-32 relative rounded-xl overflow-hidden bg-[#2c2c2e] border border-white/10 flex items-center justify-center group">
                    <img src={getMediaUrl(existingImageUrl)} alt="Current Cover" className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                      <span className="text-xs font-semibold bg-blue-500/85 px-3 py-1 rounded-full mb-2">Текущая обложка</span>
                      <button type="button" onClick={() => setRemoveImage(true)} className="p-2 bg-red-500 hover:bg-red-600 rounded-full transition-colors" title="Заменить/Удалить"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ) : !imageFile ? (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#38383a] hover:border-[#2997ff] bg-[#2c2c2e] rounded-xl cursor-pointer transition-colors relative">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-[#86868b]">
                      <UploadCloud size={24} className="mb-2" />
                      <p className="text-sm font-medium">Выбрать обложку</p>
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setImageFile(e.target.files[0]);
                        setRemoveImage(false);
                      }
                    }} />
                  </label>
                ) : (
                  <div className="w-full h-32 relative rounded-xl overflow-hidden bg-[#2c2c2e] border border-white/10 flex items-center justify-center group">
                    <img src={URL.createObjectURL(imageFile)} alt="Preview" className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                      <span className="text-sm font-medium bg-black/50 px-3 py-1 rounded-full mb-2 truncate max-w-[90%]">{imageFile.name}</span>
                      <button type="button" onClick={() => setImageFile(null)} className="p-2 bg-red-500 hover:bg-red-600 rounded-full transition-colors"><X size={16} /></button>
                    </div>
                  </div>
                )}
              </div>

              {/* Видео */}
              <div>
                <h3 className="text-lg font-medium mb-3 flex items-center gap-2"><Film size={18} /> Видео проекта (при наведении)</h3>
                {editingId && existingVideoUrl && !removeVideo ? (
                  <div className="w-full h-32 relative rounded-xl overflow-hidden bg-[#2c2c2e] border border-white/10 flex items-center justify-center group">
                    <video src={getMediaUrl(existingVideoUrl)} muted className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                      <span className="text-xs font-semibold bg-blue-500/85 px-3 py-1 rounded-full mb-2">Текущее видео</span>
                      <button type="button" onClick={() => setRemoveVideo(true)} className="p-2 bg-red-500 hover:bg-red-600 rounded-full transition-colors" title="Удалить видео"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ) : !videoFile ? (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#38383a] hover:border-[#2997ff] bg-[#2c2c2e] rounded-xl cursor-pointer transition-colors relative">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-[#86868b]">
                      <UploadCloud size={24} className="mb-2" />
                      <p className="text-sm font-medium">Выбрать видео (MP4)</p>
                    </div>
                    <input type="file" accept="video/mp4,video/x-m4v,video/*" className="hidden" onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setVideoFile(e.target.files[0]);
                        setRemoveVideo(false);
                      }
                    }} />
                  </label>
                ) : (
                  <div className="w-full h-32 relative rounded-xl overflow-hidden bg-[#2c2c2e] border border-white/10 flex items-center justify-center group">
                    <video src={URL.createObjectURL(videoFile)} muted className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                      <span className="text-sm font-medium bg-black/50 px-3 py-1 rounded-full mb-2 truncate max-w-[90%]">{videoFile.name}</span>
                      <button type="button" onClick={() => setVideoFile(null)} className="p-2 bg-red-500 hover:bg-red-600 rounded-full transition-colors"><X size={16} /></button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Галерея */}
          <div className="space-y-4 pt-4 border-t border-white/5">
             <h3 className="text-lg font-medium flex items-center gap-2"><Images size={18} /> Галерея проекта (до 10 фото)</h3>
             <p className="text-sm text-[#86868b]">Эти фото будут показаны в карусели при открытии проекта.</p>
             
             <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                
                {/* Существующие фото в галерее */}
                {editingId && existingGalleryUrls.map((imgUrl, idx) => (
                  <div key={`existing-${idx}`} className="w-32 h-32 shrink-0 relative rounded-xl overflow-hidden bg-[#2c2c2e] border border-white/10 group">
                    <img src={getMediaUrl(imgUrl)} className="w-full h-full object-cover opacity-80 group-hover:opacity-40 transition-opacity" />
                    <div className="absolute top-2 left-2 z-10">
                      <span className="text-[10px] font-semibold bg-blue-500/80 px-2 py-0.5 rounded-full text-white">В базе</span>
                    </div>
                    <button type="button" onClick={() => {
                      setExistingGalleryUrls(prev => prev.filter((_, i) => i !== idx));
                    }} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-2 bg-red-500 hover:bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={16} className="text-white" />
                    </button>
                  </div>
                ))}

                {/* Новые фото */}
                {galleryFiles.map((file, index) => (
                  <div key={`new-${index}`} className="w-32 h-32 shrink-0 relative rounded-xl overflow-hidden bg-[#2c2c2e] border border-white/10 group">
                    <img src={URL.createObjectURL(file)} className="w-full h-full object-cover opacity-80 group-hover:opacity-40 transition-opacity" />
                    <div className="absolute top-2 left-2 z-10">
                      <span className="text-[10px] font-semibold bg-green-500/80 px-2 py-0.5 rounded-full text-white">Новое</span>
                    </div>
                    <button type="button" onClick={() => removeGalleryImage(index)} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-2 bg-red-500 hover:bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={16} className="text-white" />
                    </button>
                  </div>
                ))}
                
                {(existingGalleryUrls.length + galleryFiles.length) < 10 && (
                  <label className="w-32 h-32 shrink-0 flex flex-col items-center justify-center border-2 border-dashed border-[#38383a] hover:border-[#2997ff] bg-[#2c2c2e] rounded-xl cursor-pointer transition-colors">
                    <UploadCloud size={20} className="text-[#86868b] mb-1" />
                    <span className="text-xs font-medium text-[#86868b]">Добавить фото</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleGalleryChange} />
                  </label>
                )}
             </div>
          </div>

          <div className="h-px w-full bg-white/10 my-6" />

          {/* Ссылки и Теги */}
          <div className="space-y-6 pt-4 border-t border-white/5">
            <div>
              <h3 className="text-lg font-medium mb-3 flex items-center gap-2"><LinkIcon size={18} /> Ссылки проекта</h3>
              <p className="text-sm text-[#86868b] mb-4">Вы можете добавить ссылки на сам продукт (Website), исходный код (GitHub), Figma-макет, Telegram и т.д.</p>
              
              <div className="space-y-3">
                {projectLinks.map((linkItem, idx) => (
                  <div key={idx} className="flex gap-3 items-center">
                    <input 
                      type="text" 
                      value={linkItem.label} 
                      onChange={(e) => {
                        const newLinks = [...projectLinks];
                        if (newLinks[idx]) {
                          newLinks[idx].label = e.target.value;
                          setProjectLinks(newLinks);
                        }
                      }} 
                      placeholder="Название (например: Сайт, GitHub, Figma)" 
                      className="w-1/3 bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-xl px-4 py-3 text-white outline-none transition-colors"
                      required
                    />
                    <input 
                      type="url" 
                      value={linkItem.url} 
                      onChange={(e) => {
                        const newLinks = [...projectLinks];
                        if (newLinks[idx]) {
                          newLinks[idx].url = e.target.value;
                          setProjectLinks(newLinks);
                        }
                      }} 
                      placeholder="https://..." 
                      className="flex-grow bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-xl px-4 py-3 text-white outline-none transition-colors"
                      required
                    />
                    <button 
                      type="button" 
                      onClick={() => setProjectLinks(prev => prev.filter((_, i) => i !== idx))}
                      className="p-3 text-red-500 hover:text-red-500/10 rounded-xl transition-colors"
                      title="Удалить ссылку"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                
                <button 
                  type="button" 
                  onClick={() => setProjectLinks(prev => [...prev, { label: '', url: '' }])}
                  className="px-4 py-2 text-sm bg-[#2c2c2e] hover:bg-[#38383a] rounded-lg text-[#2997ff] font-medium transition-colors"
                >
                  + Добавить ссылку
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#86868b] mb-2 flex items-center gap-2"><Tag size={14} /> Технологии (через запятую)</label>
              <input type="text" name="tags" value={formData.tags} onChange={handleChange} className="w-full bg-[#2c2c2e] border border-transparent focus:border-[#2997ff] rounded-xl px-4 py-3 text-white outline-none transition-colors" placeholder="React, Node.js, Tailwind, SQLite" />
            </div>
          </div>

          {/* Кнопка отправки */}
          <div className="pt-6 flex gap-4">
            <button 
              type="submit" 
              disabled={status === 'loading'}
              className="flex-1 py-4 rounded-xl bg-[#2997ff] hover:bg-[#40a6ff] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-lg flex items-center justify-center gap-2 transition-colors"
            >
              {status === 'loading' ? 'Сохранение...' : status === 'success' ? 'Сохранено!' : status === 'error' ? 'Ошибка сохранения' : <><Save size={20} /> {editingId ? 'Сохранить изменения' : 'Опубликовать проект'}</>}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={cancelEdit}
                className="py-4 px-8 rounded-xl bg-[#2c2c2e] hover:bg-[#38383a] text-white font-semibold text-lg transition-colors"
              >
                Отменить
              </button>
            )}
          </div>
        </motion.form>

        {/* Список проектов */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-12 bg-[#1c1c1e] border border-white/5 rounded-[32px] p-6 md:p-10"
        >
          <h2 className="text-2xl font-semibold mb-6">Существующие проекты</h2>
          {existingProjects.length === 0 ? (
            <p className="text-[#86868b]">Проектов пока нет.</p>
          ) : (
            <div className="space-y-3">
              {existingProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between p-4 bg-[#2c2c2e] rounded-xl border border-white/5">
                  <span className="font-medium">{project.title}</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(project)}
                      className="p-2 text-[#86868b] hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
                      title="Редактировать"
                    >
                      <Pencil size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(project.id)}
                      className="p-2 text-[#86868b] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Удалить"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
};