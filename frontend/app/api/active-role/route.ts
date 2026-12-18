import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
export async function GET() { return NextResponse.json({ role: cookies().get('selected_role')?.value || null }); }

export async function POST(request: NextRequest) {
    const token = cookies().get('access_token')?.value;
    if (!token) return NextResponse.json({}, { status: 401 });
    const response = await fetch(`${process.env.USERS_API_URL || 'http://localhost:3001/api/v1'}/menus/mis-roles`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!response.ok) return NextResponse.json({}, { status: response.status });
    const roles = await response.json();
    const { role } = await request.json();
    if (!roles.some((item: { rol: string }) => item.rol === role)) return NextResponse.json({}, { status: 403 });
    const result = NextResponse.json({ ok: true });
    result.cookies.set('selected_role', role, { httpOnly: true, sameSite: 'lax', path: '/' });
    return result;
}
