import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';
import { authApi, bearer, sessionCookie } from '../../../lib/session';
import { panelCookie } from '../../../lib/panel-location';

export async function POST(request: NextRequest) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return NextResponse.json({ message: 'Envía las credenciales en JSON.' }, { status: 415 });
  }
  const body = await request.json().catch(() => null);
  if (typeof body?.identifier !== 'string' || typeof body?.password !== 'string') {
    return NextResponse.json({ message: 'Completa el usuario y la contraseña.' }, { status: 400 });
  }

  try {
    const { data } = await authApi.post<{ accessToken: string; expiresIn: number }>('/auth/login', {
      identifier: body.identifier,
      password: body.password,
    });
    const response = NextResponse.json({ authenticated: true });
    response.cookies.delete(panelCookie);
    response.cookies.set(sessionCookie, data.accessToken, {
      httpOnly: true,
      sameSite: 'strict',
      secure: request.nextUrl.protocol === 'https:',
      path: '/',
      maxAge: data.expiresIn,
    });
    return response;
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const message = status === 401 ? 'El usuario o la contraseña no son válidos.'
      : status === 429 ? 'Demasiados intentos. Vuelve a intentarlo en un minuto.'
      : status === 400 ? 'Verifica el usuario y la contraseña ingresados.'
      : 'No se pudo conectar con el servicio de usuarios.';
    return NextResponse.json({ message }, {
      status: status === 400 || status === 401 || status === 429 ? status : 502,
    });
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (token) {
    try {
      await authApi.post('/auth/logout', undefined, bearer(token));
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) {
        return NextResponse.json({ message: 'No se pudo cerrar la sesión. Inténtalo de nuevo.' }, { status: 502 });
      }
    }
  }
  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete(sessionCookie);
  response.cookies.delete(panelCookie);
  return response;
}
