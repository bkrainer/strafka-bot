import { NextResponse, NextRequest } from 'next/server';
import { Redis } from "@upstash/redis"

const STRAVA_CLIENT_ID = process.env.STRAVA_CLIENT_ID;
const STRAVA_CLIENT_SECRET = process.env.STRAVA_CLIENT_SECRET;
const AUTH_REDIRECT_URI = `${process.env.BASE_URI}/api/strava/exchange_token`;
const BK_ID = "61059475";

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  const tokens = await getValidAccessToken(BK_ID);

  if (!tokens) {
    // If no code is present, redirect to Strava for authentication
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${STRAVA_CLIENT_ID}&redirect_uri=${AUTH_REDIRECT_URI}&response_type=code&scope=activity:read_all,activity:write`;
    return NextResponse.redirect(authUrl);
  }

  return NextResponse.json(tokens);
}
  
async function getValidAccessToken(userId: string) {
  const tokens = await redis.get(`strava:${userId}`);
  if (!tokens) {
    return tokens;
  }
  
  let { access_token, refresh_token, expires_at } = tokens;

  // If the access token is expired, refresh it
  if (Date.now() > expires_at * 1000) {
    const newTokens = await refreshToken(refresh_token);
    access_token = newTokens.access_token;
    refresh_token = newTokens.refresh_token;
    expires_at = newTokens.expires_at;

    // Store the new tokens
    await redis.set(`strava:${userId}`, { access_token, refresh_token, expires_at });
  }

  return tokens;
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
