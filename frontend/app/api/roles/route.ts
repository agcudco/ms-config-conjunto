import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
    const token = (await cookies()).get('access_token')?.value;
    if (!token) return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
    const base = process.env.USERS_API_URL || 'http://localhost:3001/api/v1';
    const response = await fetch(`${base}/menus/mis-roles`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    return new NextResponse(response.body, { status: response.status, headers: { 'content-type': 'application/json' } });
}
