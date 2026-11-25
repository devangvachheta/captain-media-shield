/**
 * MultiSelect
 *
 * Chip-based multi-select for a fixed list of options. Selected options render as removable
 * chips in the box; clicking the box opens a dropdown of the remaining options to add.
 *
 * The dropdown is rendered via a portal into document.body.
 */

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { __ } from '@wordpress/i18n';
import './multi_select.scss';

const MultiSelect = ( { options = [], value = [], onChange, placeholder = '', disabled = false } ) => {
    const [ open, setOpen ] = useState( false );
    const [ pos, setPos ]   = useState( null );
    const wrapRef = useRef( null );
    const boxRef  = useRef( null );

    const updatePosition = () => {
        if ( ! boxRef.current ) return;
        const rect = boxRef.current.getBoundingClientRect();
        setPos( {
            top:   rect.bottom + window.scrollY + 4,
            left:  rect.left + window.scrollX,
            width: rect.width,
        } );
    };

    useEffect( () => {
        const onDocClick = ( e ) => {
            if ( wrapRef.current && ! wrapRef.current.contains( e.target ) ) setOpen( false );
        };
        document.addEventListener( 'mousedown', onDocClick );
        return () => document.removeEventListener( 'mousedown', onDocClick );
    }, [] );

    useEffect( () => {
        if ( ! open ) return;
        updatePosition();
        const onReposition = () => updatePosition();
        window.addEventListener( 'scroll', onReposition, true );
        window.addEventListener( 'resize', onReposition );
        return () => {
            window.removeEventListener( 'scroll', onReposition, true );
            window.removeEventListener( 'resize', onReposition );
        };
    }, [ open ] );

    const selected  = options.filter( o => value.includes( o.key ) );
    const available = options.filter( o => ! value.includes( o.key ) );

    const addItem = ( key ) => {
        if ( disabled ) return;
        onChange( [ ...value, key ] );
    };
    const removeItem = ( key ) => {
        if ( disabled ) return;
        onChange( value.filter( k => k !== key ) );
    };

    return (
        <div className="capms-multiselect" ref={ wrapRef }>
            <div
                ref={ boxRef }
                className={ `capms-multiselect-box${ disabled ? ' capms-multiselect-box--disabled' : '' }` }
                onClick={ () => ! disabled && setOpen( o => ! o ) }
            >
                { selected.length === 0 && (
                    <span className="capms-multiselect-placeholder">{ placeholder }</span>
                ) }
                { selected.map( item => (
                    <span className="capms-multiselect-chip" key={ item.key }>
                        <span className="capms-multiselect-chip-text">{ item.label }</span>
                        { ! disabled && (
                            <button
                                type="button"
                                className="capms-multiselect-chip-remove"
                                onClick={ ( e ) => { e.stopPropagation(); removeItem( item.key ); } }
                                aria-label={ __( 'Remove', 'captain-media-shield' ) }
                            >×</button>
                        ) }
                    </span>
                ) ) }
                { ! disabled && (
                    <svg className="capms-multiselect-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                ) }
            </div>

            { open && ! disabled && available.length > 0 && typeof document !== 'undefined' && createPortal(
                <div
                    className="capms-multiselect-dropdown capms-multiselect-dropdown--portal"
                    style={ pos ? {
                        top:   `${ pos.top }px`,
                        left:  `${ pos.left }px`,
                        width: `${ pos.width }px`,
                    } : undefined }
                    onMouseDown={ ( e ) => e.stopPropagation() }
                >
                    { available.map( item => (
                        <button
                            key={ item.key }
                            type="button"
                            className="capms-multiselect-option"
                            onClick={ () => { addItem( item.key ); setOpen( false ); } }
                        >
                            { item.label }
                        </button>
                    ) ) }
                </div>,
                document.body
            ) }
        </div>
    );
};

export default MultiSelect;
