import type { Request, Response, NextFunction } from 'express';
import { verifyToken, type JwtPayload } from '../utils/jwt.ts';

export interface AuthenticatedRequest extends Request {
    user?: JwtPayload;
}

export const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader?.split(' ')[1];
        if(!token){
            return res.status(401).json({
                error: 'Bad Request',
                message: 'Token is required'
            });
        }
        const payload = await verifyToken(token) as JwtPayload;
        req.user = payload;
        next();
    } catch (error) {
        console.error('Error in authenticateToken:', error);
        res.status(401).json({
            error: 'Authentication required',
            message: 'Please provide a valid token'
        });
    }
}