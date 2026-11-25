import React from 'react';
import { __ } from '@wordpress/i18n';
import { IconCheck, IconInfo, IconWarning } from './icons.jsx';
import SettingsCardModal from './settings_card/settings_card_modal.jsx';
import RangeSlider from './range_slider/range_slider.jsx';
import ColorPicker from './color_picker/color_picker.jsx';
import './settings_card/settings_card.scss';
import { useAttentionPing, useGlobalTooltip } from '../context/AttentionPingContext.jsx';

/**
 * Shared building blocks for every settings page - same visual language
 * as the other Captain plugins (section card with gradient header, toggle
 * rows, switcher, select).
 */

export const SaveActions = ( { dirty, saving, onSave, onReset, onDiscard, message, messageTone } ) => (
    <div className="capms-header-save-actions">
        { message && (
            <span className={ `capms-settings-inline-msg capms-settings-inline-msg--${ messageTone || 'success' }` }>
                { message }
            </span>
        ) }
        { dirty && ! saving && onDiscard && (
            <button
                type="button"
                className="capms-header-btn-discard"
                onClick={ onDiscard }
            >
                { __( 'Discard', 'captain-media-shield' ) }
            </button>
        ) }
        { onReset && (
            <button
                type="button"
                className="capms-header-btn-reset"
                onClick={ onReset }
                disabled={ saving }
            >
                { __( 'Reset to Defaults', 'captain-media-shield' ) }
            </button>
        ) }
        <button
            type="button"
            className="capms-header-btn-save"
            onClick={ onSave }
            disabled={ ! dirty || saving }
        >
            <IconCheck />
            { saving ? __( 'Saving...', 'captain-media-shield' ) : __( 'Save Changes', 'captain-media-shield' ) }
        </button>
    </div>
);

export const PageHeader = ( { title, subtitle, actions, saveProps } ) => (
    <div className="capms-settings-header capms-page-header">
        <div className="capms-page-header-text">
            <h1 className="capms-settings-title">{ title }</h1>
            { subtitle && <p className="capms-settings-subtitle">{ subtitle }</p> }
        </div>
        { ( actions || saveProps ) && (
            <div className="capms-page-header-actions">
                { actions }
                { saveProps && <SaveActions { ...saveProps } /> }
            </div>
        ) }
    </div>
);

export const TabBar = ( { tabs, activeTab, onChange, className = '' } ) => (
    <div className={ `capms-tabs-bar ${ className }`.trim() } role="tablist">
        { tabs.map( ( tab ) => {
            const isActive = activeTab === tab.id;
            return (
                <button
                    key={ tab.id }
                    type="button"
                    role="tab"
                    aria-selected={ isActive }
                    className={ `capms-tab-btn ${ isActive ? 'is-active' : '' }` }
                    onClick={ () => onChange( tab.id ) }
                >
                    { tab.icon && <span className="capms-tab-btn-icon">{ tab.icon }</span> }
                    <span className="capms-tab-btn-text">{ tab.label }</span>
                    { tab.badge !== undefined && tab.badge !== null && (
                        <span className="capms-tab-btn-badge">{ tab.badge }</span>
                    ) }
                </button>
            );
        } ) }
    </div>
);

export const Section = ( { icon, title, description, badge, actions, children } ) => {
    const hasHeader = !! ( title || icon || description || actions );
    return (
        <div className="capms-settings-section">
            { hasHeader && (
                <div className="capms-settings-section-header">
                    { icon && <span className="capms-settings-section-icon">{ icon }</span> }
                    <div className="capms-section-head-text">
                        { title && (
                            <h3 className="capms-settings-section-title">
                                { title }
                                { badge }
                            </h3>
                        ) }
                        { description && <p className="capms-settings-section-desc">{ description }</p> }
                    </div>
                    { actions && <div className="capms-settings-section-actions">{ actions }</div> }
                </div>
            ) }
            { children && (
                <div className="capms-section-rows">
                    { children }
                </div>
            ) }
        </div>
    );
};

