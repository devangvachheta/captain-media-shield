import React, { useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { ajax, formatBytes } from '../../../services/api.js';
import { loadLibrary, scanBatches } from '../../../services/cleanupScan.js';
import { Section, StatCard, Notice, ConfirmModal } from '../../../components/ui.jsx';
import { IconRefresh, IconLayers, IconDatabase, IconTrash, IconWarning } from '../../../components/icons.jsx';
import ScanBar from '../components/ScanBar.jsx';
import Thumb from '../components/Thumb.jsx';
import SelectAll from '../components/SelectAll.jsx';
import { useScanState, toggle } from '../utils.js';

const ThumbsTab = () => {
    const s                         = useScanState();
    const [ items, setItems ]       = useState( [] );
    const [ registered, setReg ]    = useState( [] );
    const [ selected, setSelected ] = useState( new Set() );
    const [ confirm, setConfirm ]   = useState( false );
    const [ keep, setKeep ]         = useState( true );
    const [ busy, setBusy ]         = useState( false );
    const [ result, setResult ]     = useState( null );

    const start = async () => {
        s.cancel.current = false;
        s.setError( '' );
        setResult( null );
        setItems( [] );
        setSelected( new Set() );
        s.setState( 'scanning' );
        s.setLabel( __( 'Looking for thumbnail sizes nothing uses', 'captain-media-shield' ) );
        const found = [];
        try {
            const lib = await loadLibrary();
            setReg( lib.registered_sizes || [] );
            s.setProg( { done: 0, total: lib.ids.length } );
            await scanBatches( {
                ids: lib.ids, mode: 'thumbs', size: 20, cancel: s.cancel,
                onData: ( data ) => { found.push( ...( data.items || [] ) ); setItems( [ ...found ] ); },
                onProgress: ( done, total ) => s.setProg( { done, total } ),
            } );
            setSelected( new Set( found.map( ( it ) => it.id ) ) );
        } catch ( e ) {
            s.setError( e.message );
        }
        s.setState( 'done' );
    };

    const clean = async () => {
        setBusy( true );
        let files = 0;
        let bytes = 0;
        try {
            const ids = [ ...selected ];
            for ( let i = 0; i < ids.length; i += 10 ) {
                const res = await ajax( 'cleanup_clean_thumbs', { ids: ids.slice( i, i + 10 ), keep: keep ? 1 : 0 } );
                if ( ! res.success || ! res.data ) throw new Error( res.message || 'Request failed.' );
                files += Number( res.data.files ) || 0;
                bytes += Number( res.data.bytes ) || 0;
            }
            setItems( ( prev ) => prev.filter( ( it ) => ! selected.has( it.id ) ) );
            setSelected( new Set() );
            setResult( { files, bytes } );
        } catch ( e ) {
            s.setError( e.message );
        }
        setBusy( false );
        setConfirm( false );
    };

    const allBytes = items.reduce( ( n, i ) => n + i.bytes, 0 );
    const selBytes = items.filter( ( i ) => selected.has( i.id ) ).reduce( ( n, i ) => n + i.bytes, 0 );

    return (
        <>
            <Section
                icon={ <IconRefresh /> }
                title={ __( 'Find thumbnail sizes that are no longer registered', 'captain-media-shield' ) }
                description={ __( 'Changing themes or removing plugins leaves old thumbnail files behind. This finds files for sizes your site does not register any more and that no content refers to.', 'captain-media-shield' ) }
            >
                <div className="capms-cl-body">
                    <ScanBar state={ s.state } progress={ s.progress } label={ s.label } onStart={ start } onCancel={ () => { s.cancel.current = true; } } startLabel={ __( 'Scan thumbnails', 'captain-media-shield' ) } />
                </div>
            </Section>

            { s.error && <Notice tone="error">{ s.error }</Notice> }
            { result && (
                <Notice tone="info">
                    { sprintf( /* translators: 1: files, 2: size freed */ __( 'Deleted %1$d thumbnail file(s) and freed %2$s.', 'captain-media-shield' ), result.files, formatBytes( result.bytes ) ) }
                </Notice>
            ) }

            { s.state === 'done' && ! s.error && items.length === 0 && ! result && (
                s.cancel.current
                    ? <Notice tone="info">{ __( 'Scan was stopped. Run scan again to inspect thumbnail files.', 'captain-media-shield' ) }</Notice>
                    : <Notice tone="info">{ __( 'No unused thumbnail sizes found.', 'captain-media-shield' ) }</Notice>
            ) }

            { items.length > 0 && (
                <>
                    <div className="capms-stat-grid capms-stat-grid--3">
                        <StatCard icon={ <IconLayers /> } label={ __( 'Images with leftovers', 'captain-media-shield' ) } value={ items.length } tone="orange" />
                        <StatCard icon={ <IconDatabase /> } tone="green" label={ __( 'Could be freed', 'captain-media-shield' ) } value={ formatBytes( allBytes ) } />
                        <StatCard icon={ <IconTrash /> } label={ __( 'Selected', 'captain-media-shield' ) } value={ selected.size } sub={ formatBytes( selBytes ) } />
                    </div>

                    <div className="capms-cl-toolbar">
                        <SelectAll items={ items } selected={ selected } setSelected={ setSelected } />
                        <button type="button" className="capms-btn capms-btn--danger" disabled={ ! selected.size } onClick={ () => setConfirm( true ) }>
                            <IconTrash />
                            { __( 'Delete unused thumbnails', 'captain-media-shield' ) }
                        </button>
                    </div>

                    <ul className="capms-cl-list">
                        { items.map( ( item ) => (
                            <li key={ item.id } className="capms-cl-row">
                                <input type="checkbox" checked={ selected.has( item.id ) } onChange={ () => setSelected( toggle( selected, item.id ) ) } aria-label={ item.title } />
                                <Thumb item={ item } />
                                <div className="capms-cl-info">
                                    <a href={ item.edit } target="_blank" rel="noreferrer" className="capms-cl-title">{ item.title || item.file }</a>
                                    <span className="capms-cl-path">{ item.sizes.map( ( z ) => z.name ).join( ', ' ) }</span>
                                </div>
                                <span className="capms-cl-size">{ formatBytes( item.bytes ) }</span>
                            </li>
                        ) ) }
                    </ul>
                </>
            ) }

            { confirm && (
                <ConfirmModal
                    title={ __( 'Delete unused thumbnails?', 'captain-media-shield' ) }
                    icon={ <IconWarning /> }
                    danger
                    busy={ busy }
                    confirmLabel={ __( 'Delete thumbnails', 'captain-media-shield' ) }
                    onConfirm={ clean }
                    onClose={ () => ! busy && setConfirm( false ) }
                >
                    <p>{ __( 'Only the leftover thumbnail files (and their WebP/AVIF copies) are removed. The original images are never touched.', 'captain-media-shield' ) }</p>
                    <label className="capms-checkbox">
                        <input type="checkbox" checked={ keep } onChange={ ( e ) => setKeep( e.target.checked ) } />
                        <span>{ __( 'Keep a copy of thumbnails in backup folder before deleting', 'captain-media-shield' ) }</span>
                    </label>
                </ConfirmModal>
            ) }
        </>
    );
};

export default ThumbsTab;
