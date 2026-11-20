import React, { useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { IconTrash, IconLayers, IconImage, IconShield } from '../../components/icons.jsx';

export const TABS = () => [
    { id: 'unused',     label: __( 'Unused Media', 'captain-media-shield' ),           icon: <IconTrash /> },
    { id: 'duplicates', label: __( 'Duplicate Files', 'captain-media-shield' ),        icon: <IconLayers /> },
    { id: 'thumbs',     label: __( 'Unused Thumbnails', 'captain-media-shield' ),      icon: <IconImage /> },
    { id: 'safety',     label: __( 'Safety Archive (deleted/)', 'captain-media-shield' ), icon: <IconShield /> },
];

export const useScanState = () => {
    const cancel                = useRef( false );
    const [ state, setState ]   = useState( 'idle' ); // idle | scanning | done
    const [ progress, setProg ] = useState( { done: 0, total: 0 } );
    const [ label, setLabel ]   = useState( '' );
    const [ error, setError ]   = useState( '' );
    return { cancel, state, setState, progress, setProg, label, setLabel, error, setError };
};

export const toggle = ( set, id ) => {
    const next = new Set( set );
    if ( next.has( id ) ) next.delete( id ); else next.add( id );
    return next;
};
