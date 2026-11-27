'use client';

import axios from 'axios';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { conjuntoForms, fieldValue } from '../lib/conjunto-fields';
import type { ConjuntoResource, ConjuntoRow } from '../lib/conjunto-resources';
import { ConjuntoDialog, ConjuntoSelect } from './conjunto-controls';

export type Operation = { type: 'create' } | { type: 'edit' | 'view' | 'deactivate' | 'activate'; row: ConjuntoRow };
export type Fields = Record<string, string | number | null>;

export type SaveConjunto = (resource: ConjuntoResource, fields: Fields, id?: string) => Promise<boolean>;

export function ConjuntoRecordDialog({ resource, context, operation, onSave, onClose, etapaCodigo }: {
  resource: ConjuntoResource; context: Fields; operation: Operation; onSave?: SaveConjunto; onClose: () => void; etapaCodigo?: string;
}) {
  const definition = conjuntoForms[resource];
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState('');
  const [previewError, setPreviewError] = useState('');
  const generateCode = resource === 'etapas' && operation.type === 'create';
  const conjuntoId = context.conjuntoId;
  useEffect(() => {
    if (!generateCode) return;
    const controller = new AbortController();
    axios.get<{ codigo: string }>('/api/conjunto/etapas', {
      params: { siguienteCodigo: conjuntoId }, signal: controller.signal,
    }).then(({ data }) => setPreview(data.codigo)).catch(error => {
      if (!controller.signal.aborted) setPreviewError(
        axios.isAxiosError(error) && typeof error.response?.data?.message === 'string'
          ? error.response.data.message : 'No se pudo consultar el código de la etapa.');
    });
    return () => controller.abort();
  }, [generateCode, conjuntoId]);
  const fields = definition.fields.map(field => {
    if (resource === 'etapas' && field.key === 'descripcion') return { ...field, label: 'Observaciones' };
    if (field.key === 'tipoUnidad' && (context.pisoId || context.bloqueId)) {
      return { ...field, values: field.values?.filter(([value]) => value !== 'CASA') };
    }
    return field;
  });
  const editableFields = fields.filter(field => !Object.hasOwn(context, field.key) &&
    !(resource === 'etapas' && (field.key === 'codigo' || field.key === 'nombre')) &&
    !(resource === 'manzanas' && (field.key === 'codigo' || (field.key === 'nombre' && operation.type !== 'create'))));
  const row = 'row' in operation ? operation.row : undefined;
  const record = row;
  const [form, setForm] = useState<Record<string, string>>(() => Object.fromEntries(editableFields.map(field => [
      field.key, String(record?.[field.key] ?? (field.key === 'estado' ? 'ACTIVO'
        : field.key === 'estadoOcupacion' ? 'DISPONIBLE' : '')),
    ])));
  const nombreManzana = form.nombre ?? '';
  const numeroEtapa = etapaCodigo?.match(/^(?:ETP-|E)(\d{1,3})$/i)?.[1];
  const sufijo = /^[A-Z]{1,3}$/.test(nombreManzana) ? nombreManzana.padStart(3, '0')
    : /^[1-9]\d{0,2}$/.test(nombreManzana) ? nombreManzana.padStart(3, '0') : '';
  const codigoManzana = numeroEtapa ? 'ETP' + numeroEtapa.padStart(3, '0') + 'MZN' + sufijo : '';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onSave || operation.type === 'view' || saving || (generateCode && !preview)) return;
    if (resource === 'manzanas' && operation.type === 'create' && (!numeroEtapa || !sufijo)) return;
    const payload: Fields = { ...context };
    for (const field of editableFields) {
      const value = form[field.key]?.trim();
      if (field.required && !value) return;
      payload[field.key] = !value ? null : field.number ? Number(value) : value;
    }
    if (operation.type === 'deactivate') payload.estado = 'INACTIVO';
    if (operation.type === 'activate') payload.estado = 'ACTIVO';
    setSaving(true);
    try {
      if (await onSave(resource, payload, row?.id)) onClose();
    } finally {
      setSaving(false);
    }
  }

  const dialogTitle = operation?.type === 'view' ? 'Información del registro'
    : operation?.type === 'create' ? 'Nuevo registro'
      : operation?.type === 'deactivate' ? 'Confirmar desactivación' : operation?.type === 'activate' ? 'Confirmar habilitación' : 'Editar registro';

  return (
    <ConjuntoDialog open title={dialogTitle} onClose={() => { if (!saving) onClose(); }}>
      {operation?.type === 'view' && row ? <>
        <Dialog.Content><dl className="profile-details profile-columns">
          {fields.map(field => <div key={field.key}><dt>{field.label}</dt><dd>{fieldValue(row, field)}</dd></div>)}
        </dl></Dialog.Content>
        <Dialog.Footer className="actions"><Button type="button" className="button session-button" onClick={() => onClose()}>
          <i className="pi pi-times" aria-hidden="true" />Cerrar
        </Button></Dialog.Footer>
      </> : operation && <form onSubmit={submit}>
        <Dialog.Content>
          {operation.type === 'deactivate' || operation.type === 'activate' ? <p>¿{operation.type === 'activate' ? 'Habilitar' : 'Desactivar'} el registro <strong>{row?.nombre ?? row?.codigo ?? row?.numeroNivel}</strong>?</p>
            : <div className="role-form profile-columns">
              {resource === 'etapas' && <>
                <label className="crud-field">Código
                  <InputText value={row?.codigo ?? preview} placeholder={generateCode && !previewError ? 'Consultando…' : undefined} disabled />
                  {previewError && <span role="alert" className="form-error">{previewError}</span>}
                </label>
                <label className="crud-field">Nombre
                  <InputText value={row?.nombre ?? (preview ? 'Etapa ' + Number(preview.slice(4)) : '')} disabled />
                </label>
              </>}
              {resource === 'manzanas' && <>
                <label className="crud-field">Código
                  <InputText value={row?.codigo ?? codigoManzana} disabled />
                </label>
                {operation.type !== 'create' && <label className="crud-field">Nombre
                  <InputText value={row?.nombre ?? ''} disabled />
                </label>}
              </>}
              {editableFields.map(field => field.values
                ? <ConjuntoSelect key={field.key} label={field.label} value={form[field.key] ?? ''}
                  options={field.values.map(([value, label]) => ({ value, label }))}
                  onChange={value => setForm(previous => ({ ...previous, [field.key]: value }))} />
                : <label key={field.key} className="crud-field">{field.label}
                  <InputText type={field.number ? 'number' : 'text'} value={form[field.key] ?? ''}
                    required={field.required || (resource === 'manzanas' && field.key === 'nombre')}
                    maxLength={resource === 'manzanas' && field.key === 'nombre' ? 3 : field.maxLength}
                    aria-describedby={resource === 'manzanas' && field.key === 'nombre' ? 'manzana-nombre-ayuda' : undefined}
                    min={field.number?.min} max={field.number?.max}
                    step={field.number?.step} onChange={(event: ChangeEvent<HTMLInputElement>) => {
                      const value = event.target.value;
                      setForm(previous => ({ ...previous, [field.key]: value }));
                    }} />
                  {resource === 'manzanas' && field.key === 'nombre' && <small id="manzana-nombre-ayuda">
                    Ingresa un número del 1 al 999 o de una a tres letras mayúsculas, siguiendo la secuencia de la etapa.
                  </small>}
                </label>)}
            </div>}
        </Dialog.Content>
        <Dialog.Footer className="actions">
          <Button type="button" className="button session-button" disabled={saving} onClick={() => onClose()}>
            <i className="pi pi-times" aria-hidden="true" />Cancelar
          </Button>
          <Button type="submit" className="button primary session-button" disabled={saving || (generateCode && !preview) ||
            (resource === 'manzanas' && operation.type === 'create' && (!numeroEtapa || !sufijo)) ||
            (operation.type === 'edit' || operation.type === 'create') && editableFields.some(field => field.required && !form[field.key]?.trim())}>
            <i className={operation.type === 'deactivate' ? 'pi pi-ban' : operation.type === 'activate' ? 'pi pi-check' : 'pi pi-save'} aria-hidden="true" />
            {operation.type === 'deactivate' ? 'Desactivar' : operation.type === 'activate' ? 'Habilitar' : 'Guardar'}
          </Button>
        </Dialog.Footer>
      </form>}
    </ConjuntoDialog>
  );
}
