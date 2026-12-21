export const financeGroups = [
    {
        label: 'Presupuestos',
        icon: 'pi pi-calculator',
        items: [
            { label: 'Rubros', slug: 'rubros', icon: 'pi pi-list' },
            { label: 'Presupuestos', slug: 'presupuestos', icon: 'pi pi-file' }
        ]
    },
    {
        label: 'Expensas',
        icon: 'pi pi-calendar',
        items: [
            { label: 'Expensas', slug: 'expensas', icon: 'pi pi-calendar' },
            { label: 'Cuotas extraordinarias', slug: 'cuotas-extraordinarias', icon: 'pi pi-file-plus' },
            { label: 'Alícuotas', slug: 'alicuotas', icon: 'pi pi-percentage' }
        ]
    },
    {
        label: 'Cobros y cartera',
        icon: 'pi pi-credit-card',
        items: [
            { label: 'Comprobantes', slug: 'comprobantes', icon: 'pi pi-receipt' },
            { label: 'Morosidad', slug: 'morosidad', icon: 'pi pi-clock' },
            { label: 'Cuentas por vivienda', slug: 'cuentas', icon: 'pi pi-home' }
        ]
    },
    {
        label: 'Fondos y cierre',
        icon: 'pi pi-wallet',
        items: [
            { label: 'Movimientos de fondos', slug: 'fondos', icon: 'pi pi-arrow-right-arrow-left' },
            { label: 'Cierres mensuales', slug: 'cierres', icon: 'pi pi-lock' }
        ]
    }
];
export const financeSections = financeGroups.flatMap((group) => group.items);
export const financeMenu = () =>
    financeGroups.map((group) => ({
        label: group.label,
        icon: group.icon,
        items: group.items.map((item) => ({ label: item.label, icon: item.icon, to: '/finanzas/' + item.slug }))
    }));
