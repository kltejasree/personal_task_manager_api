import sequelize from "./config/database.js";

try {
    await sequelize.authenticate();
    console.log("Successsfully connected to the database")
} catch(err) {
    console.log("Something went wrong", err)
}

