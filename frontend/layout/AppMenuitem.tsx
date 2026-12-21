'use client';
import Link from 'next/link';
import { Ripple } from 'primereact/ripple';
import { classNames } from 'primereact/utils';
import React, { useEffect, useState } from 'react';
import { CSSTransition } from 'react-transition-group';
import { AppMenuItemProps } from '@/types';
import { usePathname } from 'next/navigation';

const containsFinance = (item: AppMenuItemProps['item']): boolean => !!item && (!!item.to?.startsWith('/finanzas') || !!item.items?.some(containsFinance));
const containsRoute = (item: AppMenuItemProps['item'], pathname: string): boolean => !!item && (item.to === pathname || !!item.items?.some((child) => containsRoute(child, pathname)));

const AppMenuitem = (props: AppMenuItemProps) => {
    const pathname = usePathname();
    const item = props.item;
    const key = props.parentKey ? props.parentKey + '-' + props.index : String(props.index);
    const isActiveRoute = item!.to && pathname === item!.to;
    // Each parent owns its expansion; selecting a leaf never closes its ancestors.
    const [expanded, setExpanded] = useState(() => props.root || !containsFinance(item) || containsRoute(item, pathname));
    useEffect(() => {
        if (containsFinance(item) && containsRoute(item, pathname)) setExpanded(true);
    }, [item, pathname]);
    const active = item!.items ? expanded : !!isActiveRoute;

    const itemClick = (event: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
        //avoid processing disabled items
        if (item!.disabled) {
            event.preventDefault();
            return;
        }

        //execute command
        if (item!.command) {
            item!.command({ originalEvent: event, item: item });
        }

        // toggle active state
        if (item!.items) {
            event.preventDefault();
            setExpanded((value) => !value);
        }
    };

    const subMenu = item!.items && item!.visible !== false && (
        <CSSTransition timeout={{ enter: 1000, exit: 450 }} classNames="layout-submenu" in={props.root ? true : active} key={item!.label}>
            <ul>
                {item!.items.map((child, i) => {
                    return <AppMenuitem item={child} index={i} className={child.badgeClass} parentKey={key} key={child.label} />;
                })}
            </ul>
        </CSSTransition>
    );

    return (
        <li className={classNames({ 'layout-root-menuitem': props.root, 'active-menuitem': active })}>
            {props.root && item!.visible !== false && <div className="layout-menuitem-root-text">{item!.label}</div>}
            {(!item!.to || item!.items) && item!.visible !== false ? (
                <a
                    href={item!.url || '#'}
                    onClick={(e) => itemClick(e)}
                    aria-expanded={item!.items ? expanded : undefined}
                    onKeyDown={(e) => {
                        if (item!.items && e.key === ' ') {
                            e.preventDefault();
                            setExpanded((value) => !value);
                        }
                    }}
                    className={classNames(item!.class, 'p-ripple')}
                    target={item!.target}
                    tabIndex={0}
                >
                    <i className={classNames('layout-menuitem-icon', item!.icon)}></i>
                    <span className="layout-menuitem-text">{item!.label}</span>
                    {item!.items && <i className="pi pi-fw pi-angle-down layout-submenu-toggler"></i>}
                    <Ripple />
                </a>
            ) : null}

            {item!.to && !item!.items && item!.visible !== false ? (
                <Link href={item!.to} replace={item!.replaceUrl} target={item!.target} onClick={(e) => itemClick(e)} className={classNames(item!.class, 'p-ripple', { 'active-route': isActiveRoute })} tabIndex={0}>
                    <i className={classNames('layout-menuitem-icon', item!.icon)}></i>
                    <span className="layout-menuitem-text">{item!.label}</span>
                    {item!.items && <i className="pi pi-fw pi-angle-down layout-submenu-toggler"></i>}
                    <Ripple />
                </Link>
            ) : null}

            {subMenu}
        </li>
    );
};

export default AppMenuitem;
