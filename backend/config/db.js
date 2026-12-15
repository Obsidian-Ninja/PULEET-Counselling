import { Sequelize } from "sequelize";
import pg from "pg";

const sequelize = new Sequelize(process.env.POSTGRESQL_DATABASE_URL, {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  dialectOptions: {
    ssl: process.env.PG_LOCAL === '1' && ['localhost','127.0.0.1'].includes(new URL(process.env.POSTGRESQL_DATABASE_URL).hostname)
      ? false : {require:true,rejectUnauthorized:true, ...(process.env.PG_CA ? {ca: process.env.PG_CA.replace(/\\n/g,'\n')} : {})},
  },
});

export default sequelize;