'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { conjuntoForms, fieldValue } from '../lib/conjunto-fields';
import type { ConjuntoResource, ConjuntoRow } from '../lib/conjunto-resources';
import { ConjuntoDialog, ConjuntoSelect } from './conjunto-controls';

export type Operation = { type: 'create' } | { type: 'edit' | 'view' | 'deactivate'; row: ConjuntoRow };
export type Fields = Record<string, string | number | null>;

export type SaveConjunto = (resource: ConjuntoResource, fields: Fields, id?: string) => Promise<boolean>;

export function ConjuntoRecordDialog({ resource, context, operation, onSave, onClose }: {
  resource: ConjuntoResource; context: Fields; operation: Operation; onSave: SaveConjunto; onClose: () => void;
}) {
  const definition = conjuntoForms[resource];
  const [saving, setSaving] = useState(false);
  const fields = definition.fields.map(field => field.key === 'tipoUnidad' && (context.pisoId || context.bloqueId)
    ? { ...field, values: field.values?.filter(([value]) => value !== 'CASA') } : field);
  const editableFields = fields.filter(field => !Object.hasOwn(context, field.key));
  const row = 'row' in operation ? operation.row : undefined;
  const record = row;
  const [form, setForm] = useState<Record<string, string>>(() => Object.fromEntries(editableFields.map(field => [
      field.key, String(record?.[field.key] ?? (field.key === 'estado' ? 'ACTIVO'
        : field.key === 'estadoOcupacion' ? 'DISPONIBLE' : '')),
    ])));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (operation.type === 'view' || saving) return;
    const payload: Fields = { ...context };
    for (const field of editableFields) {
      const value = form[field.key]?.trim();
      if (field.required && !value) return;
      payload[field.key] = !value ? null : field.number ? Number(value) : value;
    }
    if (operation.type === 'deactivate') payload.estado = 'INACTIVO';
    setSaving(true);
    try {
      if (await onSave(resource, payload, row?.id)) onClose();
    } finally {
      setSaving(false);
    }
  }

  const dialogTitle = operation?.type === 'view' ? 'Información del registro'
    : operation?.type === 'create' ? 'Nuevo registro'
      : operation?.type === 'deactivate' ? 'Confirmar desactivación' : 'Editar registro';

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
          {operation.type === 'deactivate' ? <p>¿Desactivar el registro <strong>{row?.nombre ?? row?.codigo ?? row?.numeroNivel}</strong>?</p>
            : <div className="role-form profile-columns">
              {editableFields.map(field => field.values
                ? <ConjuntoSelect key={field.key} label={field.label} value={form[field.key] ?? ''}
                  options={field.values.map(([value, label]) => ({ value, label }))}
                  onChange={value => setForm(previous => ({ ...previous, [field.key]: value }))} />
                : <label key={field.key} className="crud-field">{field.label}
                  <InputText type={field.number ? 'number' : 'text'} value={form[field.key] ?? ''}
                    required={field.required} maxLength={field.maxLength} min={field.number?.min} max={field.number?.max}
                    step={field.number?.step} onChange={(event: ChangeEvent<HTMLInputElement>) => {
                      const value = event.target.value;
                      setForm(previous => ({ ...previous, [field.key]: value }));
                    }} />
                </label>)}
            </div>}
        </Dialog.Content>
        <Dialog.Footer className="actions">
          <Button type="button" className="button session-button" disabled={saving} onClick={() => onClose()}>
            <i className="pi pi-times" aria-hidden="true" />Cancelar
          </Button>
          <Button type="submit" className="button primary session-button" disabled={saving ||
            (operation.type !== 'deactivate' && editableFields.some(field => field.required && !form[field.key]?.trim()))}>
            <i className={operation.type === 'deactivate' ? 'pi pi-ban' : 'pi pi-save'} aria-hidden="true" />
            {operation.type === 'deactivate' ? 'Desactivar' : 'Guardar'}
          </Button>
        </Dialog.Footer>
      </form>}
    </ConjuntoDialog>
  );
}
