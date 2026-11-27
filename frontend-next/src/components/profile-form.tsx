'use client';

import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { PrimeReactProvider } from '@primereact/core';
import { Avatar } from 'primereact/avatar';
import { Button } from 'primereact/button';
import { FileUpload, type FileUploadHandlerEvent } from 'primereact/fileupload';
import { InputText } from 'primereact/inputtext';
import { toast } from 'primereact/toaster';
import { Notifications } from './notifications';

export type UserProfile = {
  username: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  fechaNacimiento: string;
  avatar: string | null;
  roles: string[];
};

async function encodeAvatar(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error('Selecciona una imagen JPEG, PNG o WebP de hasta 10 MB.');
  }
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('No se pudo leer la imagen.'); });
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 240;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No se pudo preparar la imagen.');
    const size = Math.min(bitmap.width, bitmap.height);
    context.fillStyle = '#fff';
    context.fillRect(0, 0, 240, 240);
    context.drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, 240, 240);
    const avatar = canvas.toDataURL('image/jpeg', .78);
    if (avatar.length > 65536) throw new Error('La imagen resultante supera el tamaño permitido.');
    return avatar;
  } finally {
    bitmap.close();
  }
}

export function ProfileForm({ profile }: { profile: UserProfile }) {
  const [avatar, setAvatar] = useState(profile.avatar);
  const [busy, setBusy] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || loadingImage) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await axios.patch('/api/profile', { ...values, avatar });
      toast.success({ title: 'Perfil actualizado' });
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error({ title: 'No se pudo actualizar el perfil',
        description: Array.isArray(message) ? message.join(' ') : message ?? 'Inténtalo de nuevo.' });
    } finally {
      setBusy(false);
    }
  }

  async function choose(file: File) {
    setLoadingImage(true);
    try {
      setAvatar(await encodeAvatar(file));
    } catch (error) {
      toast.error({ title: 'Imagen no válida', description: error instanceof Error ? error.message : undefined });
    } finally {
      setLoadingImage(false);
    }
  }

  return <PrimeReactProvider>
    <div className="profile-avatar-row">
      <Avatar.Root className="profile-avatar">
        {avatar && <Avatar.Image className="profile-avatar" src={avatar} alt="Foto de perfil" width={96} height={96} />}
        <Avatar.Fallback className="profile-avatar profile-initials" aria-hidden="true">
          {profile.nombres.charAt(0)}{profile.apellidos.charAt(0)}
        </Avatar.Fallback>
      </Avatar.Root>
      <div className="role-form">
        <FileUpload.Root className="profile-fileupload" accept="image/jpeg,image/png,image/webp" maxFileSize={10 * 1024 * 1024}
          multiple={false} disabled={busy || loadingImage} auto customUpload
          onError={() => toast.error({ title: 'Imagen no válida', description: 'Selecciona una imagen JPEG, PNG o WebP de hasta 10 MB.' })}
          uploadHandler={({ files, options }: FileUploadHandlerEvent) => {
            const file = files[0];
            if (file) void choose(file).finally(() => options.clear());
          }}>
          <FileUpload.Content className="profile-dropzone">
            <FileUpload.Trigger type="button" className="button session-button" disabled={busy || loadingImage}>
              <i className="pi pi-image" aria-hidden="true" />
              {loadingImage ? 'Preparando foto…' : 'Cambiar foto'}
            </FileUpload.Trigger>
            <small>O arrastra una foto aquí</small>
          </FileUpload.Content>
        </FileUpload.Root>
        {avatar && <Button type="button" className="button session-button" disabled={busy || loadingImage}
          onClick={() => setAvatar(null)}><i className="pi pi-trash" aria-hidden="true" />Quitar foto</Button>}
      </div>
    </div>
    <dl className="profile-details profile-columns">
      <div><dt>Usuario</dt><dd>{profile.username}</dd></div>
      <div><dt>Roles</dt><dd>{profile.roles.join(', ') || 'Sin roles asignados'}</dd></div>
    </dl>
    <form onSubmit={save} className="role-form profile-columns">
      <label className="crud-field">Nombres<InputText name="nombres" required minLength={2} maxLength={100} defaultValue={profile.nombres} /></label>
      <label className="crud-field">Apellidos<InputText name="apellidos" required minLength={2} maxLength={100} defaultValue={profile.apellidos} /></label>
      <label className="crud-field">Correo electrónico<InputText name="email" type="email" required maxLength={150} defaultValue={profile.email} /></label>
      <label className="crud-field">Teléfono<InputText name="telefono" type="tel" required pattern="[0-9]{10}" defaultValue={profile.telefono} /></label>
      <label className="crud-field">Fecha de nacimiento<InputText name="fechaNacimiento" type="date" required defaultValue={profile.fechaNacimiento.slice(0, 10)} /></label>
      <div className="actions profile-form-actions"><Button type="submit" className="button primary session-button" disabled={busy || loadingImage}>
        <i className="pi pi-save" aria-hidden="true" />
        {busy ? 'Guardando…' : 'Guardar perfil'}
      </Button></div>
    </form>
    <Notifications />
  </PrimeReactProvider>;
}
