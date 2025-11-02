import { env as loadEnv } from 'custom-env';
import { z } from 'zod';

process.env.APP_STAGE = process.env.APP_STAGE || 'development';

const isProduction = process.env.APP_STAGE === 'production';
const isDevelopment = process.env.APP_STAGE === 'development';
const isTesting = process.env.APP_STAGE === 'test';

if (isDevelopment) {
  loadEnv();
} else if (isTesting) {
  loadEnv('test');
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_STAGE: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().positive().default(3000),
  DATABASE_URL: z.string().startsWith('postgresql://'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_ROUNDS: z.coerce.number().positive().min(10).max(20).default(12),
})

export type Env = z.infer<typeof envSchema>;

let env: Env;

try {
  env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.log('Invalid env var');
    console.error(JSON.stringify(z.treeifyError(error), null, 2))

    error.issues.forEach(err => {
      console.error(`${err.path.join('.')}: ${err.message}`);
    })

    process.exit(1);
  }

  throw error;
}

export const isProd = () => env.APP_STAGE === 'production';
export const isDev = () => env.APP_STAGE === 'development';
export const isTest = () => env.APP_STAGE === 'test';

export { env };
export default env;