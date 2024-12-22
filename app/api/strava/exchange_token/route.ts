import { NextResponse, NextRequest } from 'next/server';
import { Redis } from "@upstash/redis"

const STRAVA_CLIENT_ID = process.env.STRAVA_CLIENT_ID;
const STRAVA_CLIENT_SECRET = process.env.STRAVA_CLIENT_SECRET;

const redis = new Redis({
    url: process.env.KV_REST_API_URL,
    token: process.env.KV_REST_API_TOKEN,
});

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    try {
        // Exchange the code for an access token
        const tokenResponse = await fetch('https://www.strava.com/oauth/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client_id: STRAVA_CLIENT_ID,
            client_secret: STRAVA_CLIENT_SECRET,
            code,
            grant_type: 'authorization_code',
          }),
        });
    
        if (!tokenResponse.ok) {
          throw new Error('Failed to exchange code for token');
        }
    
        const { access_token, refresh_token, expires_at, athlete } = await tokenResponse.json();

        console.log(JSON.stringify(athlete));
    
        // Store the tokens using the athlete's ID as the key
        await redis.set(`strava:${athlete.id}`, { access_token, refresh_token, expires_at });
        return NextResponse.json({ access_token, refresh_token, expires_at, athlete }, { status: 200 } );
    } catch (error) {
        console.log(error)
        return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
    }
}