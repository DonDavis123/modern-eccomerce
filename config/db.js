import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        // We use async/await because connecting to a database takes a moment.
        // process.env.MONGO_URI pulls the secret link from your .env file.
        const conn = await mongoose.connect(process.env.MONGO_URI);
        
        console.log(`MongoDB Connected: ${conn.connection.host} - db.js:9`);
    } catch (error) {
        console.error(`Database Connection Error: ${error.message} - db.js:11`);
        process.exit(1); // This stops the server if the database fails to connect
    }
};

export default connectDB;