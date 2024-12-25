import { NextRequest, NextResponse } from 'next/server';
import { getValidAccessToken, Token } from "../../../lib/Token";
import { getActivity, getAllActivities } from "../../../lib/Strava";
import { generateStravaStuff } from "../../../lib/Gemini";

const STRAVA_CLIENT_ID = process.env.STRAVA_CLIENT_ID;
const AUTH_REDIRECT_URI = `${process.env.BASE_URI}/api/strava/exchange_token`;
const BK_ID = "61059475";

export async function GET(request:NextRequest) {
  const url = new URL(request.url);
  let stayOnCurrentChapter:boolean = true;
  let resetChapter:boolean=false;
  if (url.searchParams.get("stayOnCurrentChapter")) {
    stayOnCurrentChapter = (url.searchParams.get("stayOnCurrentChapter") == 'true');
  }
  if (url.searchParams.get("resetChapter")) {
    resetChapter = (url.searchParams.get("resetChapter") == 'true');
  }

  console.log(stayOnCurrentChapter);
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

  const result = await generateStravaStuff(activity, stayOnCurrentChapter, resetChapter);
  
  return NextResponse.json(result);
}