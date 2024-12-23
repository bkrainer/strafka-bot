import { NextResponse } from 'next/server';
import { Redis } from "@upstash/redis"
import fetch from 'node-fetch';

const STRAVA_CLIENT_ID = process.env.STRAVA_CLIENT_ID;
const STRAVA_CLIENT_SECRET = process.env.STRAVA_CLIENT_SECRET;
const AUTH_REDIRECT_URI = `${process.env.BASE_URI}/api/strava/exchange_token`;
const BK_ID = "61059475";

const ALL_ACTIVITIES_URL = "https://www.strava.com/api/v3/athlete/activities";
const ACTIVITY_BY_ID = "https://www.strava.com/api/v3/activities";

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

export async function GET() {
  const tokens = await getValidAccessToken(BK_ID) as Token;
  const access_token = tokens.access_token;

  if (!tokens) {
    // If no code is present, redirect to Strava for authentication
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${STRAVA_CLIENT_ID}&redirect_uri=${AUTH_REDIRECT_URI}&response_type=code&scope=activity:read_all,activity:write`;
    return NextResponse.redirect(authUrl);
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const activities: any = await getAllActivities(access_token);
  const activityId = activities[0]["id"];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const activity:any = await getActivity(activityId, access_token);
  
  return NextResponse.json(activity);
}
  
async function getValidAccessToken(userId: string) {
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

async function getAllActivities(access_token: string) {
  const response = await fetch(ALL_ACTIVITIES_URL, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${access_token}`}
  });

  return response.json();
}

async function getActivity(id: number, access_token: string) {
  const activity = await fetch(`${ACTIVITY_BY_ID}/${id}`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${access_token}`}
  });

  return activity.json();
}

class Token {
  access_token: string = "";
  refresh_token: string = "";
  expires_at: number = 0;
}