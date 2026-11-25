import React, { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { getProPage, subscribeProPages } from './registry.js';
import { isProActive } from './features.js';
import * as ui from '../components/ui.jsx';
import * as icons from '../components/icons.jsx';

/**
 * Renders a Pro screen.
 *  - Pro active and screen registered  -> the real Pro screen.
 *  - Pro active but screen missing      -> short wait, then an "update Pro" notice.
 *  - Pro not active                     -> the upsell fallback passed in.
 */
const ProSlot = ( { slug, fallback, ...extraProps } ) => {
    const [ , force ]           = useState( 0 );
    const [ waited, setWaited ] = useState( false );
    const active = isProActive();

    useEffect( () => subscribeProPages( () => force( ( n ) => n + 1 ) ), [] );

    useEffect( () => {
        const timer = setTimeout( () => setWaited( true ), 2500 );
        return () => clearTimeout( timer );
    }, [] );

    if ( ! active ) {
        return fallback;
    }

    const Page = getProPage( slug );
    if ( Page ) {
        return <Page ui={ ui } icons={ icons } { ...extraProps } />;
    }

    if ( ! waited ) {
        return (
            <div className="capms-settings-wrapper">
                <ui.Skeleton height={ 220 } />
            </div>
        );
    }

    return (
        <div className="capms-settings-wrapper">
            <ui.Notice tone="warning">
                { __( 'The Pro module for this screen could not be loaded. Please update Captain Media Shield Pro to the latest version and reload this page.', 'captain-media-shield' ) }
            </ui.Notice>
        </div>
    );
};

export default ProSlot;
