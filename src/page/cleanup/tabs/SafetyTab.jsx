import React, { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import { ajax, formatBytes } from '../../../services/api.js';
import { Section, StatCard, Notice, ConfirmModal, Pill } from '../../../components/ui.jsx';
import { IconDatabase, IconLayers, IconRefresh, IconTrash } from '../../../components/icons.jsx';

const SafetyTab = () => {
    const [ items, setItems ]               = useState( [] );
    const [ totalBytes, setTotalBytes ]     = useState( 0 );
    const [ loading, setLoading ]           = useState( false );
    const [ restoring, setRestoring ]       = useState( null );
    const [ notice, setNotice ]             = useState( null );
    const [ confirmPurge, setConfirmPurge ] = useState( false );
    const [ purging, setPurging ]           = useState( false );

    const load = async () => {
        setLoading( true );
        setNotice( null );
        try {
            const res = await ajax( 'cleanup_safety_list' );
            if ( res.success && res.data ) {
                setItems( res.data.items || [] );
                setTotalBytes( res.data.total_bytes || 0 );
            }
        } catch ( e ) {
            setNotice( { tone: 'error', text: e.message || __( 'Could not load safety copies.', 'captain-media-shield' ) } );
        } finally {
            setLoading( false );
        }
    };

    useEffect( () => {
        load();
    }, [] );

    const handleRestore = async ( item ) => {
        setRestoring( item.rel_path );
        setNotice( null );
        try {
            const res = await ajax( 'cleanup_safety_restore', { file: item.rel_path } );
            if ( res.success ) {
                setNotice( { tone: 'success', text: res.data?.message || res.message || __( 'Restored successfully.', 'captain-media-shield' ) } );
                setItems( ( prev ) => prev.filter( ( it ) => it.rel_path !== item.rel_path ) );
                setTotalBytes( ( prev ) => Math.max( 0, prev - item.size ) );
            } else {
                setNotice( { tone: 'error', text: res.message || __( 'Restore failed.', 'captain-media-shield' ) } );
            }
        } catch ( e ) {
            setNotice( { tone: 'error', text: e.message || __( 'Restore failed.', 'captain-media-shield' ) } );
        } finally {
            setRestoring( null );
        }
    };

    const handlePurge = async () => {
        setPurging( true );
        setNotice( null );
        try {
            const res = await ajax( 'cleanup_safety_purge' );
            if ( res.success ) {
                setNotice( { tone: 'success', text: res.message || __( 'Safety archive cleared.', 'captain-media-shield' ) } );
                setItems( [] );
                setTotalBytes( 0 );
            } else {
                setNotice( { tone: 'error', text: res.message || __( 'Purge failed.', 'captain-media-shield' ) } );
            }
        } catch ( e ) {
            setNotice( { tone: 'error', text: e.message || __( 'Purge failed.', 'captain-media-shield' ) } );
        } finally {
            setPurging( false );
            setConfirmPurge( false );
        }
    };

    return (
        <div className="capms-cl-safety-tab">
            <Section
                icon={ <IconDatabase /> }
                title={ __( 'Safety Archive (deleted/ folder)', 'captain-media-shield' ) }
                description={ __( 'Files preserved during cleanup deletion. If you ever delete something by mistake, you can restore originals directly back to your Media Library or permanently purge the folder.', 'captain-media-shield' ) }
                actions={
                    <div style={ { display: 'flex', gap: '8px' } }>
                        <button type="button" className="capms-btn capms-btn--ghost" onClick={ load } disabled={ loading }>
                            <IconRefresh />
                            { loading ? __( 'Refreshing…', 'captain-media-shield' ) : __( 'Refresh', 'captain-media-shield' ) }
                        </button>
                        { items.length > 0 && (
                            <button type="button" className="capms-btn capms-btn--danger" onClick={ () => setConfirmPurge( true ) }>
                                <IconTrash />
                                { __( 'Clear Safety Archive', 'captain-media-shield' ) }
                            </button>
                        ) }
                    </div>
                }
            >
                <div className="capms-cl-safety-body">
                    { notice && <Notice tone={ notice.tone } onDismiss={ () => setNotice( null ) }>{ notice.text }</Notice> }

                    <div className="capms-stat-grid">
                        <StatCard
                            icon={ <IconDatabase /> }
                            label={ __( 'Archived Files', 'captain-media-shield' ) }
                            value={ items.length }
                            sub={ __( 'Safety copies in deleted/', 'captain-media-shield' ) }
                        />
                        <StatCard
                            icon={ <IconLayers /> }
                            tone={ totalBytes > 0 ? 'green' : 'neutral' }
                            label={ __( 'Archive Storage Used', 'captain-media-shield' ) }
                            value={ formatBytes( totalBytes ) }
                            sub={ __( 'Occupied by safety backups', 'captain-media-shield' ) }
                        />
                    </div>

                    { items.length === 0 ? (
                        <div className="capms-cl-empty">
                            <IconDatabase />
                            <h3>{ __( 'Safety archive is empty', 'captain-media-shield' ) }</h3>
                            <p>{ __( 'When you run cleanup with "Keep a copy of every original in the backup folder (deleted/)" enabled, your deleted files will be preserved here so you can restore them anytime.', 'captain-media-shield' ) }</p>
                        </div>
                    ) : (
                        <div className="capms-table-responsive">
                            <table className="capms-table capms-cl-table">
                                <thead>
                                    <tr>
                                        <th>{ __( 'File Name', 'captain-media-shield' ) }</th>
                                        <th>{ __( 'Type', 'captain-media-shield' ) }</th>
                                        <th>{ __( 'Size', 'captain-media-shield' ) }</th>
                                        <th>{ __( 'Archived Date', 'captain-media-shield' ) }</th>
                                        <th style={ { textAlign: 'right' } }>{ __( 'Actions', 'captain-media-shield' ) }</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    { items.map( ( it, idx ) => (
                                        <tr key={ idx }>
                                            <td>
                                                <div style={ { display: 'flex', flexDirection: 'column' } }>
                                                    <strong>{ it.orig_name || it.filename }</strong>
                                                    <small style={ { color: '#64748b', fontSize: '11px', wordBreak: 'break-all' } }>{ it.rel_path }</small>
                                                </div>
                                            </td>
                                            <td>
                                                <Pill tone={ it.is_thumb ? 'neutral' : 'blue' }>
                                                    { it.is_thumb ? __( 'Thumbnail', 'captain-media-shield' ) : __( 'Original File', 'captain-media-shield' ) }
                                                </Pill>
                                            </td>
                                            <td><strong>{ formatBytes( it.size ) }</strong></td>
                                            <td style={ { color: '#64748b', fontSize: '12px' } }>{ it.date }</td>
                                            <td style={ { textAlign: 'right' } }>
                                                <button
                                                    type="button"
                                                    className="capms-btn capms-btn--primary capms-btn--sm"
                                                    disabled={ restoring === it.rel_path }
                                                    onClick={ () => handleRestore( it ) }
                                                >
                                                    <IconRefresh />
                                                    { restoring === it.rel_path ? __( 'Restoring…', 'captain-media-shield' ) : __( 'Restore', 'captain-media-shield' ) }
                                                </button>
                                            </td>
                                        </tr>
                                    ) ) }
                                </tbody>
                            </table>
                        </div>
                    ) }
                </div>

                { confirmPurge && (
                    <ConfirmModal
                        title={ __( 'Clear Safety Archive?', 'captain-media-shield' ) }
                        confirmText={ purging ? __( 'Clearing…', 'captain-media-shield' ) : __( 'Yes, Permanently Delete All', 'captain-media-shield' ) }
                        danger
                        onConfirm={ handlePurge }
                        onCancel={ () => setConfirmPurge( false ) }
                    >
                        <p>{ __( 'Are you sure you want to permanently delete all safety copies in the deleted/ backup folder? This action cannot be undone.', 'captain-media-shield' ) }</p>
                    </ConfirmModal>
                ) }
            </Section>
        </div>
    );
};

export default SafetyTab;
