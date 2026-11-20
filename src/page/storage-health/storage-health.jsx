import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { __, sprintf } from '@wordpress/i18n';
import useSettings from '../../hooks/useSettings.js';
import { PageHeader, TabBar } from '../../components/ui.jsx';
import { IconDatabase, IconBackup, IconHealth, IconRefresh } from '../../components/icons.jsx';
import Storage from '../storage/storage.jsx';
import Backups from '../backups/backups.jsx';
import Health from '../health/health.jsx';

const BACKUP_KEYS = [ 'backup_enabled', 'delete_originals', 'backup_retention' ];

const TABS = [
    { id: 'backup',  label: __( 'Backup & Retention', 'captain-media-shield' ), icon: <IconBackup /> },
    { id: 'storage', label: __( 'Storage Overview', 'captain-media-shield' ), icon: <IconDatabase /> },
    { id: 'health',  label: __( 'Server Health', 'captain-media-shield' ), icon: <IconHealth /> },
];

const StorageHealth = ( { initialTab } ) => {
    const location = useLocation();
    const healthRef = useRef( null );
    const [ healthLoading, setHealthLoading ] = useState( false );
    const backupSettings = useSettings( BACKUP_KEYS );

    const getInitialTab = () => {
        if ( initialTab ) return initialTab;
        const searchParams = new URLSearchParams( location.search );
        const qTab = searchParams.get( 'tab' );
        if ( qTab && [ 'backup', 'storage', 'health' ].includes( qTab ) ) return qTab;
        if ( location.pathname === '/storage' ) return 'storage';
        if ( location.pathname === '/health' ) return 'health';
        return 'backup';
    };

    const [ activeTab, setActiveTab ] = useState( getInitialTab );

    useEffect( () => {
        if ( initialTab && initialTab !== activeTab ) {
            setActiveTab( initialTab );
        } else if ( location.pathname === '/storage' && activeTab !== 'storage' ) {
            setActiveTab( 'storage' );
        } else if ( location.pathname === '/health' && activeTab !== 'health' ) {
            setActiveTab( 'health' );
        } else if ( location.pathname === '/backup' && activeTab !== 'backup' ) {
            setActiveTab( 'backup' );
        }
    }, [ location.pathname, initialTab ] );

    const handleHealthRefresh = async () => {
        if ( healthRef.current && ! healthLoading ) {
            setHealthLoading( true );
            try {
                await healthRef.current.refresh();
            } finally {
                setHealthLoading( false );
            }
        }
    };

    const getSubtitle = () => {
        if ( activeTab === 'backup' ) {
            return sprintf(
                /* translators: %s: backup directory path. */
                __( 'Untouched originals are kept in %s so any file can be restored. Decide how long they stay.', 'captain-media-shield' ),
                typeof capms_data !== 'undefined' && capms_data?.backup_dir ? capms_data.backup_dir : 'wp-content/uploads/captain-ms-backups/'
            );
        }
        if ( activeTab === 'health' ) {
            return __( 'Everything Captain Media Shield needs, checked live on this server.', 'captain-media-shield' );
        }
        return __( 'See exactly where your uploads space goes and how much you could still save.', 'captain-media-shield' );
    };

    let headerActions = null;
    let headerSaveProps = null;

    if ( activeTab === 'health' ) {
        headerActions = (
            <button
                type="button"
                className="capms-btn capms-btn--ghost"
                onClick={ handleHealthRefresh }
                disabled={ healthLoading }
            >
                <IconRefresh />
                { healthLoading ? __( 'Checking…', 'captain-media-shield' ) : __( 'Re-run Checks', 'captain-media-shield' ) }
            </button>
        );
    } else if ( activeTab === 'backup' ) {
        headerSaveProps = {
            dirty: backupSettings.dirty,
            saving: backupSettings.saving,
            onSave: backupSettings.save,
            onReset: backupSettings.reset,
            onDiscard: backupSettings.discard,
            message: backupSettings.message,
            messageTone: backupSettings.tone,
        };
    }

    return (
        <div className="capms-settings-wrapper">
            <PageHeader
                title={ __( 'Storage & System Health', 'captain-media-shield' ) }
                subtitle={ getSubtitle() }
                actions={ headerActions }
                saveProps={ headerSaveProps }
            />

            <TabBar tabs={ TABS } activeTab={ activeTab } onChange={ setActiveTab } />

            <div>
                <div style={ { display: activeTab === 'backup' ? 'block' : 'none' } }>
                    <Backups embedded settings={ backupSettings } />
                </div>
                <div style={ { display: activeTab === 'storage' ? 'block' : 'none' } }>
                    <Storage embedded />
                </div>
                <div style={ { display: activeTab === 'health' ? 'block' : 'none' } }>
                    <Health embedded ref={ healthRef } />
                </div>
            </div>
        </div>
    );
};

export default StorageHealth;
