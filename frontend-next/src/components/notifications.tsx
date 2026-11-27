'use client';

import { Toast } from 'primereact/toast';
import { Toaster, type ToasterRegionInstance } from 'primereact/toaster';

export function Notifications() {
  return (
    <Toaster.Root mode="expanded">
      <Toaster.Portal>
        <Toaster.Region as="ul" className="notifications">
          {({ toaster }: ToasterRegionInstance) => toaster?.toasts?.map(message => (
            <Toast.Root key={message.id} toast={message} className={`notification ${message.severity ?? ''}`}>
              <Toast.Content>
                <Toast.Title className="notification-title" />
                <Toast.Description />
              </Toast.Content>
            </Toast.Root>
          ))}
        </Toaster.Region>
      </Toaster.Portal>
    </Toaster.Root>
  );
}
