import { NextResponse, NextRequest } from 'next/server';
import { getActivity, updateActivity } from '../../../../../lib/Strava';
import { getValidAccessToken } from "../../../../../lib/Token";

export async function GET(request: NextRequest) {
    const url = new URL(request.url);
    const challenge = url.searchParams.get('hub.challenge');
    return NextResponse.json({'hub.challenge': challenge});
}

export async function POST(request: NextRequest) {
    const data = await request.json();
    if (data['object_type'] === 'activity' && data['aspect_type'] === 'create') {
        const id = data['object_id'];
        const accessToken = (await getValidAccessToken(data['owner_id'])).access_token;
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const activity:any = await getActivity(id, accessToken);
        const desc:string|undefined = activity['description'] as string;
        if (desc) {
            console.log(desc);
        } else {
<<<<<<< Updated upstream
            const name = "test";
            const { id, athlete, distance, moving_time, total_elevation_gain, sport_type, kudos_count, average_speed, max_speed, calories } = activity;
            const d = JSON.stringify({ id, athlete, distance, moving_time, total_elevation_gain, sport_type, kudos_count, average_speed, max_speed, calories } );
            const response = await updateActivity(id, name, d, accessToken);
            console.log(JSON.stringify(response));
=======
            try {
                const output = await generateStravaStuff(activity);
                const structured = JSON.parse(output);
                console.log(JSON.stringify(structured));
                const name = structured.title;
                const description = structured.description + "\n\nbeep boop. this was auto-generated.";
                const response = await updateActivity(id, name, description, accessToken);
                console.log(JSON.stringify(response));
            } catch (error) {
                console.log(JSON.stringify(error));
                const name = "error";
                const { id, athlete, distance, moving_time, total_elevation_gain, sport_type, kudos_count, average_speed, max_speed, calories } = activity;
                const d = JSON.stringify({ id, athlete, distance, moving_time, total_elevation_gain, sport_type, kudos_count, average_speed, max_speed, calories } );
                const response = await updateActivity(id, name, d, accessToken);
                console.log(JSON.stringify(response));
            }
>>>>>>> Stashed changes
        }
    } else {
        console.log(data);
    }

    return NextResponse.json({});
}