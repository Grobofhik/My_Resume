import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { sequelize } from './database';
import { Project } from './models/Project';

// Загружаем переменные из .env файла
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';

app.use(cors());
app.use(express.json());

// Создаем папку для загрузок, если её нет
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Настройка Multer для сохранения файлов
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Функция для удаления файла по URL или относительному пути
const deleteFileByUrl = (url: string | null) => {
  if (!url) return;
  
  let relativePath = url;
  // Если URL содержит протокол, вырезаем относительный путь
  if (url.includes('/uploads/')) {
    relativePath = '/uploads/' + url.split('/uploads/')[1];
  }
  
  if (relativePath.startsWith('/uploads/')) {
    const filename = relativePath.split('/uploads/')[1];
    if (filename) {
      const filePath = path.join(uploadsDir, filename);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
          console.log(`Deleted file: ${filePath}`);
        } catch (err) {
          console.error(`Error deleting file ${filePath}:`, err);
        }
      }
    }
  }
};

// Раздаем статические файлы из папки uploads
app.use('/uploads', express.static(uploadsDir));

// Middleware для проверки авторизации
const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (authHeader === `Bearer ${ADMIN_PASSWORD}`) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Endpoint для проверки пароля на странице входа
app.post('/api/auth/verify', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
});

// Получить все проекты (открытый доступ для всех)
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.findAll({ order: [['createdAt', 'DESC']] });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Добавить проект (закрытый доступ, загрузка файлов)
app.post('/api/projects', authMiddleware, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }, { name: 'gallery', maxCount: 10 }]), async (req, res) => {
  try {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    let imageUrl = req.body.imageUrl || null;
    let videoUrl = req.body.videoUrl || null;
    let galleryUrls: string[] = [];

    if (files && files['image'] && files['image'][0]) {
      imageUrl = `/uploads/${files['image'][0].filename}`;
    }
    if (files && files['video'] && files['video'][0]) {
      videoUrl = `/uploads/${files['video'][0].filename}`;
    }
    if (files && files['gallery']) {
      galleryUrls = files['gallery'].map(file => `/uploads/${file.filename}`);
    }

    const projectData = {
      ...req.body,
      imageUrl,
      videoUrl,
      gallery: JSON.stringify(galleryUrls),
      links: req.body.links || '[]'
    };

    const project = await Project.create(projectData);
    res.status(201).json(project);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Bad Request' });
  }
});

// Редактировать проект (закрытый доступ)
app.put('/api/projects/:id', authMiddleware, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }, { name: 'gallery', maxCount: 10 }]), async (req, res) => {
  try {
    const id = req.params.id as string;
    const project = await Project.findByPk(Number(id));
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    let imageUrl = project.imageUrl;
    let videoUrl = project.videoUrl;

    // 1. Обновление обложки (картинки)
    const shouldRemoveImage = req.body.removeImage === 'true';
    if ((files && files['image'] && files['image'][0]) || shouldRemoveImage) {
      if (project.imageUrl) {
        deleteFileByUrl(project.imageUrl);
      }
      imageUrl = (files && files['image'] && files['image'][0])
        ? `/uploads/${files['image'][0].filename}`
        : null;
    }

    // 2. Обновление видео-обложки
    const shouldRemoveVideo = req.body.removeVideo === 'true';
    if ((files && files['video'] && files['video'][0]) || shouldRemoveVideo) {
      if (project.videoUrl) {
        deleteFileByUrl(project.videoUrl);
      }
      videoUrl = (files && files['video'] && files['video'][0])
        ? `/uploads/${files['video'][0].filename}`
        : null;
    }

    // 3. Обновление галереи
    let galleryUrls: string[] = JSON.parse(project.gallery || '[]');

    // Если передан список существующих картинок для сохранения
    if (req.body.existingGallery !== undefined) {
      let existingGallery: string[] = [];
      try {
        existingGallery = JSON.parse(req.body.existingGallery);
      } catch (e) {
        if (typeof req.body.existingGallery === 'string') {
          existingGallery = [req.body.existingGallery];
        }
      }

      // Находим удаленные картинки и удаляем их файлы с диска
      const deletedImages = galleryUrls.filter(url => !existingGallery.includes(url));
      deletedImages.forEach(url => deleteFileByUrl(url));

      galleryUrls = existingGallery;
    }

    // Если загружены новые фото в галерею, добавляем их к оставшимся
    if (files && files['gallery']) {
      const newGalleryUrls = files['gallery'].map(file => `/uploads/${file.filename}`);
      galleryUrls = [...galleryUrls, ...newGalleryUrls];
    }

    await project.update({
      title: req.body.title || project.title,
      description: req.body.description || project.description,
      fullDescription: req.body.fullDescription !== undefined ? req.body.fullDescription : project.fullDescription,
      role: req.body.role !== undefined ? req.body.role : project.role,
      link: req.body.link !== undefined ? req.body.link : project.link,
      repoLink: req.body.repoLink !== undefined ? req.body.repoLink : project.repoLink,
      links: req.body.links !== undefined ? req.body.links : project.links,
      tags: req.body.tags || project.tags,
      imageUrl,
      videoUrl,
      gallery: JSON.stringify(galleryUrls)
    });

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Bad Request' });
  }
});

// Удалить проект (закрытый доступ, только с паролем)
app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
  try {
    const id = req.params.id as string;
    const project = await Project.findByPk(Number(id));
    if (project) {
      // Удаляем обложку
      if (project.imageUrl) {
        deleteFileByUrl(project.imageUrl);
      }
      // Удаляем видео
      if (project.videoUrl) {
        deleteFileByUrl(project.videoUrl);
      }
      // Удаляем галерею
      try {
        const galleryUrls: string[] = JSON.parse(project.gallery || '[]');
        galleryUrls.forEach(url => deleteFileByUrl(url));
      } catch (e) {
        console.error('Error parsing gallery during deletion:', e);
      }

      await project.destroy();
      res.status(204).send();
    } else {
      res.status(404).json({ error: 'Project not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Синхронизация БД и запуск сервера
sequelize.sync({ alter: true }).then(() => {
  console.log('Database synced successfully');
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}).catch((error) => {
  console.error('Unable to connect to the database:', error);
});
