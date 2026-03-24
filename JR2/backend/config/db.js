const mongoose = require("mongoose");

const connectDB = async (DATABASE_URL) => {
  try {
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    const mongoUri =
      DATABASE_URL || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/watch_store";

    const dbOptions = {};

    // Respect the database name in MONGO_URI unless DB_NAME is explicitly provided.
    if (process.env.DB_NAME) {
      dbOptions.dbName = process.env.DB_NAME;
    }

    const connection = await mongoose.connect(mongoUri, dbOptions);
    console.log(
      `MongoDB connected on ${connection.connection.host}/${connection.connection.name}`
    );
    return connection;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};

module.exports = connectDB;
