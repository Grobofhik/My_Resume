/**
 * Возвращает корректный URL для медиафайлов.
 * Если URL абсолютный (содержит http/https), он возвращается как есть,
 * но если он указывает на localhost:3001, мы преобразуем его в относительный путь.
 * Это необходимо для переносимости приложения и работы через прокси.
 */
export const getMediaUrl = (url: string | null | undefined): string | undefined => {
  if (!url) return undefined;
  
  // Убираем старый жестко зашитый хост
  if (url.startsWith('http://localhost:3001')) {
    return url.replace('http://localhost:3001', '');
  }
  
  return url;
};
