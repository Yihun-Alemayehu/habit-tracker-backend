import express from 'express';
import { env } from '../env.ts';
import authRoutes from './routes/auth.routes.ts';
import userRoutes from './routes/user.routes.ts';
import habitRoutes from './routes/habit.routes.ts';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/error.middleware.ts';

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
    res.status(200).json({
        message: "hey, I'm here and alive. What do you want to do?",
        status: "ok",
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        uptime: process.uptime(),
    })
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/habits', habitRoutes);

app.use(errorHandler);

app.listen(env.PORT, () => {
    console.log('Server is running on port 3000');
});

export default app;