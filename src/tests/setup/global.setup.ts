import { db } from '../../config/db.connection.ts';
import { users, habits, tags, habitTags, entries } from '../../config/db.schema.ts';
import { sql } from 'drizzle-orm';
import { execSync } from 'child_process';

export default async function setup() {
    console.log('📝Setting up the test db...');
    try {
        await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`);
        await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`);
        await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`);
        await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`);
        await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`);

        console.log('🚀 Pushing db schema using drizzle-kit...');
        execSync(`npx drizzle-kit push 
            --url='${process.env.DATABASE_URL}' 
            --schema='./src/config/db.schema.ts' 
            --dialect='postgresql'`,
            {
                stdio: 'inherit',
                cwd: process.cwd(),
            });
        console.log('✅ Test db setup complete!');
    } catch (error) {
        console.error('❌ Error setting up test db:', error);
        throw error;
    }

    return async () => {
        try {
            await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`);
            await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`);
            await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`);
            await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`);
            await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`);
            console.log('🧹 Test db teardown complete!');
            process.exit(0);
        } catch (error) {
            console.error('❌ Error tearing down test db:', error);
            throw error;
        }
    }
};
