import cors from 'cors';
import express from 'express'
import 'dotenv/config'
import authRouter from './routes/authRoutes.js';

import connectDB from './config/db.js';

const PORT = 5000;
const app = express();


// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }))

// DB
connectDB();
// Route
app.use('/api/auth', authRouter);

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})