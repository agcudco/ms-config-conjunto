import { NextResponse } from 'next/server';

export async function GET() {
    const users = process.env.USERS_API_URL || 'http://localhost:3001/api/v1';
    const conjunto = process.env.CONJUNTO_API_URL || 'http://localhost:8080/api/v1';
    const [u, c] = await Promise.allSettled([fetch(`${users}/health`, { cache: 'no-store' }), fetch(`${conjunto}/actuator/health`, { cache: 'no-store' })]);
    return NextResponse.json({ users: u.status === 'fulfilled' && u.value.ok, conjunto: c.status === 'fulfilled' && c.value.ok }, { status: u.status === 'fulfilled' && u.value.ok ? 200 : 503 });
}
