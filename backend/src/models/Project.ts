import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../database';

export class Project extends Model {
  public id!: number;
  public title!: string;
  public description!: string;
  public fullDescription!: string | null; // Подробное описание для модалки
  public role!: string | null; // Роль в проекте (Frontend, Backend, Fullstack и т.д.)
  public imageUrl!: string | null;
  public videoUrl!: string | null;
  public gallery!: string; // JSON массив ссылок на доп. фото
  public link!: string | null;
  public repoLink!: string | null;
  public links!: string; // JSON string array of links
  public tags!: string; // JSON string array of tags
}

Project.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    fullDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    videoUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    gallery: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '[]',
    },
    link: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    repoLink: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    links: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '[]',
    },
    tags: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '[]',
    },
  },
  {
    sequelize,
    tableName: 'projects',
  }
);
