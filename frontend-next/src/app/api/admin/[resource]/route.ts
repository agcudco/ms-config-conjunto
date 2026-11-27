import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';
import { uuidPattern } from '../../../../lib/admin-resources';
import { authApi, bearer, sessionCookie } from '../../../../lib/session';

type Method = 'POST' | 'PATCH' | 'DELETE';

function endpoint(resource: string, method: Method, parent: string, id: string) {
  if (resource === 'usuario-sugerido') return method === 'POST' ? '/users/username-preview' : null;
  const simple = resource === 'usuarios' ? '/users'
    : resource === 'modulos' ? '/modulos' : resource === 'roles' ? '/roles' : null;
  if (simple) return method === 'POST' ? simple : method === 'PATCH' && uuidPattern.test(id) ? simple + '/' + id : null;
  if (!uuidPattern.test(parent)) return null;
  if (resource === 'menus') {
    const base = '/modulos/' + parent + '/menus';
    return method === 'POST' ? base : method === 'PATCH' && uuidPattern.test(id) ? base + '/' + id : null;
  }
  if (resource === 'roles-usuario' || resource === 'modulos-rol') {
    const base = resource === 'roles-usuario' ? '/user-roles' : '/roles/' + parent + '/modulos';
    if (method === 'POST') return base;
    if (method === 'DELETE' && uuidPattern.test(id)) {
      return resource === 'roles-usuario' ? base + '/' + parent + '/' + id : base + '/' + id;
    }
  }
  return null;
}

async function mutate(request: NextRequest, resource: string, method: Method) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return NextResponse.json({ message: 'Inicia sesión para continuar.' }, { status: 401 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return NextResponse.json({ message: 'Envía el formulario en formato JSON.' }, { status: 415 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ message: 'Formulario inválido.' }, { status: 400 });
  }
  const { id, parent, ...fields } = body;
  const path = endpoint(resource, method, typeof parent === 'string' ? parent : '', typeof id === 'string' ? id : '');
  if (!path) return NextResponse.json({ message: 'Operación o identificador inválido.' }, { status: 400 });

  try {
    const payload = resource === 'roles-usuario' && method === 'POST' ? { ...fields, userId: parent } : fields;
    const { data, status } = await authApi.request({ method, url: path, data: method === 'DELETE' ? undefined : payload, ...bearer(token) });
    return status === 204 ? new NextResponse(null, { status }) : NextResponse.json(data, { status });
  } catch (error) {
    return serviceError(error);
  }
}

function serviceError(error: unknown) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
  if (status && status >= 400 && status < 500) {
    return NextResponse.json({ message: message ?? 'El servicio rechazó la operación.' }, { status });
  }
  return NextResponse.json({ message: 'No se pudo conectar con el servicio de usuarios.' }, { status: 502 });
}

type Context = { params: Promise<{ resource: string }> };
export async function GET(request: NextRequest, { params }: Context) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return NextResponse.json({ message: 'Inicia sesión para continuar.' }, { status: 401 });
  const id = request.nextUrl.searchParams.get('id') ?? '';
  if ((await params).resource !== 'usuarios' || !uuidPattern.test(id)) {
    return NextResponse.json({ message: 'Usuario inválido.' }, { status: 400 });
  }
  try {
    const { data } = await authApi.get(`/users/${id}/avatar`, bearer(token));
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    return serviceError(error);
  }
}

export const POST = async (request: NextRequest, { params }: Context) =>
  mutate(request, (await params).resource, 'POST');
export const PATCH = async (request: NextRequest, { params }: Context) =>
  mutate(request, (await params).resource, 'PATCH');
export const DELETE = async (request: NextRequest, { params }: Context) =>
  mutate(request, (await params).resource, 'DELETE');
