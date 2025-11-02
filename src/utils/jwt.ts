import { jwtVerify, SignJWT } from 'jose';
import { createSecretKey } from 'crypto';
import env from '../../env.ts';

export interface JwtPayload {
    id: string
    email: string
    username: string
    [key: string]: string
}

export const generateToken = (payload: JwtPayload) => {
    const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8');

    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime(env.JWT_EXPIRES_IN || '7d')
        .sign(secretKey);
}

export const verifyToken = async (token: string) => {
    const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8');
    const { payload } = await jwtVerify(token,secretKey);
    return payload;
}