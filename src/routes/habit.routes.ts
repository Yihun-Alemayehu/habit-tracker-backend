import { Router } from 'express';
import { validateBody } from '../middleware/validation.ts';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.middleware.ts';
import { createHabit, getUserHabits, updateHabit } from '../controller/habit.controller.ts';

const createHabitSchema = z.object({
    name: z.string().min(1, 'name is required'),
    description: z.string().optional(),
    frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']).default('daily'),
    targetCount: z.number().optional().default(1),
    tagIds: z.array(z.string()).optional(),
})

const router = Router();

router.use(authenticateToken);

router.get('/', getUserHabits);

router.get('/:id', (req, res) => {
    res.json({
        message: 'get habit successful',
        data: {
            habitId: req.params.id,
            name: 'writing code'
        }
    });
});

router.post('/', validateBody(createHabitSchema), createHabit);

router.patch('/:id', updateHabit);

router.delete('/:id', (req, res) => {
    res.json({
        message: 'delete habit successful',
        data: {
            habitId: req.params.id,
            name: 'writing code'
        }
    });
});

router.post('/:id/complete', (req, res) => {
    res.json({
        message: 'complete habit successful',
        data: {
            habitId: req.params.id,
            name: 'writing code'
        }
    });
});

export default router;