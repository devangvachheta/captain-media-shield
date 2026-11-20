import React, { useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { ajax, formatBytes } from '../../../services/api.js';
import { loadLibrary, scanBatches, deleteBatches } from '../../../services/cleanupScan.js';
import { Section, StatCard, Notice, ConfirmModal, Pill } from '../../../components/ui.jsx';
import { IconLayers, IconDatabase, IconTrash, IconWarning } from '../../../components/icons.jsx';
import ScanBar from '../components/ScanBar.jsx';
import Thumb from '../components/Thumb.jsx';
import { useScanState, toggle } from '../utils.js';

const defaultKeeper = ( members ) => {
    const used = members.find( ( m ) => m.used );
    if ( used ) return used.id;
    return [ ...members ].sort( ( a, b ) => a.id - b.id )[ 0 ].id;
};

const DuplicatesTab = () => {
    const s                         = useScanState();
    const [ groups, setGroups ]     = useState( [] );
    const [ selected, setSelected ] = useState( new Set() );
    const [ confirm, setConfirm ]   = useState( false );
    const [ keep, setKeep ]         = useState( true );
    const [ busy, setBusy ]         = useState( false );
    const [ result, setResult ]     = useState( null );

    const start = async () => {
        s.cancel.current = false;
        s.setError( '' );
        setResult( null );
        setGroups( [] );
        setSelected( new Set() );
        s.setState( 'scanning' );

        try {
            const lib = await loadLibrary();

            // 1) Cheap pass: file sizes. Only files that share a size can be identical.
            s.setLabel( __( 'Comparing file sizes', 'captain-media-shield' ) );
            s.setProg( { done: 0, total: lib.ids.length } );
            const sizes = {};
            const r1 = await scanBatches( {
                ids: lib.ids, mode: 'sizes', size: 100, cancel: s.cancel,
                onData: ( data ) => Object.assign( sizes, data.sizes || {} ),
                onProgress: ( done, total ) => s.setProg( { done, total } ),
            } );
            if ( r1 === 'cancelled' ) { s.setState( 'done' ); return; }

            const bySize = {};
            Object.entries( sizes ).forEach( ( [ id, bytes ] ) => {
                if ( bytes > 0 ) ( bySize[ bytes ] = bySize[ bytes ] || [] ).push( Number( id ) );
            } );
            const candidates = Object.values( bySize ).filter( ( g ) => g.length > 1 ).flat();

            // 2) Fingerprint (MD5) only the candidates.
            s.setLabel( __( 'Fingerprinting possible duplicates', 'captain-media-shield' ) );
            s.setProg( { done: 0, total: candidates.length } );
            const hashes = {};
            const r2 = await scanBatches( {
                ids: candidates, mode: 'hash', size: 15, cancel: s.cancel,
                onData: ( data ) => Object.assign( hashes, data.hashes || {} ),
                onProgress: ( done, total ) => s.setProg( { done, total } ),
            } );
            if ( r2 === 'cancelled' ) { s.setState( 'done' ); return; }

            const byHash = {};
            Object.entries( hashes ).forEach( ( [ id, hash ] ) => ( byHash[ hash ] = byHash[ hash ] || [] ).push( Number( id ) ) );
            const same = Object.values( byHash ).filter( ( g ) => g.length > 1 );

            // 3) Load the details of every group.
            s.setLabel( __( 'Reading details', 'captain-media-shield' ) );
            s.setProg( { done: 0, total: same.length } );
            const found = [];
            for ( let i = 0; i < same.length; i += 10 ) {
                if ( s.cancel.current ) break;
                const res = await ajax( 'cleanup_duplicate_groups', { groups: same.slice( i, i + 10 ) } );
                if ( ! res.success ) throw new Error( res.message || 'Request failed.' );
                found.push( ...( res.data.groups || [] ) );
                setGroups( [ ...found ] );
                s.setProg( { done: Math.min( i + 10, same.length ), total: same.length } );
            }

            // Pre-select every unused copy except the one we keep.
            const pre = new Set();
            found.forEach( ( members ) => {
                const keeper = defaultKeeper( members );
                members.forEach( ( m ) => { if ( m.id !== keeper && ! m.used ) pre.add( m.id ); } );
            } );
            setSelected( pre );
        } catch ( e ) {
            s.setError( e.message );
        }
        s.setState( 'done' );
    };

    const remove = async () => {
        setBusy( true );
        try {
            const res = await deleteBatches( { ids: [ ...selected ], strict: false, keep } );
            setGroups( ( prev ) => prev
                .map( ( members ) => members.filter( ( m ) => ! res.deleted.includes( m.id ) ) )
                .filter( ( members ) => members.length > 1 ) );
            setSelected( new Set() );
            setResult( res );
        } catch ( e ) {
            s.setError( e.message );
        }
        setBusy( false );
        setConfirm( false );
    };

    const wasted = groups.reduce( ( n, members ) => {
        const bytes = members.map( ( m ) => m.bytes );
        return n + bytes.reduce( ( a, b ) => a + b, 0 ) - Math.max( ...bytes );
    }, 0 );
    const selBytes = groups.flat().filter( ( m ) => selected.has( m.id ) ).reduce( ( n, m ) => n + m.bytes, 0 );

    return (
        <>
            <Section
                icon={ <IconLayers /> }
                title={ __( 'Find identical files', 'captain-media-shield' ) }
                description={ __( 'Files are compared by size first and then by a content fingerprint, so only byte-for-byte identical copies are reported - never "similar" images.', 'captain-media-shield' ) }
            >
                <div className="capms-cl-body">
                    <ScanBar state={ s.state } progress={ s.progress } label={ s.label } onStart={ start } onCancel={ () => { s.cancel.current = true; } } startLabel={ __( 'Scan for duplicates', 'captain-media-shield' ) } />
                </div>
            </Section>

            { s.error && <Notice tone="error">{ s.error }</Notice> }
            { result && (
                <Notice tone="info">
                    { sprintf( /* translators: 1: deleted count, 2: size freed, 3: skipped count */ __( 'Deleted %1$d copy/copies and freed %2$s. %3$d were skipped because they are in use.', 'captain-media-shield' ), result.deleted.length, formatBytes( result.bytes ), result.skipped.length ) }
                </Notice>
            ) }

            { s.state === 'done' && ! s.error && groups.length === 0 && ! result && (
                <Notice tone="info">{ __( 'No duplicate files found.', 'captain-media-shield' ) }</Notice>
            ) }

            { groups.length > 0 && (
                <>
                    <Notice tone="warning">
                        { __( 'A copy that is still used somewhere is marked "In use" and cannot be deleted from here. Replace it in your content with the copy you keep, then scan again.', 'captain-media-shield' ) }
                    </Notice>

                    <div className="capms-stat-grid capms-stat-grid--3">
                        <StatCard icon={ <IconLayers /> } label={ __( 'Duplicate groups', 'captain-media-shield' ) } value={ groups.length } tone="orange" />
                        <StatCard icon={ <IconDatabase /> } tone="green" label={ __( 'Wasted space', 'captain-media-shield' ) } value={ formatBytes( wasted ) } />
                        <StatCard icon={ <IconTrash /> } label={ __( 'Selected', 'captain-media-shield' ) } value={ selected.size } sub={ formatBytes( selBytes ) } />
                    </div>

                    <div className="capms-cl-toolbar">
                        <span className="capms-cl-hint">{ __( 'Unused extra copies are pre-selected. The copy that is in use (or the oldest one) is kept.', 'captain-media-shield' ) }</span>
                        <button type="button" className="capms-btn capms-btn--danger" disabled={ ! selected.size } onClick={ () => setConfirm( true ) }>
                            <IconTrash />
                            { sprintf( /* translators: %d: number of selected items. */ __( 'Delete %d selected', 'captain-media-shield' ), selected.size ) }
                        </button>
                    </div>

                    { groups.map( ( members, index ) => {
                        const keeper = defaultKeeper( members );
                        return (
                            <div className="capms-cl-group" key={ members.map( ( m ) => m.id ).join( '-' ) }>
                                <div className="capms-cl-group-head">
                                    <strong>{ sprintf( /* translators: 1: group number, 2: copies */ __( 'Group %1$d · %2$d identical files', 'captain-media-shield' ), index + 1, members.length ) }</strong>
                                </div>
                                <ul className="capms-cl-list">
                                    { members.map( ( m ) => (
                                        <li key={ m.id } className="capms-cl-row">
                                            <input type="checkbox" disabled={ m.used } checked={ selected.has( m.id ) } onChange={ () => setSelected( toggle( selected, m.id ) ) } aria-label={ m.title } />
                                            <Thumb item={ m } />
                                            <div className="capms-cl-info">
                                                <a href={ m.edit } target="_blank" rel="noreferrer" className="capms-cl-title">{ m.title || m.file }</a>
                                                <span className="capms-cl-path">{ m.path } · { m.date }</span>
                                            </div>
                                            { m.id === keeper && <Pill tone="green">{ __( 'Keep', 'captain-media-shield' ) }</Pill> }
                                            { m.used && <Pill tone="orange">{ __( 'In use', 'captain-media-shield' ) }</Pill> }
                                            <span className="capms-cl-size">{ formatBytes( m.bytes ) }</span>
                                        </li>
                                    ) ) }
                                </ul>
                            </div>
                        );
                    } ) }
                </>
            ) }

            { confirm && (
                <ConfirmModal
                    title={ __( 'Delete duplicate copies?', 'captain-media-shield' ) }
                    icon={ <IconWarning /> }
                    danger
                    busy={ busy }
                    confirmLabel={ sprintf( /* translators: %d: number of files */ __( 'Delete %d copy/copies', 'captain-media-shield' ), selected.size ) }
                    onConfirm={ remove }
                    onClose={ () => ! busy && setConfirm( false ) }
                >
                    <p>{ __( 'The selected copies are removed from the Media Library and the disk. Usage is checked again for every file right before it is deleted.', 'captain-media-shield' ) }</p>
                    <label className="capms-checkbox">
                        <input type="checkbox" checked={ keep } onChange={ ( e ) => setKeep( e.target.checked ) } />
                        <span>{ __( 'Keep a copy of every original in the backup folder (deleted/)', 'captain-media-shield' ) }</span>
                    </label>
                </ConfirmModal>
            ) }
        </>
    );
};

export default DuplicatesTab;
