import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware.ts';

const router = Router();

router.use(authenticateToken);
router.get('/', (req,res) => {
    res.json({
        message: "get all users successful",
        data: {
            user: "user1"
        }
    });
});

router.get('/:id', (req, res) => {
    res.json({
        message: "user fetched successfully",
        data: {
            userId: req.params.id,
            name: "Yihun"
        }
    });
});

router.put('/:id', (req, res) => {
    res.json({
        message: 'User updated successfully',
        data: {
            userId: req.params.id,
            name: 'Yihun'
        }
    });
});

router.delete('/:id', (req, res) => {
    res.json({
        message: 'User deleted successfully',
        data: {
            userId: req.params.id,
            name: 'Yihun'
        }
    });
});

export default router;