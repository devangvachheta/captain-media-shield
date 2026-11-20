import React, { useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { formatBytes } from '../../../services/api.js';
import { loadLibrary, scanBatches, deleteBatches } from '../../../services/cleanupScan.js';
import { Section, StatCard, Notice, ConfirmModal } from '../../../components/ui.jsx';
import { IconTrash, IconLayers, IconDatabase, IconWarning } from '../../../components/icons.jsx';
import ScanBar from '../components/ScanBar.jsx';
import Thumb from '../components/Thumb.jsx';
import SelectAll from '../components/SelectAll.jsx';
import { useScanState, toggle } from '../utils.js';

const UnusedTab = () => {
    const s                         = useScanState();
    const [ strict, setStrict ]     = useState( false );
    const [ items, setItems ]       = useState( [] );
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
        s.setLabel( __( 'Checking where every file is used', 'captain-media-shield' ) );
        try {
            const lib = await loadLibrary();
            s.setProg( { done: 0, total: lib.ids.length } );
            await scanBatches( {
                ids: lib.ids, mode: 'unused', size: 20, extra: { strict: strict ? 1 : 0 }, cancel: s.cancel,
                onData: ( data ) => setItems( ( prev ) => [ ...prev, ...( data.items || [] ) ] ),
                onProgress: ( done, total ) => s.setProg( { done, total } ),
            } );
        } catch ( e ) {
            s.setError( e.message );
        }
        s.setState( 'done' );
    };

    const remove = async () => {
        setBusy( true );
        try {
            const ids = [ ...selected ];
            const res = await deleteBatches( { ids, strict, keep } );
            setItems( ( prev ) => prev.filter( ( i ) => ! res.deleted.includes( i.id ) ) );
            setSelected( new Set() );
            setResult( res );
        } catch ( e ) {
            s.setError( e.message );
        }
        setBusy( false );
        setConfirm( false );
    };

    const selBytes = items.filter( ( i ) => selected.has( i.id ) ).reduce( ( n, i ) => n + i.bytes, 0 );
    const allBytes = items.reduce( ( n, i ) => n + i.bytes, 0 );

    return (
        <>
            <Section
                icon={ <IconTrash /> }
                title={ __( 'Find media that is not used anywhere', 'captain-media-shield' ) }
                description={ __( 'Every file is checked against post content, featured images, galleries, widgets, theme settings, page-builder data and custom fields. Anything that looks even possibly in use is left out of the list.', 'captain-media-shield' ) }
            >
                <div className="capms-cl-body">
                    <label className="capms-checkbox">
                        <input type="checkbox" checked={ strict } onChange={ ( e ) => setStrict( e.target.checked ) } disabled={ s.state === 'scanning' } />
                        <span>{ __( 'Stricter scan: also list files that are only "attached" to a post (uploaded there) but not actually used in it', 'captain-media-shield' ) }</span>
                    </label>
                    <ScanBar state={ s.state } progress={ s.progress } label={ s.label } onStart={ start } onCancel={ () => { s.cancel.current = true; } } startLabel={ __( 'Scan for unused media', 'captain-media-shield' ) } />
                </div>
            </Section>

            { s.error && <Notice tone="error">{ s.error }</Notice> }
            { result && (
                <Notice tone="info">
                    { sprintf( /* translators: 1: deleted count, 2: size freed, 3: skipped count */ __( 'Deleted %1$d file(s) and freed %2$s. %3$d file(s) were skipped because they are in use now.', 'captain-media-shield' ), result.deleted.length, formatBytes( result.bytes ), result.skipped.length ) }
                </Notice>
            ) }

            { s.state === 'done' && ! s.error && items.length === 0 && ! result && (
                s.cancel.current
                    ? <Notice tone="info">{ __( 'Scan was stopped. Run scan again to inspect all media files.', 'captain-media-shield' ) }</Notice>
                    : <Notice tone="info">{ __( 'No unused media found. Your library looks tidy.', 'captain-media-shield' ) }</Notice>
            ) }

            { items.length > 0 && (
                <>
                    <div className="capms-stat-grid capms-stat-grid--3">
                        <StatCard icon={ <IconLayers /> } label={ __( 'Unused files', 'captain-media-shield' ) } value={ items.length } tone="orange" />
                        <StatCard icon={ <IconDatabase /> } tone="green" label={ __( 'Could be freed', 'captain-media-shield' ) } value={ formatBytes( allBytes ) } sub={ __( 'Originals, thumbnails and our copies', 'captain-media-shield' ) } />
                        <StatCard icon={ <IconTrash /> } label={ __( 'Selected', 'captain-media-shield' ) } value={ selected.size } sub={ formatBytes( selBytes ) } />
                    </div>

                    <div className="capms-cl-toolbar">
                        <SelectAll items={ items } selected={ selected } setSelected={ setSelected } />
                        <button type="button" className="capms-btn capms-btn--danger" disabled={ ! selected.size } onClick={ () => setConfirm( true ) }>
                            <IconTrash />
                            { sprintf( /* translators: %d: number of selected items. */ __( 'Delete %d selected', 'captain-media-shield' ), selected.size ) }
                        </button>
                    </div>

                    <ul className="capms-cl-list">
                        { items.map( ( item ) => (
                            <li key={ item.id } className="capms-cl-row">
                                <input type="checkbox" checked={ selected.has( item.id ) } onChange={ () => setSelected( toggle( selected, item.id ) ) } aria-label={ item.title } />
                                <Thumb item={ item } />
                                <div className="capms-cl-info">
                                    <a href={ item.edit } target="_blank" rel="noreferrer" className="capms-cl-title">{ item.title || item.file }</a>
                                    <span className="capms-cl-path">{ item.path }</span>
                                </div>
                                <span className="capms-cl-size">{ formatBytes( item.bytes ) }</span>
                            </li>
                        ) ) }
                    </ul>
                </>
            ) }

            { confirm && (
                <ConfirmModal
                    title={ __( 'Delete unused media?', 'captain-media-shield' ) }
                    icon={ <IconWarning /> }
                    danger
                    busy={ busy }
                    confirmLabel={ sprintf( /* translators: %d: number of files */ __( 'Delete %d file(s)', 'captain-media-shield' ), selected.size ) }
                    onConfirm={ remove }
                    onClose={ () => ! busy && setConfirm( false ) }
                >
                    <p>{ __( 'These files are removed from the Media Library and from the disk, together with their thumbnails and WebP/AVIF copies. Each file is checked once more right before it is deleted.', 'captain-media-shield' ) }</p>
                    <label className="capms-checkbox">
                        <input type="checkbox" checked={ keep } onChange={ ( e ) => setKeep( e.target.checked ) } />
                        <span>{ __( 'Keep a copy of every original in the backup folder (deleted/)', 'captain-media-shield' ) }</span>
                    </label>
                </ConfirmModal>
            ) }
        </>
    );
};

export default UnusedTab;
