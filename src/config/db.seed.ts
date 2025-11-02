import { db } from './db.connection.ts'
import { users, habits, entries, tags, habitTags } from './db.schema.ts'

export const seed = async () => {
    console.log('🌱 Starting database seed...')

    try {
        // Step 1: Clear existing data (order matters!)
        console.log('Clearing existing data...')
        await db.delete(entries)      // Delete entries first (foreign keys)
        await db.delete(habitTags)    // Delete junction table
        await db.delete(habits)       // Delete habits
        await db.delete(tags)         // Delete tags
        await db.delete(users)        // Delete users last

        // Step 2: Create foundation data
        console.log('Creating demo users...')

        const [demoUser] = await db
            .insert(users)
            .values({
                email: 'yihun@yize.com',
                username: 'yihunA',
                password: 'qwerty90',
                firstName: 'Yihun',
                lastName: 'Alemayehu',
            })
            .returning()

        // Step 3: Create tags for categorization
        console.log('Creating tags...')
        const [healthTag] = await db
            .insert(tags)
            .values({ name: 'Health', color: '#10B981' })
            .returning()

        const [productivityTag] = await db
            .insert(tags)
            .values({ name: 'Productivity', color: '#3B82F6' })
            .returning()

        // Step 4: Create habits with relationships
        console.log('Creating demo habits...')
        const [exerciseHabit] = await db
            .insert(habits)
            .values({
                userId: demoUser.id,
                name: 'Exercise',
                description: 'Daily workout routine',
                frequency: 'daily',
                targetCount: 1,
            })
            .returning()

        // Step 5: Create many-to-many relationships
        await db.insert(habitTags).values([
            { habitId: exerciseHabit.id, tagId: healthTag.id },
        ])

        // Step 6: Create historical completion data
        console.log('Adding completion entries...')
        const today = new Date()
        today.setHours(12, 0, 0, 0)

        // Exercise habit - completions for past 7 days
        for (let i = 0; i < 7; i++) {
            const date = new Date(today)
            date.setDate(date.getDate() - i)
            await db.insert(entries).values({
                habitId: exerciseHabit.id,
                completionDate: date,
                note: i === 0 ? 'Great workout today!' : null,
            })
        }

        // Step 7: Test relational queries
        console.log('\n🔍 Testing relational queries...')
        const userWithHabits = await db.query.users.findFirst({
            where: (users, { eq }) => eq(users.email, 'yihun@yize.com'),
            with: {
                habits: {
                    with: {
                        entries: true,
                        habitTags: {
                            with: { tag: true },
                        },
                    },
                },
            },
        })

        console.log('✅ Database seeded successfully!')
        console.log('\n📊 Seed Summary:')
        console.log(`- ${demoUser.firstName} has ${userWithHabits?.habits.length || 0} habits`)
        console.log('\n🔑 Login Credentials:')
        console.log(`Email: ${demoUser.email}`)
        console.log(`Password: ${demoUser.password}`)
        console.log(`Username: ${demoUser.username}`)
    } catch (error) {
        console.error('❌ Seed failed:', error)
        throw error
    }
}

// Run seed if this file is executed directly
const isMainModule = import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`;
if (isMainModule || process.argv[1].includes('db.seed')) {
    seed()
        .then(() => process.exit(0))
        .catch((error) => {
            console.error(error)
            process.exit(1)
        })
}

export default seed