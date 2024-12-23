import fetch from 'node-fetch';

const ALL_ACTIVITIES_URL = "https://www.strava.com/api/v3/athlete/activities";
const ACTIVITY_BY_ID = "https://www.strava.com/api/v3/activities";

export async function getAllActivities(access_token: string) {
    const response = await fetch(ALL_ACTIVITIES_URL, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${access_token}`}
    });
  
    return response.json();
  }
  
export async function getActivity(id: number, access_token: string) {
    const activity = await fetch(`${ACTIVITY_BY_ID}/${id}`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${access_token}`}
    });

    return activity.json();
}

export async function updateActivity(id: number, name: string, description: string, access_token: string) {
    const response = await fetch(`${ACTIVITY_BY_ID}/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
    });
    return response;
}