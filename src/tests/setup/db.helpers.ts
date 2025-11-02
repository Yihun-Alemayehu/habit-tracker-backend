import { db } from '../../config/db.connection.ts';
import { users, habits, entries, type NewUser, type NewHabit, habitTags, tags } from '../../config/db.schema.ts';
import { generateToken } from '../../utils/jwt.ts';
import { hashPassword } from '../../utils/passwords.ts';

export const createTestUser = async (userData: Partial<NewUser> = {}) => {
    const defaultData = {
        email: `test-user-${Date.now()}-${Math.random()}@example.com`,
        username: `test-user-${Date.now()}-${Math.random()}`,
        password: 'qwerty90',
        firstName: 'Test',
        lastName: 'User',
        ...userData,
    }

    const hashedPassword = await hashPassword(defaultData.password);
    const [user] = await db.insert(users).values({
        ...defaultData,
        password: hashedPassword,
    }).returning();

    const token = generateToken({
        id: user.id,
        email: user.email,
        username: user.username,
    })

    return { user, token, rawPassword: defaultData.password };
}

export const createTestHabit = async (userId: string, habitData: Partial<NewHabit> = {}) => {
    const defaultData = {
        name: `test-habit-${Date.now()}-${Math.random()}`,
        description: 'This is a test habit',
        frequency: 'daily',
        targetCount: 1,
        ...habitData,
    }

    const [habit] = await db.insert(habits).values({
        userId,
        ...defaultData,
    }).returning();

    return habit;
}

export const cleanupDatabase = async () => {
    await db.delete(entries);
    await db.delete(habits);
    await db.delete(users);
    await db.delete(habitTags);
    await db.delete(tags);
}