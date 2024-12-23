import { NextResponse, NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
    const url = new URL(request.url);
    const challenge = url.searchParams.get('hub.challenge');
    return NextResponse.json({'hub.challenge': challenge});
}