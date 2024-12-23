import { Redis } from "@upstash/redis"

const STRAVA_CLIENT_ID = process.env.STRAVA_CLIENT_ID;
const STRAVA_CLIENT_SECRET = process.env.STRAVA_CLIENT_SECRET;

const redis = new Redis({
    url: process.env.KV_REST_API_URL,
    token: process.env.KV_REST_API_TOKEN,
  });

export async function getValidAccessToken(userId: string) {
    const t: Token = await redis.get(`strava:${userId}`) as Token;
    if (!t) {
        return t;
    }

    let { access_token, refresh_token, expires_at } = t;

    // If the access token is expired, refresh it
    if (Date.now() > expires_at * 1000) {
        const newTokens: Token = await refreshToken(refresh_token) as Token;
        access_token = newTokens.access_token;
        refresh_token = newTokens.refresh_token;
        expires_at = newTokens.expires_at;

        // Store the new tokens
        await redis.set(`strava:${userId}`, { access_token, refresh_token, expires_at });
        return newTokens;
    }

    return t;
}

async function refreshToken(refresh_token: string) {
    const response = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
        client_id: STRAVA_CLIENT_ID,
        client_secret: STRAVA_CLIENT_SECRET,
        refresh_token,
        grant_type: 'refresh_token',
        }),
    });

    if (!response.ok) {
        throw new Error('Failed to refresh token');
    }

    return response.json();
}

export class Token {
    access_token: string = "";
    refresh_token: string = "";
    expires_at: number = 0;
  }