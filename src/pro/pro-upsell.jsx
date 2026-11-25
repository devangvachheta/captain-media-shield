import React, { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { PageHeader, Section, Row, ToggleRow, SettingsGroup, SettingsSummaryCard } from '../components/ui.jsx';
import { IconImage, IconResize, IconLayers, IconZap, IconSparkle, IconShield } from '../components/icons.jsx';
import { getProUpgradeUrl } from './features.js';
import ProBanner from '../components/pro_banner/pro_banner.jsx';
import ProUpgradeModal from '../components/pro_upgrade_modal/pro_upgrade_modal.jsx';
import './pro.scss';

export const FEATURE_ICONS = {
    'watermark':   <IconImage />,
    'image-tools': <IconResize />,
    'canvas':      <IconResize />,
    'trim':        <IconLayers />,
    'png':         <IconZap />,
    'ai-bg':       <IconSparkle />,
};

const ProBadge = () => <span className="capms-pro-pill">{ __( 'PRO', 'captain-media-shield' ) }</span>;

/**
 * Pro feature page fallback when Pro add-on is not active.
 * Exactly like Captain Feed for YouTube's settings page:
 * Shows the real feature cards / settings sections with "PRO" badges,
 * locked switch, opens ProUpgradeModal on interaction, and renders ProBanner at bottom.
 */
export const ProFeatureUpsell = ( { featureId } ) => {
    const [ modal, setModal ] = useState( { open: false, title: '', desc: '', features: [] } );

    const openPro = ( title, desc, features = [] ) => {
        setModal( {
            open: true,
            title: title ? `${ title } ${ __( 'is a Pro feature', 'captain-media-shield' ) }` : __( 'Available on Pro', 'captain-media-shield' ),
            desc: desc || __( 'Upgrade to Captain Media Shield Pro to unlock this feature along with all other Pro enhancements.', 'captain-media-shield' ),
            features,
        } );
    };

    const isAiBg = featureId === 'ai-bg';

    if ( isAiBg ) {
        return (
            <div className="capms-settings-wrapper capms-pro-feature-page">
                <PageHeader
                    title={ <>{ __( 'AI Background Removal', 'captain-media-shield' ) } <ProBadge /></> }
                    subtitle={ __( 'Strip cluttered backdrops from product photos on upload, or on demand from the Media Library, using Remove.bg.', 'captain-media-shield' ) }
                />

                <div className="capms-settings-sections">
                    <Section icon={ <IconSparkle /> } title={ __( 'Remove.bg Connection', 'captain-media-shield' ) }>
                        <div
                            role="button"
                            tabIndex={ 0 }
                            onKeyDown={ ( e ) => {
                                if ( e.key === 'Enter' || e.key === ' ' ) {
                                    e.preventDefault();
                                    openPro(
                                        __( 'AI Background Removal', 'captain-media-shield' ),
                                        __( 'Strips cluttered backgrounds automatically on upload, or on demand from the Media Library, using Remove.bg.', 'captain-media-shield' ),
                                        [
                                            __( 'Automatic removal on upload (optional)', 'captain-media-shield' ),
                                            __( '1-click removal from the Media Library', 'captain-media-shield' ),
                                            __( 'Built-in API key connection test', 'captain-media-shield' ),
                                            __( 'Apply to WooCommerce products only or all images', 'captain-media-shield' ),
                                        ]
                                    );
                                }
                            } }
                            onClick={ () => openPro(
                                __( 'AI Background Removal', 'captain-media-shield' ),
                                __( 'Strips cluttered backgrounds automatically on upload, or on demand from the Media Library, using Remove.bg.', 'captain-media-shield' ),
                                [
                                    __( 'Automatic removal on upload (optional)', 'captain-media-shield' ),
                                    __( '1-click removal from the Media Library', 'captain-media-shield' ),
                                    __( 'Built-in API key connection test', 'captain-media-shield' ),
                                    __( 'Apply to WooCommerce products only or all images', 'captain-media-shield' ),
                                ]
                            ) }
                            style={ { cursor: 'pointer' } }
                        >
                            <ToggleRow
                                label={ __( 'Enable AI background removal', 'captain-media-shield' ) }
                                hint={ __( 'Requires a Remove.bg API key. Each processed image consumes one Remove.bg credit.', 'captain-media-shield' ) }
                                checked={ false }
                                locked={ true }
                                onChange={ () => {} }
                            />
                        </div>
                        <Row
                            last
                            stacked
                            label={ __( 'Remove.bg API key', 'captain-media-shield' ) }
                            hint={ <>{ __( 'Get your free API key at', 'captain-media-shield' ) } <a href="https://www.remove.bg/api" target="_blank" rel="noopener noreferrer">remove.bg/api</a></> }
                        >
                            <div className="capms-pro-media-field" style={ { display: 'flex', gap: '10px', alignItems: 'center' } }>
                                <input
                                    type="password"
                                    autoComplete="off"
                                    className="capms-input capms-input--wide"
                                    value="••••••••••••••••••••••••••••••••"
                                    readOnly
                                    onClick={ () => openPro( __( 'Remove.bg Connection', 'captain-media-shield' ) ) }
                                />
                                <button
                                    type="button"
                                    className="capms-btn capms-btn--ghost"
                                    onClick={ () => openPro( __( 'Remove.bg API Test', 'captain-media-shield' ) ) }
                                >
                                    { __( 'Test API Connection', 'captain-media-shield' ) }
                                </button>
                            </div>
                        </Row>
                    </Section>

                    <Section icon={ <IconShield /> } title={ __( 'When to remove backgrounds', 'captain-media-shield' ) }>
                        <div
                            role="button"
                            tabIndex={ 0 }
                            onKeyDown={ ( e ) => {
                                if ( e.key === 'Enter' || e.key === ' ' ) {
                                    e.preventDefault();
                                    openPro(
                                        __( 'Auto-remove on upload', 'captain-media-shield' ),
                                        __( 'Automatically remove backgrounds from matching images as they are uploaded to your site.', 'captain-media-shield' ),
                                        [
                                            __( 'Automatic removal on upload (optional)', 'captain-media-shield' ),
                                            __( 'Target scope for WooCommerce products only', 'captain-media-shield' ),
                                        ]
                                    );
                                }
                            } }
                            onClick={ () => openPro(
                                __( 'Auto-remove on upload', 'captain-media-shield' ),
                                __( 'Automatically remove backgrounds from matching images as they are uploaded to your site.', 'captain-media-shield' ),
                                [
                                    __( 'Automatic removal on upload (optional)', 'captain-media-shield' ),
                                    __( 'Target scope for WooCommerce products only', 'captain-media-shield' ),
                                ]
                            ) }
                            style={ { cursor: 'pointer' } }
                        >
                            <ToggleRow
                                label={ __( 'Auto-remove on upload', 'captain-media-shield' ) }
                                hint={ __( 'Automatically remove backgrounds from matching images as they are uploaded.', 'captain-media-shield' ) }
                                checked={ false }
                                locked={ true }
                                onChange={ () => {} }
                            />
                        </div>
                        <Row
                            last
                            label={ __( 'Target scope', 'captain-media-shield' ) }
                            hint={ __( 'Select which uploads are processed by AI background removal.', 'captain-media-shield' ) }
                        >
                            <select
                                className="capms-select"
                                disabled
                                value="wc_only"
                                onChange={ () => {} }
                            >
                                <option value="wc_only">{ __( 'WooCommerce Products Only', 'captain-media-shield' ) }</option>
                                <option value="all">{ __( 'All Media Library Uploads', 'captain-media-shield' ) }</option>
                            </select>
                        </Row>
                    </Section>
                </div>

                <ProBanner />

                <ProUpgradeModal
                    open={ modal.open }
                    onClose={ () => setModal( { ...modal, open: false } ) }
                    title={ modal.title }
                    description={ modal.desc }
                    features={ modal.features }
                    ctaUrl={ getProUpgradeUrl() }
                />
            </div>
        );
    }

    // Default: Smart Image Tools page
    const watermarkFeatures = [
        __( 'Image (PNG logo) or custom text watermark', 'captain-media-shield' ),
        __( '9 position anchors, opacity, scale and margin controls', 'captain-media-shield' ),
        __( 'Apply to all uploads or WooCommerce products only', 'captain-media-shield' ),
        __( 'Option to watermark only full-size image', 'captain-media-shield' ),
    ];

    const canvasFeatures = [
        __( '1:1 Square (WooCommerce), 4:3, 3:4, 16:9 or custom ratio', 'captain-media-shield' ),
        __( 'Solid color, transparent or auto-detect edge fill', 'captain-media-shield' ),
        __( 'Centers subject without cropping product edges', 'captain-media-shield' ),
        __( 'Target scope for WooCommerce products only', 'captain-media-shield' ),
    ];

    const trimFeatures = [
        __( 'Cuts away empty white or transparent borders automatically', 'captain-media-shield' ),
        __( 'Adjustable tolerance threshold (pure white to noisy)', 'captain-media-shield' ),
        __( 'Custom inner padding buffer around subjects', 'captain-media-shield' ),
        __( 'Target scope for WooCommerce products only', 'captain-media-shield' ),
    ];

    const pngFeatures = [
        __( 'Converts heavy opaque PNGs to lightweight WebP or JPEG', 'captain-media-shield' ),
        __( 'Adjustable conversion quality slider (40% - 100%)', 'captain-media-shield' ),
        __( 'Transparent PNGs are preserved untouched automatically', 'captain-media-shield' ),
        __( 'Saves up to 85% disk space on product catalogs', 'captain-media-shield' ),
    ];

    return (
        <div className="capms-settings-wrapper capms-pro-feature-page">
            <PageHeader
                title={ <>{ __( 'Smart Image Tools', 'captain-media-shield' ) } <ProBadge /></> }
                subtitle={ __( 'Manage Watermark Engine, Smart Canvas, Whitespace Trimming, and PNG Flattening from one unified dashboard.', 'captain-media-shield' ) }
            />

            <div className="capms-settings-sections">
                <SettingsGroup title={ __( 'Product Image Enhancements', 'captain-media-shield' ) } count={ 4 }>
                    { /* Card 1: Watermark Engine */ }
                    <SettingsSummaryCard
                        icon={ <IconImage /> }
                        title={ __( 'Watermark Engine', 'captain-media-shield' ) }
                        badge={
                            <span className="capms-pro-badge capms-pro-badge--highlight" style={ { fontSize: 9, padding: '2px 6px' } }>
                                PRO
                            </span>
                        }
                        onGearClick={ () => openPro(
                            __( 'Watermark Engine', 'captain-media-shield' ),
                            __( 'Stamp your logo or copyright text on uploads and thumbnails automatically with precision positioning.', 'captain-media-shield' ),
                            watermarkFeatures
                        ) }
                        toggle={ {
                            checked: false,
                            locked: true,
                            onChange: () => openPro(
                                __( 'Watermark Engine', 'captain-media-shield' ),
                                __( 'Stamp your logo or copyright text on uploads and thumbnails automatically with precision positioning.', 'captain-media-shield' ),
                                watermarkFeatures
                            ),
                        } }
                        points={ [
                            {
                                label: __( 'Status', 'captain-media-shield' ),
                                value: __( 'Off', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Watermark type', 'captain-media-shield' ),
                                value: __( 'Image (Logo PNG)', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Anchor position', 'captain-media-shield' ),
                                value: __( 'Bottom Right', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Target scope', 'captain-media-shield' ),
                                value: __( 'All Media Library Uploads', 'captain-media-shield' ),
                            },
                        ] }
                    />

                    { /* Card 2: Smart Canvas (No-Crop) */ }
                    <SettingsSummaryCard
                        icon={ <IconResize /> }
                        title={ __( 'Smart Canvas (No-Crop)', 'captain-media-shield' ) }
                        badge={
                            <span className="capms-pro-badge capms-pro-badge--highlight" style={ { fontSize: 9, padding: '2px 6px' } }>
                                PRO
                            </span>
                        }
                        onGearClick={ () => openPro(
                            __( 'Smart Canvas (No-Crop)', 'captain-media-shield' ),
                            __( 'Centers photos on a uniform aspect ratio canvas with solid, transparent or auto-edge fill without cutting products.', 'captain-media-shield' ),
                            canvasFeatures
                        ) }
                        toggle={ {
                            checked: false,
                            locked: true,
                            onChange: () => openPro(
                                __( 'Smart Canvas (No-Crop)', 'captain-media-shield' ),
                                __( 'Centers photos on a uniform aspect ratio canvas with solid, transparent or auto-edge fill without cutting products.', 'captain-media-shield' ),
                                canvasFeatures
                            ),
                        } }
                        points={ [
                            {
                                label: __( 'Status', 'captain-media-shield' ),
                                value: __( 'Off', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Aspect ratio', 'captain-media-shield' ),
                                value: __( '1:1 Square (WooCommerce)', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Background fill', 'captain-media-shield' ),
                                value: __( 'Solid Color (#ffffff)', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Target scope', 'captain-media-shield' ),
                                value: __( 'WooCommerce Products Only', 'captain-media-shield' ),
                            },
                        ] }
                    />

                    { /* Card 3: Auto Whitespace Trim */ }
                    <SettingsSummaryCard
                        icon={ <IconLayers /> }
                        title={ __( 'Auto Whitespace Trim', 'captain-media-shield' ) }
                        badge={
                            <span className="capms-pro-badge capms-pro-badge--highlight" style={ { fontSize: 9, padding: '2px 6px' } }>
                                PRO
                            </span>
                        }
                        onGearClick={ () => openPro(
                            __( 'Auto Whitespace Trim', 'captain-media-shield' ),
                            __( 'Cuts away empty white or transparent borders around product photos so subjects fill the frame.', 'captain-media-shield' ),
                            trimFeatures
                        ) }
                        toggle={ {
                            checked: false,
                            locked: true,
                            onChange: () => openPro(
                                __( 'Auto Whitespace Trim', 'captain-media-shield' ),
                                __( 'Cuts away empty white or transparent borders around product photos so subjects fill the frame.', 'captain-media-shield' ),
                                trimFeatures
                            ),
                        } }
                        points={ [
                            {
                                label: __( 'Status', 'captain-media-shield' ),
                                value: __( 'Off', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Tolerance', 'captain-media-shield' ),
                                value: __( 'Balanced (15)', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Inner padding buffer', 'captain-media-shield' ),
                                value: '10 px',
                            },
                            {
                                label: __( 'Target scope', 'captain-media-shield' ),
                                value: __( 'WooCommerce Products Only', 'captain-media-shield' ),
                            },
                        ] }
                    />

                    { /* Card 4: Smart PNG Flattening */ }
                    <SettingsSummaryCard
                        icon={ <IconZap /> }
                        title={ __( 'Smart PNG Flattening', 'captain-media-shield' ) }
                        badge={
                            <span className="capms-pro-badge capms-pro-badge--highlight" style={ { fontSize: 9, padding: '2px 6px' } }>
                                PRO
                            </span>
                        }
                        onGearClick={ () => openPro(
                            __( 'Smart PNG Flattening', 'captain-media-shield' ),
                            __( 'Detects opaque PNG images with no transparency and flattens them to compact WebP or JPEG.', 'captain-media-shield' ),
                            pngFeatures
                        ) }
                        toggle={ {
                            checked: false,
                            locked: true,
                            onChange: () => openPro(
                                __( 'Smart PNG Flattening', 'captain-media-shield' ),
                                __( 'Detects opaque PNG images with no transparency and flattens them to compact WebP or JPEG.', 'captain-media-shield' ),
                                pngFeatures
                            ),
                        } }
                        points={ [
                            {
                                label: __( 'Status', 'captain-media-shield' ),
                                value: __( 'Off', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Convert format', 'captain-media-shield' ),
                                value: __( 'WebP (High-Compression)', 'captain-media-shield' ),
                            },
                            {
                                label: __( 'Output quality', 'captain-media-shield' ),
                                value: '85%',
                            },
                            {
                                label: __( 'Transparent PNGs', 'captain-media-shield' ),
                                value: __( 'Preserved untouched', 'captain-media-shield' ),
                            },
                        ] }
                    />
                </SettingsGroup>
            </div>

            <ProBanner />

            <ProUpgradeModal
                open={ modal.open }
                onClose={ () => setModal( { ...modal, open: false } ) }
                title={ modal.title }
                description={ modal.desc }
                features={ modal.features }
                ctaUrl={ getProUpgradeUrl() }
            />
        </div>
    );
};
