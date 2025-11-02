import type { Request, Response } from 'express';
import { db } from '../config/db.connection.ts';
import { users } from '../config/db.schema.ts';
import { hashPassword } from '../utils/passwords.ts';
import { generateToken } from '../utils/jwt.ts';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';

export const signUp = async (req: Request, res: Response) => {
    try {
        const hashedPassword = await hashPassword(req.body.password);
        const [user] = await db.insert(users).values({
            ...req.body,
            password: hashedPassword,
        }).returning({
            id: users.id,
            email: users.email,
            username: users.username,
            firstName: users.firstName,
            lastName: users.lastName,
            createdAt: users.createdAt
        });

        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        });

        res.status(201).json({
            message: 'User registered successfully',
            user,
            token
        });
    } catch (error) {
        console.error('Error in register:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to register user'
        });
    }
}

export const signIn = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await db.query.users.findFirst({
            where: eq(users.email, email),
        });

        if (!user) {
            return res.status(401).json({
                error: 'Invalid credentials'
            });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                error: 'Invalid credentials'
            });
        }

        const token = await generateToken({
            id: user.id,
            email: user.email,
            username: user.username
        });

        return res.status(201).json({
            message: 'User signed in successfully',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                createdAt: user.createdAt
            },
            token
        });

    } catch (error) {
        console.error('Error in signIn:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to sign in user'
        });
    }
}