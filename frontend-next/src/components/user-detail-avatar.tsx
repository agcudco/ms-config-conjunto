'use client';

import axios from 'axios';
import { Avatar } from 'primereact/avatar';
import { useEffect, useState } from 'react';

export function UserDetailAvatar({ id, initials }: { id: string; initials: string }) {
  const [photo, setPhoto] = useState<{ avatar: string | null; error?: boolean }>();
  useEffect(() => {
    const controller = new AbortController();
    axios.get<{ avatar: string | null }>('/api/admin/usuarios', {
      params: { id }, signal: controller.signal,
    }).then(({ data }) => setPhoto(data)).catch(() => {
      if (!controller.signal.aborted) setPhoto({ avatar: null, error: true });
    });
    return () => controller.abort();
  }, [id]);

  return <div className="profile-avatar-row">
    <Avatar.Root className="profile-avatar">
      {photo?.avatar && <Avatar.Image className="profile-avatar" src={photo.avatar} alt="Foto del usuario" width={96} height={96} />}
      <Avatar.Fallback className="profile-avatar profile-initials" aria-label={`Iniciales del usuario: ${initials}`}>
        {initials}
      </Avatar.Fallback>
    </Avatar.Root>
    {!photo && <span role="status">Cargando foto…</span>}
    {photo?.error && <span role="status">No se pudo cargar la foto.</span>}
  </div>;
}
