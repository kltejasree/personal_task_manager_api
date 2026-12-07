import sequelize from "../config/database.js";
import logger from "./logger.js";

try {
    await sequelize.authenticate();
    logger.info("Successsfully connected to the database")
} catch(err) {
    logger.error("Something went wrong", err)
}

