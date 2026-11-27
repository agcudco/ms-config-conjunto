'use client';

import type { ReactNode } from 'react';
import { Button } from 'primereact/button';
import { Dialog, type DialogRootChangeEvent } from 'primereact/dialog';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Select, type SelectValueChangeEvent } from 'primereact/select';

export type Choice = { value: string; label: string };

export function ConjuntoSelect({ label, options, value, onChange, compact = false }: {
  label: string; options: Choice[]; value: string; onChange: (value: string) => void; compact?: boolean;
}) {
  return <div className={compact ? 'conjunto-select compacto' : 'crud-field conjunto-select'}>
    {!compact && <span>{label}</span>}
    <Select.Root options={options} optionLabel="label" optionValue="value" value={value || null}
      disabled={!options.length} onValueChange={(event: SelectValueChangeEvent) => onChange(String(event.value ?? ''))}>
      <Select.Trigger type="button" className="button conjunto-select-trigger" aria-label={label}>
        <Select.Value placeholder="Seleccionar" />
        <i className="pi pi-angle-down" aria-hidden="true" />
      </Select.Trigger>
      <Select.Positioner strategy="fixed" className="conjunto-select-positioner">
        <Select.Popup className="conjunto-select-popup"><Select.List /></Select.Popup>
      </Select.Positioner>
    </Select.Root>
  </div>;
}

export function ConjuntoIcon({ label, icon, onClick, disabled, danger }: {
  label: string; icon: string; onClick: () => void; disabled?: boolean; danger?: boolean;
}) {
  return <Button type="button" className={'button icon-button' + (danger ? ' danger-icon' : '')}
    title={label} aria-label={label} disabled={disabled} onClick={onClick}>
    <i className={'pi ' + icon} aria-hidden="true" />
  </Button>;
}

export function ConjuntoDialog({ open, title, children, onClose, busy = false }: {
  open: boolean; title: string; children: ReactNode; onClose?: () => void; busy?: boolean;
}) {
  return <Dialog.Root open={open} onOpenChange={(event: DialogRootChangeEvent) => { if (!event.value && !busy) onClose?.(); }}>
    <Dialog.Portal>
      <Dialog.Backdrop className={busy ? 'backdrop conjunto-busy-backdrop' : 'backdrop'} />
      <Dialog.Positioner className={busy ? 'dialog-positioner conjunto-busy-positioner' : 'dialog-positioner'}>
        <Dialog.Popup className={busy ? 'dialog conjunto-busy' : 'dialog user-dialog'}>
          <Dialog.Title as="h2" className="dialog-title">{title}</Dialog.Title>
          {children}
        </Dialog.Popup>
      </Dialog.Positioner>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function ConjuntoProgress({ message }: { message: string }) {
  return <ConjuntoDialog open={!!message} busy title={message}>
    <Dialog.Content>
      <ProgressSpinner.Root aria-label={message} className="conjunto-spinner">
        <ProgressSpinner.Track />
        <ProgressSpinner.Range />
      </ProgressSpinner.Root>
    </Dialog.Content>
  </ConjuntoDialog>;
}
