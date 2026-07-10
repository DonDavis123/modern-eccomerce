import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js'
import addressroutes from './routes/address.js'
import productroutes from './routes/products.js'
import blockroutes from './routes/userblock.js'
import viewUserRoutes from './routes/viewuser.js'


// Initialize the Express application
const app = express();


app.use(express.json());
app.use(cors());
app.use(cookieParser());

// A simple test route
app.get('/', (req, res) => {
    res.send('Step 1 complete: Express App is running!');
});

app.use('/api/auth',authRoutes)
app.use('/api/address',addressroutes)
app.use('/api/products',productroutes)
app.use('/api/block',blockroutes)
app.use('/api',viewUserRoutes)

// Export the app so index.js can use it
export default app;