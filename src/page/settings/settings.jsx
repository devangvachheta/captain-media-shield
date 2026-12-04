import React, { useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import useSettings from '../../hooks/useSettings.js';
import { PageHeader, Section, ToggleRow, SelectRow, Notice, Skeleton } from '../../components/ui.jsx';
import { IconGlobe, IconDatabase, IconSnowflake } from '../../components/icons.jsx';
import './settings.scss';

const KEYS = [ 'admin_bar_menu', 'admin_bar_inspector_mode', 'preserve_settings', 'clear_on_uninstall', 'disable_christmas_snow' ];

const syncSnowRuntime = ( enabled ) => {
    if ( enabled ) {
        window.__capmsSnowDismissedThisSession = false;
    }

    if ( typeof window.FESTIVE_SNOW_CONTROL !== 'undefined' ) {
        window.FESTIVE_SNOW_CONTROL.setEnabled( enabled );
        return;
    }

    window.dispatchEvent( new CustomEvent( 'festive-snow:toggle', { detail: { enabled } } ) );

    if ( enabled && ! document.getElementById( 'capms-christmas-snow-js' ) && typeof capms_data !== 'undefined' && capms_data?.plugin_url ) {
        try {
            window.localStorage.removeItem( 'capms_festive_christmas_snow_hidden_2026' );
        } catch {
            // Ignore storage errors.
        }
        const script = document.createElement( 'script' );
        script.id = 'capms-christmas-snow-js';
        script.src = `${ capms_data.plugin_url }assets/js/christmas-snow.js?ver=${ encodeURIComponent( capms_data.snow_ver || capms_data.capms_version || '1.0.0' ) }`;
        script.async = true;
        document.body.appendChild( script );
    }
};

const Settings = () => {
    const { draft, saved, set, save, reset, discard, dirty, saving, message, tone } = useSettings( KEYS );

    // Sync runtime snow effect whenever saved preference changes.
    useEffect( () => {
        if ( ! saved || saved.disable_christmas_snow === undefined ) return;
        const enabled = ! saved.disable_christmas_snow && ! window.__capmsSnowDismissedThisSession;
        syncSnowRuntime( enabled );
    }, [ saved?.disable_christmas_snow ] );

    // Reflect floating "Hide snow" click immediately in the Settings toggle.
    useEffect( () => {
        const onSnowDismissed = () => {
            set( 'disable_christmas_snow', true );
        };
        window.addEventListener( 'festive-snow:dismissed', onSnowDismissed );
        return () => window.removeEventListener( 'festive-snow:dismissed', onSnowDismissed );
    }, [] ); // eslint-disable-line react-hooks/exhaustive-deps

    if ( ! draft ) {
        return (
            <div className="capms-settings-wrapper">
                <PageHeader title={ __( 'Settings', 'captain-media-shield' ) } />
                <Skeleton height={ 180 } />
                <Skeleton height={ 220 } />
            </div>
        );
    }

    const handlePreserveChange = ( val ) => {
        set( 'preserve_settings', val );
        if ( val ) {
            set( 'clear_on_uninstall', false );
        }
    };

    const handleClearChange = ( val ) => {
        set( 'clear_on_uninstall', val );
        if ( val ) {
            set( 'preserve_settings', false );
        }
    };

    return (
        <div className="capms-settings-wrapper capms-settings-page">
            <PageHeader
                title={ __( 'Settings', 'captain-media-shield' ) }
                subtitle={ __( 'Manage WordPress admin bar integration and plugin data retention options.', 'captain-media-shield' ) }
                saveProps={ { dirty, saving, onSave: save, onReset: reset, onDiscard: discard, message, messageTone: tone } }
            />

            <div className="capms-settings-sections">
                <Section
                    icon={ <IconGlobe /> }
                    title={ __( 'Toolbar & Admin Bar', 'captain-media-shield' ) }
                    description={ __( 'Control how Captain Media Shield appears in the top WordPress admin bar for administrators.', 'captain-media-shield' ) }
                >
                    <ToggleRow
                        last={ draft.admin_bar_menu === false }
                        label={ __( 'Show in WordPress Admin Bar', 'captain-media-shield' ) }
                        hint={ __( 'Displays a live Page Media Inspector and status indicator in the top toolbar when logged in as administrator.', 'captain-media-shield' ) }
                        checked={ draft.admin_bar_menu !== false }
                        onChange={ ( v ) => set( 'admin_bar_menu', v ) }
                    />

                    { draft.admin_bar_menu !== false && (
                        <SelectRow
                            last
                            label={ __( 'Unoptimized Images Display Mode', 'captain-media-shield' ) }
                            hint={ __( 'Choose how unoptimized original images on the current page are shown and located in the Page Media Inspector.', 'captain-media-shield' ) }
                            value={ draft.admin_bar_inspector_mode || 'list' }
                            options={ [
                                { value: 'list', label: __( 'Expandable Thumbnail List (Click to Scroll) — Recommended', 'captain-media-shield' ) },
                                { value: 'highlight', label: __( 'Highlight on Page (Glowing Borders)', 'captain-media-shield' ) },
                                { value: 'both', label: __( 'Both (Thumbnail List & Highlight Button)', 'captain-media-shield' ) },
                            ] }
                            onChange={ ( v ) => set( 'admin_bar_inspector_mode', v ) }
                        />
                    ) }
                </Section>

                <Section
                    icon={ <IconDatabase /> }
                    title={ __( 'Plugin Data & Retention', 'captain-media-shield' ) }
                    description={ __( 'Choose whether to preserve or permanently remove plugin tables and settings when uninstalling.', 'captain-media-shield' ) }
                >
                    <ToggleRow
                        label={ __( 'Preserve settings if plugin is removed', 'captain-media-shield' ) }
                        hint={ __( 'Keeps all your plugin configurations and optimization records in the database if the plugin is uninstalled.', 'captain-media-shield' ) }
                        checked={ !! draft.preserve_settings }
                        onChange={ handlePreserveChange }
                    />

                    <ToggleRow
                        last
                        danger
                        label={ __( 'Clear all data on uninstall', 'captain-media-shield' ) }
                        hint={
                            <div className="capms-uninstall-hint">
                                <span>
                                    { __( 'Permanently deletes all plugin database tables (capms_media), stored settings, post meta, scheduled cron jobs, and original safety backups in wp-content/uploads/captain-ms-backups/ when uninstalled. Live media library files are always kept safe. ', 'captain-media-shield' ) }
                                    <strong className="capms-settings-warning-text">{ __( 'This action cannot be undone.', 'captain-media-shield' ) }</strong>
                                </span>
                                { draft.clear_on_uninstall && (
                                    <div className="capms-settings-warning-badge">
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                                            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                                        </svg>
                                        { __( 'All plugin tables and backup archives will be permanently removed on uninstall!', 'captain-media-shield' ) }
                                    </div>
                                ) }
                            </div>
                        }
                        checked={ !! draft.clear_on_uninstall }
                        onChange={ handleClearChange }
                    />
                </Section>

                <Section
                    icon={ <IconSnowflake /> }
                    title={ __( 'Christmas Snow', 'captain-media-shield' ) }
                    description={ __( 'Show a subtle falling snow effect across the Captain Media Shield dashboard. Auto-hides after Jan 5, 2027.', 'captain-media-shield' ) }
                >
                    <ToggleRow
                        last
                        label={ __( 'Dashboard snow effect', 'captain-media-shield' ) }
                        hint={ __( 'Automatically turns off after January 5, 2027. You can also hide it anytime from the floating "Hide snow" button.', 'captain-media-shield' ) }
                        checked={ ! draft.disable_christmas_snow }
                        onChange={ ( v ) => {
                            if ( v ) {
                                window.__capmsSnowDismissedThisSession = false;
                            }
                            set( 'disable_christmas_snow', ! v );
                        } }
                    />
                </Section>

                <Notice tone="info">
                    <strong>{ __( 'Note on your media files:', 'captain-media-shield' ) }</strong>{ ' ' }
                    { __( 'Your optimized images, videos, and generated WebP/AVIF/WebM companion files stored in wp-content/uploads/ are never deleted during uninstall to protect your live website.', 'captain-media-shield' ) }
                </Notice>
            </div>
        </div>
    );
};

export default Settings;