export const Switcher = ( { checked, onChange, disabled, danger, locked, label } ) => (
    <button
        type="button"
        role="switch"
        className={ `capms-switcher ${ checked ? 'capms-switcher--on' : '' } ${ danger && checked ? 'capms-switcher--danger' : '' } ${ locked ? 'capms-switcher--locked' : '' }` }
        onClick={ () => ! disabled && onChange( ! checked ) }
        aria-checked={ !! checked }
        aria-label={ label }
        disabled={ disabled && ! locked }
    >
        <span className="capms-switcher-thumb" />
        { locked && (
            <span className="capms-switcher-lock">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="11" height="11">
                    <rect x="4" y="11" width="16" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
            </span>
        ) }
    </button>
);

export const Row = ( { label, hint, children, last, stacked, locked } ) => (
    <div className={ `capms-settings-toggle-row ${ last ? '' : 'capms-settings-row--border' } ${ stacked ? 'capms-row--stacked' : '' } ${ locked ? 'capms-row--locked' : '' }` }>
        <div className="capms-settings-toggle-info">
            <span className="capms-settings-cache-label">{ label }</span>
            { hint && <span className="capms-settings-cache-hint">{ hint }</span> }
        </div>
        <div className="capms-row-control">{ children }</div>
    </div>
);

export const ToggleRow = ( { label, hint, checked, onChange, disabled, danger, locked, last, extra } ) => (
    <Row label={ label } hint={ hint } last={ last } locked={ disabled || locked }>
        { extra }
        <Switcher checked={ checked } onChange={ onChange } disabled={ disabled } danger={ danger } locked={ locked } label={ typeof label === 'string' ? label : undefined } />
    </Row>
);

export const SelectRow = ( { id, label, hint, value, options, onChange, disabled, last } ) => {
    const selectId = id || ( typeof label === 'string' ? 'capms-sel-' + label.toLowerCase().replace( /[^a-z0-9]+/g, '-' ) : undefined );
    return (
        <Row label={ selectId ? <label htmlFor={ selectId }>{ label }</label> : label } hint={ hint } last={ last } locked={ disabled }>
            <select id={ selectId } className="capms-settings-select" value={ value } onChange={ ( e ) => onChange( e.target.value ) } disabled={ disabled }>
                { options.map( ( opt ) => (
                    <option key={ opt.value } value={ opt.value }>{ opt.label }</option>
                ) ) }
            </select>
        </Row>
    );
};

export const Pill = ( { tone = 'blue', children } ) => (
    <span className={ `capms-scard-subcard-pill capms-scard-subcard-pill--${ tone } capms-pill` }>{ children }</span>
);

export const StatusPill = ( { ok, yes, no } ) => (
    <span className={ `capms-status-pill ${ ok ? 'capms-status-pill--ok' : 'capms-status-pill--bad' }` }>
        { ok ? <IconCheck /> : null }
        { ok ? ( yes || __( 'Available', 'captain-media-shield' ) ) : ( no || __( 'Not available', 'captain-media-shield' ) ) }
    </span>
);

export const Notice = ( { tone = 'info', children } ) => (
    <div className={ `capms-notice capms-notice--${ tone }` }>
        { tone === 'warning' || tone === 'error' ? <IconWarning /> : <IconInfo /> }
        <div>{ children }</div>
    </div>
);

export const StatCard = ( { icon, label, value, sub, tone = 'blue' } ) => (
    <div className={ `capms-stat-card capms-stat-card--${ tone }` }>
        <span className="capms-stat-icon">{ icon }</span>
        <div className="capms-stat-body">
            <span className="capms-stat-label">{ label }</span>
            <span className="capms-stat-value">{ value }</span>
            { sub && <span className="capms-stat-sub">{ sub }</span> }
        </div>
    </div>
);

export const ConfirmModal = ( { title, children, confirmLabel, danger, busy, onConfirm, onClose, icon } ) => (
    <SettingsCardModal
        title={ title }
        icon={ icon }
        onClose={ onClose }
        footer={
            <div className="capms-scard-footer-actions capms-confirm-actions">
                <button type="button" className="capms-scard-btn-cancel" onClick={ onClose } disabled={ busy }>
                    { __( 'Cancel', 'captain-media-shield' ) }
                </button>
                <button type="button" className={ `capms-scard-btn-save ${ danger ? 'capms-btn-danger' : '' }` } onClick={ onConfirm } disabled={ busy }>
                    { busy ? __( 'Working...', 'captain-media-shield' ) : confirmLabel }
                </button>
            </div>
        }
    >
        <div className="capms-confirm-body">{ children }</div>
    </SettingsCardModal>
);

