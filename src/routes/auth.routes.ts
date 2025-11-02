import { Router } from 'express';
import { validateBody } from '../middleware/validation.ts';
import { signIn, signUp } from '../controller/auth.controller.ts';
import { insertUserSchema } from '../config/db.schema.ts';
import { z } from 'zod';

const signInSchema = z.object({
    email: z.email('email is required'),
    password: z.string().min(6, 'password must be at least 6 characters long'),
});

const router = Router();

router.post('/sign-up', validateBody(insertUserSchema), signUp);

router.post('/sign-in', validateBody(signInSchema), signIn);

router.post('/sign-out', (req, res) => {
    res.json({
        message: 'User signed out successfully'
    });
});

export default router;