import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';
import { uuidPattern } from '../../../../lib/admin-resources';
import { conjuntoResources, type ConjuntoResource } from '../../../../lib/conjunto-resources';
import { bearer, sessionCookie } from '../../../../lib/session';

const conjuntoApi = axios.create({
  baseURL: process.env.CONJUNTO_API_URL ?? 'http://127.0.0.1:8080/api/v1',
  timeout: 8000,
  maxRedirects: 0,
});

type Context = { params: Promise<{ resource: string }> };
type Method = 'GET' | 'POST' | 'PUT';

async function forward(request: NextRequest, { params }: Context, method: Method) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return NextResponse.json({ message: 'Inicia sesión para continuar.' }, { status: 401 });

  const { resource } = await params;
  const id = request.nextUrl.searchParams.get('id');
  const conjuntoId = request.nextUrl.searchParams.get('siguienteCodigo');
  const preview = conjuntoId !== null;
  if (!conjuntoResources.includes(resource as ConjuntoResource) ||
      (preview && (method !== 'GET' || resource !== 'etapas' || !uuidPattern.test(conjuntoId))) ||
      (method === 'PUT' ? !id || !uuidPattern.test(id) : id !== null)) {
    return NextResponse.json({ message: 'Recurso o identificador inválido.' }, { status: 400 });
  }

  let body: unknown;
  if (method !== 'GET') {
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
      return NextResponse.json({ message: 'Envía el formulario en formato JSON.' }, { status: 415 });
    }
    body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ message: 'Formulario inválido.' }, { status: 400 });
    }
  }

  try {
    const { data, status } = await conjuntoApi.request({
      method,
      url: '/' + resource + (preview ? '/siguiente-codigo' : id ? '/' + id : ''),
      data: body,
      params: preview ? { conjuntoId }
        : method === 'GET' ? { pagina: request.nextUrl.searchParams.get('pagina') ?? '1', tamano: 100 } : undefined,
      ...bearer(token),
    });
    return NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    const response = axios.isAxiosError(error) ? error.response : undefined;
    const status = response?.status ?? 502;
    const message = response?.data?.detalle ?? response?.data?.message ?? response?.data?.detail;
    const fallback = status === 403 ? 'Tu cuenta no tiene permiso para gestionar conjuntos.'
      : status === 401 ? 'Tu sesión ha expirado.'
        : 'No se pudo completar la operación en Gestión de Conjuntos.';
    return NextResponse.json({ message: typeof message === 'string' ? message : fallback }, { status });
  }
}

export const GET = (request: NextRequest, context: Context) => forward(request, context, 'GET');
export const POST = (request: NextRequest, context: Context) => forward(request, context, 'POST');
export const PUT = (request: NextRequest, context: Context) => forward(request, context, 'PUT');
