import React from 'react';
import { __ } from '@wordpress/i18n';
import MultiSelect from '../../components/multi_select/multi_select.jsx';
import { IconTag, IconEyeOff, IconLock, IconCheck } from '../../components/icons.jsx';
import './white_label.scss';

const HIDEABLE_ITEMS = [
    { key: 'bulk',           label: __( 'Bulk Optimizer', 'captain-media-shield' ) },
    { key: 'image-tools',    label: __( 'Smart Image Tools', 'captain-media-shield' ) },
    { key: 'images',         label: __( 'Image Settings', 'captain-media-shield' ) },
    { key: 'videos',         label: __( 'Video Settings', 'captain-media-shield' ) },
    { key: 'cleanup',        label: __( 'Media Cleanup', 'captain-media-shield' ) },
    { key: 'storage-health', label: __( 'Storage & Health', 'captain-media-shield' ) },
    { key: 'mcp',            label: __( 'MCP', 'captain-media-shield' ) },
    { key: 'ai-bg',          label: __( 'Background Removal', 'captain-media-shield' ) },
    { key: 'docs',           label: __( 'Documentation', 'captain-media-shield' ) },
    { key: 'help',           label: __( 'Help', 'captain-media-shield' ) },
    { key: 'our-products',   label: __( 'Our Products', 'captain-media-shield' ) },
];

const PREVIEW = {
    plugin_name:      'Acme Media Shield',
    menu_icon_light:  'https://acme.example/icon-light.svg',
    menu_icon_dark:   'https://acme.example/icon-dark.svg',
    hide_items:       [ 'docs', 'help', 'our-products' ],
    hide_plugin:      true,
};

const PRO_PERKS = [
    __( 'Rename the plugin in the admin menu and dashboard', 'captain-media-shield' ),
    __( 'Custom logo for light & dark mode in the dashboard', 'captain-media-shield' ),
    __( 'Hide sidebar menu items your clients don’t need', 'captain-media-shield' ),
    __( 'Hide the plugin from the Plugins list', 'captain-media-shield' ),
];

