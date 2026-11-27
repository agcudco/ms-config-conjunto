import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';
import { authApi, bearer, sessionCookie } from '../../../lib/session';

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return NextResponse.json({ message: 'Inicia sesión para editar tu perfil.' }, { status: 401 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return NextResponse.json({ message: 'Envía el formulario en formato JSON.' }, { status: 415 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ message: 'Formulario inválido.' }, { status: 400 });
  }
  try {
    const { data } = await authApi.patch('/users/me', body, bearer(token));
    return NextResponse.json(data);
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (axios.isAxiosError(error) && status && status >= 400 && status < 500) {
      return NextResponse.json({ message: error.response?.data?.message ?? 'No se pudo actualizar el perfil.' }, { status });
    }
    return NextResponse.json({ message: 'El servicio de usuarios no está disponible.' }, { status: 502 });
  }
}
