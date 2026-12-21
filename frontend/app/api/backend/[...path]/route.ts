import { NextRequest, NextResponse } from 'next/server';

async function proxy(request: NextRequest, path: string[]) {
    const token = request.cookies.get('access_token')?.value;
    if (!token) return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
    request.headers.set('authorization', `Bearer ${token}`);
    const targetBase = path[0] === 'conjunto' ? process.env.CONJUNTO_API_URL || 'http://localhost:8080/api/v1' : process.env.USERS_API_URL || 'http://localhost:3001/api/v1';
    const target = `${targetBase}/${path.slice(1).join('/')}${request.nextUrl.search}`;
    const response = await fetch(target, { method: request.method, headers: { 'Content-Type': request.headers.get('content-type') || 'application/json', ...(request.headers.get('authorization') ? { authorization: request.headers.get('authorization')! } : {}) }, body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text(), cache: 'no-store' });
    return new NextResponse(response.body, { status: response.status, headers: { 'content-type': response.headers.get('content-type') || 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...(response.headers.get('content-disposition') ? { 'content-disposition': response.headers.get('content-disposition')! } : {}) } });
}
export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return proxy(request, (await context.params).path); }
export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return proxy(request, (await context.params).path); }
export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return proxy(request, (await context.params).path); }
export async function PATCH(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return proxy(request, (await context.params).path); }
export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) { return proxy(request, (await context.params).path); }