const WhiteLabelUpsell = () => {
    const proUpgradeUrl = ( typeof capms_data !== 'undefined' && capms_data.pro_upgrade_url ) ? capms_data.pro_upgrade_url : 'https://devangvachheta.gumroad.com/l/captain-media-shield-pro?utm_source=whitelabel-page&utm_medium=white_label&utm_campaign=captain_media_shield_pro';

    return (
        <div className="capms-wl-wrapper">
            <div className="capms-wl-header">
                <h1 className="capms-wl-title">{ __( 'White Label', 'captain-media-shield' ) }</h1>
                <p className="capms-wl-subtitle">
                    { __( 'Rename the plugin and customize logos in your WordPress admin.', 'captain-media-shield' ) }
                </p>
            </div>

            <div className="capms-wl-locked">
                <div className="capms-wl-locked-content" inert="" aria-hidden="true">
                    <form className="capms-wl-sections" onSubmit={ ( e ) => e.preventDefault() }>
                        { /* ── Branding section ── */ }
                        <div className="capms-wl-section">
                            <div className="capms-wl-section-header">
                                <div className="capms-wl-section-icon"><IconTag width="20" height="20" /></div>
                                <div>
                                    <h2>
                                        { __( 'Branding', 'captain-media-shield' ) }
                                        <span className="capms-wl-section-lock"><IconLock width="12" height="12" />{ __( 'PRO', 'captain-media-shield' ) }</span>
                                    </h2>
                                    <p>{ __( 'Change how the plugin appears in your WordPress admin.', 'captain-media-shield' ) }</p>
                                </div>
                            </div>

                            <div className="capms-wl-section-body">
                                <div className="capms-wl-field">
                                    <label htmlFor="capms-wl-preview-name">{ __( 'Plugin Display Name', 'captain-media-shield' ) }</label>
                                    <input
                                        id="capms-wl-preview-name"
                                        type="text"
                                        value={ PREVIEW.plugin_name }
                                        readOnly
                                        disabled
                                    />
                                    <p className="capms-wl-hint">
                                        { __( 'Replaces the plugin title shown in the Media admin menu and dashboard header.', 'captain-media-shield' ) }
                                    </p>
                                </div>

                                <div className="capms-wl-field-row">
                                    <div className="capms-wl-field">
                                        <label htmlFor="capms-wl-preview-icon-light">{ __( 'Dashboard Logo URL ( Light Mode )', 'captain-media-shield' ) }</label>
                                        <input
                                            id="capms-wl-preview-icon-light"
                                            type="url"
                                            value={ PREVIEW.menu_icon_light }
                                            readOnly
                                            disabled
                                        />
                                        <p className="capms-wl-hint">
                                            { __( 'Dashboard logo used when in light mode.', 'captain-media-shield' ) }
                                        </p>
                                    </div>

                                    <div className="capms-wl-field">
                                        <label htmlFor="capms-wl-preview-icon-dark">{ __( 'Dashboard Logo URL ( Dark Mode )', 'captain-media-shield' ) }</label>
                                        <input
                                            id="capms-wl-preview-icon-dark"
                                            type="url"
                                            value={ PREVIEW.menu_icon_dark }
                                            readOnly
                                            disabled
                                        />
                                        <p className="capms-wl-hint">
                                            { __( 'Dashboard logo used when in dark mode. Leave blank to use light mode logo.', 'captain-media-shield' ) }
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        { /* ── Menu visibility section ── */ }
                        <div className="capms-wl-section">
                            <div className="capms-wl-section-header">
                                <div className="capms-wl-section-icon"><IconEyeOff width="20" height="20" /></div>
                                <div>
                                    <h2>
                                        { __( 'Menu Visibility', 'captain-media-shield' ) }
                                        <span className="capms-wl-section-lock"><IconLock width="12" height="12" />{ __( 'PRO', 'captain-media-shield' ) }</span>
                                    </h2>
                                    <p>{ __( 'Choose which menu items to hide from the dashboard sidebar.', 'captain-media-shield' ) }</p>
                                </div>
                            </div>

                            <div className="capms-wl-section-body">
                                <MultiSelect
                                    options={ HIDEABLE_ITEMS.map( ( item ) => ( { key: item.key, label: item.label } ) ) }
                                    value={ PREVIEW.hide_items }
                                    onChange={ () => {} }
                                    placeholder={ __( 'Select menu items to hide…', 'captain-media-shield' ) }
                                    disabled
                                />
                                <p className="capms-wl-hint">
                                    { __( 'Hidden items can still be accessed directly via URL. Note: White Label itself cannot be hidden.', 'captain-media-shield' ) }
                                </p>

                                <div className="capms-wl-divider" />

                                <label className="capms-wl-checkbox capms-wl-checkbox--wide capms-wl-checkbox--checked">
                                    <input
                                        type="checkbox"
                                        checked={ PREVIEW.hide_plugin }
                                        readOnly
                                        disabled
                                    />
                                    <span>{ __( 'Hide plugin from the Plugins list ( Plugins → Installed Plugins )', 'captain-media-shield' ) }</span>
                                </label>
                                <p className="capms-wl-hint">
                                    { __( 'Hides both the free and Pro versions of this plugin from the WordPress Plugins screen.', 'captain-media-shield' ) }
                                </p>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="capms-wl-locked-overlay">
                    <div className="capms-wl-lock-card" role="region" aria-label={ __( 'White Label is a Pro feature', 'captain-media-shield' ) }>
                        <span className="capms-wl-lock-icon"><IconLock width="24" height="24" /></span>
                        <span className="capms-wl-upsell-badge">{ __( 'PRO', 'captain-media-shield' ) }</span>
                        <h2>{ __( 'Unlock White Label with Pro', 'captain-media-shield' ) }</h2>
                        <p>{ __( 'Make the plugin look like your own product for clients and agency sites:', 'captain-media-shield' ) }</p>
                        <ul className="capms-wl-lock-perks">
                            { PRO_PERKS.map( ( perk ) => (
                                <li key={ perk }><span className="capms-wl-lock-check"><IconCheck width="12" height="12" /></span>{ perk }</li>
                            ) ) }
                        </ul>
                        <a
                            className="capms-wl-upsell-btn"
                            href={ proUpgradeUrl }
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            { __( 'Upgrade to Pro', 'captain-media-shield' ) }
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WhiteLabelUpsell;
