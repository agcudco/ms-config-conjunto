import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';
import { uuidPattern } from '../../../lib/admin-resources';
import { authApi, bearer, sessionCookie } from '../../../lib/session';

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return NextResponse.json({ message: 'Inicia sesión para continuar.' }, { status: 401 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return NextResponse.json({ message: 'Envía el formulario en formato JSON.' }, { status: 415 });
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== 'string' || !uuidPattern.test(body.id)) {
    return NextResponse.json({ message: 'Selecciona un usuario válido.' }, { status: 400 });
  }
  try {
    await authApi.patch(`/users/${body.id}/password`, {
      password: body.password, confirmPassword: body.confirmPassword,
    }, bearer(token));
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (axios.isAxiosError(error) && status && status >= 400 && status < 500) {
      return NextResponse.json({ message: error.response?.data?.message ?? 'El servicio rechazó el cambio.' }, { status });
    }
    return NextResponse.json({ message: 'El servicio de usuarios no está disponible.' }, { status: 502 });
  }
}
