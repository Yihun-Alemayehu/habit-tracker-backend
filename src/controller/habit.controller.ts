import type { Response } from 'express';
import { db } from '../config/db.connection.ts';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { habits, entries, habitTags, tags } from '../config/db.schema.ts';
import { eq, and, desc, inArray } from 'drizzle-orm';

export const createHabit = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { name, description, frequency, targetCount, tagIds } = req.body;
        const userId = req.user.id;
        const result = await db.transaction(async (tx) => {
            const [newHabit] = await tx.insert(habits).values({
                userId,
                name,
                description,
                frequency,
                targetCount,
            }).returning();

            if (tagIds && tagIds.length > 0) {
                const habitTagValues = tagIds.map((tagId) => ({
                    habitId: newHabit.id,
                    tagId,
                }));
                await tx.insert(habitTags).values(habitTagValues)
            }
            return newHabit;
        });

        res.status(201).json({
            message: 'Habit created successfully',
            habit: result,
        });
    } catch (error) {
        console.error('Error creating habit:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to create habit',
        });
    }
}

export const getUserHabits = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userHabitsWithTags = await db.query.habits.findMany({
            where: eq(habits.userId, req.user.id),
            with: {
                habitTags: {
                    with: {
                        tag: true,
                    },
                }
            },
            orderBy: desc(habits.createdAt),
        });

        const habitsWithTags = userHabitsWithTags.map((habit) => ({
            ...habit,
            tags: habit.habitTags.map((ht) => ht.tag),
            habitTags: undefined,
        }));

        res.json({
            message: 'User habits fetched successfully',
            habits: habitsWithTags,
        });
    } catch (error) {
        console.error('Error getting user habits:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to get user habits',
        });
    }
}

export const updateHabit = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { tagIds, ...updates } = req.body;
        const habitId = req.params.id;
        const userId = req.user.id;
        const result = await db.transaction(async (tx) => {
            const [updatedHabit] = await tx.update(habits).set({
                ...updates,
                updatedAt: new Date(),
            }).where(and(eq(habits.id, habitId), eq(habits.userId, userId))).returning();

            if(!updatedHabit) {
                return res.status(401).end();
            }

            if(tagIds !== undefined) {
                await tx.delete(habitTags).where(eq(habitTags.habitId, habitId));
            }

            if(tagIds && tagIds.length > 0) {
                const habitTagValues = tagIds.map((tagId) => ({
                    habitId: habitId,
                    tagId: tagId,
                }));
                await tx.insert(habitTags).values(habitTagValues);
            }
            
            return updatedHabit;
        });

        res.json({
            message: 'Habit updated successfully',
            habit: result,
        });
    } catch (error) {
        console.error('Error updating habit:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: 'Failed to update habit',
        });
    }
}