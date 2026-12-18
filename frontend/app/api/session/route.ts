import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const base = () => process.env.USERS_API_URL || 'http://localhost:3001/api/v1';

export async function POST(request: NextRequest) {
    const body = await request.json();
    const response = await fetch(`${base()}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: body.identifier, password: body.password }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return NextResponse.json(data, { status: response.status });
    const result = NextResponse.json({ user: data.user });
    result.cookies.delete('selected_role');
    if (data.access_token || data.accessToken) result.cookies.set('access_token', data.access_token || data.accessToken, { httpOnly: true, sameSite: 'lax', path: '/', ...(body.remember ? { maxAge: data.expiresIn || 900 } : {}) });
    return result;
}

export async function DELETE() {
    const token = cookies().get('access_token')?.value;
    if (token) await fetch(`${base()}/auth/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    const result = NextResponse.json({ ok: true });
    result.cookies.delete('access_token');
    result.cookies.delete('selected_role');
    return result;
}

export async function GET() {
    const token = (await cookies()).get('access_token')?.value;
    if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
    const response = await fetch(`${base()}/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) return NextResponse.json({ authenticated: false }, { status: 401 });
    return NextResponse.json({ authenticated: true, user: await response.json() });
}
