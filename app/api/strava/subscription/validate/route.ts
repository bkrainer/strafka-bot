import { NextResponse, NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
    const url = new URL(request.url);
    const challenge = url.searchParams.get('hub.challenge');
    return NextResponse.json({'hub.challenge': challenge});
}

export async function POST(request: NextRequest) {
    const data = await request.json();

    console.log(data);

    return NextResponse.json({});
}