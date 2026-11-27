import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';
import { authApi, bearer, sessionCookie } from '../../../lib/session';

async function mutate(request: NextRequest, method: 'POST' | 'PATCH') {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return NextResponse.json({ message: 'Inicia sesión para gestionar roles.' }, { status: 401 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return NextResponse.json({ message: 'Envía el formulario en formato JSON.' }, { status: 415 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ message: 'Formulario inválido.' }, { status: 400 });
  }

  const { id, ...payload } = body;
  if (method === 'PATCH' && (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) {
    return NextResponse.json({ message: 'El identificador del rol es inválido.' }, { status: 400 });
  }

  try {
    const path = method === 'POST' ? '/roles' : `/roles/${id}`;
    const { data, status } = await authApi.request({ method, url: path, data: payload, ...bearer(token) });
    return NextResponse.json(data, { status });
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
    if (status && status >= 400 && status < 500) {
      return NextResponse.json({ message: message ?? 'No se pudo guardar el rol.' }, { status });
    }
    return NextResponse.json({ message: 'No se pudo conectar con el servicio de usuarios.' }, { status: 502 });
  }
}

export function POST(request: NextRequest) {
  return mutate(request, 'POST');
}

export function PATCH(request: NextRequest) {
  return mutate(request, 'PATCH');
}
