import { Sequelize } from "sequelize";
import config from "./index.js";

const sequelize = new Sequelize(
    config.database.database,
    config.database.username,
    config.database.password,
    
    {
        host: config.database.host,
        dialect: 'mysql',
        port: config.database.port,
        dialectOptions: {
            allowPublicKeyRetrieval: true
        }
    }
);

export default sequelize;