export const Skeleton = ( { height = 120 } ) => (
    <div className="capms-skeleton" style={ { height } } />
);

export { default as SettingsCardModal } from './settings_card/settings_card_modal.jsx';

export const SettingsGroup = ( { title, count, badge, children } ) => (
    <div className="capms-sgroup">
        <div className="capms-sgroup-header">
            <span className="capms-sgroup-title">{ title }</span>
            { typeof count === 'number' && (
                <span className="capms-sgroup-badge">
                    { String( count ).padStart( 2, '0' ) } { count === 1 ? __( 'Feature', 'captain-media-shield' ) : __( 'Features', 'captain-media-shield' ) }
                </span>
            ) }
            { badge && <span className="capms-sgroup-badge">{ badge }</span> }
        </div>
        <div className="capms-sgroup-grid">
            { children }
        </div>
    </div>
);

export const InfoTip = ( { text } ) => {
    const tip = useGlobalTooltip( text );
    return (
        <span className="capms-info-tip" tabIndex="0" role="img" aria-label={ text } { ...tip }>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
        </span>
    );
};

export const SettingsSummaryCard = ( { icon, title, points = [], onGearClick, badge, toggle } ) => {
    const isEnabled = toggle ? !! toggle.checked : true;
    const { targetRef, highlighted, ping } = useAttentionPing();

    const handleGearClick = ( e ) => {
        if ( toggle?.locked ) {
            if ( onGearClick ) onGearClick();
            return;
        }
        if ( ! isEnabled ) {
            e.preventDefault();
            e.stopPropagation();
            ping( __( `Enable ${ title } to configure settings`, 'captain-media-shield' ) );
            return;
        }
        if ( onGearClick ) {
            onGearClick();
        }
    };

    return (
        <div className={ `capms-scard capms-scard--summary ${ ! isEnabled && ! toggle?.locked ? 'capms-scard--disabled' : '' }` }>
            <div className="capms-scard-top">
                <div className="capms-scard-heading">
                    { icon && <span className="capms-scard-icon">{ icon }</span> }
                    <h3 className="capms-scard-title">{ title }</h3>
                    { badge }
                </div>
                <div className="capms-scard-controls">
                    { toggle && (
                        <button
                            ref={ targetRef }
                            type="button"
                            role="switch"
                            className={ `capms-switcher ${ toggle.checked ? 'capms-switcher--on' : '' } ${ highlighted ? 'capms-switcher--pinged' : '' } ${ toggle.locked ? 'capms-switcher--locked' : '' }` }
                            onClick={ toggle.onChange }
                            aria-checked={ !! toggle.checked }
                            disabled={ toggle.disabled && ! toggle.locked }
                        >
                            <span className="capms-switcher-thumb" />
                            { toggle.locked && (
                                <span className="capms-switcher-lock">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="11" height="11">
                                        <rect x="4" y="11" width="16" height="11" rx="2" ry="2" />
                                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    </svg>
                                </span>
                            ) }
                        </button>
                    ) }
                    { onGearClick && (
                        <button
                            type="button"
                            className={ `capms-scard-gear ${ ! isEnabled && ! toggle?.locked ? 'capms-scard-gear--disabled' : '' }` }
                            onClick={ handleGearClick }
                            aria-label={ `${ title } settings` }
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                            </svg>
                        </button>
                    ) }
                </div>
            </div>

            <ul className="capms-scard-points">
                { points.map( ( p ) => (
                    <li key={ p.label } className={ p.warn ? 'capms-scard-point--warn' : '' }>
                        <span className="capms-scard-point-dot" />
                        <span className="capms-scard-point-label">{ p.label }</span>
                        <span className="capms-scard-point-value">{ p.value }</span>
                    </li>
                ) ) }
            </ul>
        </div>
    );
};

export { default as MultiSelect } from './multi_select/multi_select.jsx';
export { RangeSlider, ColorPicker };

