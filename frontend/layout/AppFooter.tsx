/* eslint-disable @next/next/no-img-element */

import React, { useContext } from 'react';
import { LayoutContext } from './context/layoutcontext';

const AppFooter = () => {
    const { layoutConfig } = useContext(LayoutContext);

    return (
        <div className="layout-footer">
            <img src="/layout/images/primefaces.svg" alt="PrimeFaces" height="24" className="mr-2" style={{ filter: layoutConfig.colorScheme === 'light' ? undefined : 'invert(1)' }} />
            <span className="font-medium ml-2">Los Arupos · PrimeFaces</span>
        </div>
    );
};

export default AppFooter;
