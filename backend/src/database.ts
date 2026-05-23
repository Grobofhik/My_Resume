import { Sequelize } from 'sequelize';
import path from 'path';

// Используем SQLite, база будет храниться в файле database.sqlite
export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database.sqlite'),
  logging: false,
});
