import React from 'react';
import { __ } from '@wordpress/i18n';
import { isProActive } from '../../pro/features.js';
import {
    CAPMS_PRO_URL_PRICING_TABLE,
    CAPMS_BUNDLE_URL_PRICING_TABLE,
} from '../../constants/pro.js';
import './upgrade.scss';

const PRO_URL = CAPMS_PRO_URL_PRICING_TABLE;
const BUNDLE_URL = CAPMS_BUNDLE_URL_PRICING_TABLE;

const FEATURES = [
    {
        label: __( 'Bulk Image & Video Optimizer (lossy & lossless compression)', 'captain-media-shield' ),
        free: true,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Automatic WebP & AVIF Conversion on upload & on demand', 'captain-media-shield' ),
        free: true,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Video FastStart Stream Optimization & WebM Conversion', 'captain-media-shield' ),
        free: true,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'EXIF & Camera Metadata Stripping (privacy protection)', 'captain-media-shield' ),
        free: true,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Media Cleanup Scanner (unused & orphaned thumbnail removal)', 'captain-media-shield' ),
        free: true,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Storage Health & Disk Usage Diagnostics', 'captain-media-shield' ),
        free: true,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Model Context Protocol (MCP) AI Assistant Server', 'captain-media-shield' ),
        free: true,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Image & Text Watermarking Engine (custom logo, opacity & 9 anchor positions)', 'captain-media-shield' ),
        free: false,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Smart Uniform Canvas Resizer (WooCommerce 1:1 product grids without cropping edges)', 'captain-media-shield' ),
        free: false,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Auto Whitespace & Transparent Border Trimming with custom padding buffer', 'captain-media-shield' ),
        free: false,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'Smart PNG Flattening to JPG/WebP (prevents heavy PNGs in media library)', 'captain-media-shield' ),
        free: false,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'AI Background Removal (Remove.bg automatic upload & Media Library 1-click)', 'captain-media-shield' ),
        free: false,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'White Label Agency Mode (custom plugin name, dashboard logos & hide menu items)', 'captain-media-shield' ),
        free: false,
        pro: true,
        bundle: true,
    },
    {
        label: __( 'All 7 Captain Pro Plugins Included (YouTube Feed, Social Review, Advance Filter, Widgets Kit, Live Chat, Funnel & Media Shield)', 'captain-media-shield' ),
        free: false,
        pro: false,
        bundle: true,
    },
    {
        label: __( 'All Future Captain Plugins & Add-ons Included', 'captain-media-shield' ),
        free: false,
        pro: false,
        bundle: true,
    },
    {
        label: __( 'License Scope', 'captain-media-shield' ),
        free: __( 'Free Edition', 'captain-media-shield' ),
        pro: __( '1 to 5 Websites', 'captain-media-shield' ),
        bundle: __( 'Unlimited Websites', 'captain-media-shield' ),
    },
    {
        label: __( 'Customer Support', 'captain-media-shield' ),
        free: __( 'Community Forums', 'captain-media-shield' ),
        pro: __( 'Priority Developer Support', 'captain-media-shield' ),
        bundle: __( 'VIP 1-on-1 Dedicated Support', 'captain-media-shield' ),
    },
];

const BUNDLE_PLUGINS = [
    { name: 'Captain Media Shield Pro', tag: __( 'Media & Storage Optimizer', 'captain-media-shield' ) },
    { name: 'Captain Feed for YouTube Pro', tag: __( 'YouTube Video Feeds', 'captain-media-shield' ) },
    { name: 'Captain Social Review Pro', tag: __( 'Google, Yelp & Social Reviews', 'captain-media-shield' ) },
    { name: 'Captain Advance Filter Pro', tag: __( 'Smart AJAX Filters & Search', 'captain-media-shield' ) },
    { name: 'Captain Widgets Kit Pro', tag: __( '50+ Elementor Widgets', 'captain-media-shield' ) },
    { name: 'Captain Live Chat Pro', tag: __( 'AI Self-Hosted Live Chat', 'captain-media-shield' ) },
    { name: 'Captain Funnel Pro', tag: __( 'WhatsApp & Lead Generation', 'captain-media-shield' ) },
];

const IconCheck = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

const IconCross = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const Cell = ( { value, variant } ) => {
    if ( typeof value === 'string' ) {
        return <span className={ `capms-up-cell-text capms-up-cell-text--${ variant }` }>{ value }</span>;
    }
    return value
        ? <span className={ `capms-up-icon capms-up-icon--yes capms-up-icon--${ variant }` }><IconCheck /></span>
        : <span className="capms-up-icon capms-up-icon--no"><IconCross /></span>;
};

const Upgrade = () => {
    const isPro = isProActive();

    // Already on Pro
    if ( isPro ) {
        return (
            <div className="capms-up-wrapper">
                <div className="capms-up-header">
                    <div>
                        <h1 className="capms-up-title">{ __( 'Upgrade & Bundle Plans', 'captain-media-shield' ) }</h1>
                        <p className="capms-up-subtitle">
                            { __( 'You\u2019re currently on Captain Media Shield Pro. Explore the All-Access Bundle for all other Captain plugins!', 'captain-media-shield' ) }
                        </p>
                    </div>
                    <a className="capms-up-cta capms-up-cta--bundle" href={ BUNDLE_URL } target="_blank" rel="noopener noreferrer">
                        { __( 'Get All-Access Bundle (20% OFF)', 'captain-media-shield' ) }
                    </a>
                </div>

                { /* Bundle Highlight Card */ }
                <div className="capms-bundle-hero">
                    <div className="capms-bundle-hero-badge">
                        <span>⚡ { __( 'BLACK FRIDAY SPECIAL • 20% OFF', 'captain-media-shield' ) }</span>
                    </div>
                    <h2 className="capms-bundle-hero-title">
                        { __( 'Complete Your Stack with the Captain All-Access Bundle', 'captain-media-shield' ) }
                    </h2>
                    <p className="capms-bundle-hero-desc">
                        { __( 'Get all 7 Captain Pro plugins with unlimited website licenses, white-label branding, and VIP support at a flat 20% discount.', 'captain-media-shield' ) }
                    </p>
                    <div className="capms-bundle-plugins-grid">
                        { BUNDLE_PLUGINS.map( ( p, i ) => (
                            <div className="capms-bundle-plugin-item" key={ i }>
                                <span className="capms-bundle-plugin-bullet">✓</span>
                                <div>
                                    <strong>{ p.name }</strong>
                                    <span>{ p.tag }</span>
                                </div>
                            </div>
                        ) ) }
                    </div>
                    <div className="capms-bundle-hero-action">
                        <a className="capms-bundle-hero-btn" href={ BUNDLE_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Upgrade to All-Access Bundle (20% OFF)', 'captain-media-shield' ) } &rarr;
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="capms-up-wrapper">
            { /* Black Friday Top Banner */ }
            <div className="capms-up-sale-banner">
                <div className="capms-up-sale-badge">
                    <span>⚡ { __( 'BLACK FRIDAY SALE', 'captain-media-shield' ) }</span>
                </div>
                <div className="capms-up-sale-text">
                    <strong>{ __( 'Flat 20% OFF on Media Shield Pro & All-Access Bundle!', 'captain-media-shield' ) }</strong>
                    <span>{ __( 'Save big on single plugin Pro licenses and the All-Access Bundle. Limited time deal valid until 3 December.', 'captain-media-shield' ) }</span>
                </div>
                <div className="capms-up-sale-tag">
                    { __( '20% OFF APPLIED', 'captain-media-shield' ) }
                </div>
            </div>

            { /* Page Header */ }
            <div className="capms-up-header">
                <div>
                    <h1 className="capms-up-title">{ __( 'Choose Your Plan', 'captain-media-shield' ) }</h1>
                    <p className="capms-up-subtitle">
                        { __( 'Compare Free, Pro, and the All-Access Bundle. Transparent features, no hidden limits.', 'captain-media-shield' ) }
                    </p>
                </div>
                <div className="capms-up-header-actions">
                    <a className="capms-up-cta" href={ PRO_URL } target="_blank" rel="noopener noreferrer">
                        { __( 'Upgrade to Pro (20% OFF)', 'captain-media-shield' ) }
                    </a>
                    <a className="capms-up-cta capms-up-cta--bundle" href={ BUNDLE_URL } target="_blank" rel="noopener noreferrer">
                        { __( 'Get All-Access Bundle', 'captain-media-shield' ) }
                    </a>
                </div>
            </div>

            { /* Comparison Table (Free vs Pro vs Bundle) */ }
            <div className="capms-up-table">
                { /* Header Row */ }
                <div className="capms-up-row capms-up-row--head">
                    <div className="capms-up-col capms-up-col--feature">
                        { __( 'Features & Capabilities', 'captain-media-shield' ) }
                    </div>
                    <div className="capms-up-col capms-up-col--free">
                        <span className="capms-col-head-name">{ __( 'Free', 'captain-media-shield' ) }</span>
                        <span className="capms-col-head-sub">{ __( 'Always Free', 'captain-media-shield' ) }</span>
                    </div>
                    <div className="capms-up-col capms-up-col--pro">
                        <div className="capms-col-head-pill">{ __( '20% OFF', 'captain-media-shield' ) }</div>
                        <span className="capms-col-head-name">{ __( 'Media Shield Pro', 'captain-media-shield' ) }</span>
                        <span className="capms-col-head-sub">{ __( 'Single Plugin', 'captain-media-shield' ) }</span>
                        <a className="capms-up-cta-table-head" href={ PRO_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Get Pro', 'captain-media-shield' ) }
                        </a>
                    </div>
                    <div className="capms-up-col capms-up-col--bundle">
                        <div className="capms-col-head-pill capms-col-head-pill--bundle">{ __( 'BEST VALUE • 20% OFF', 'captain-media-shield' ) }</div>
                        <span className="capms-col-head-name">{ __( 'All-Access Bundle', 'captain-media-shield' ) }</span>
                        <span className="capms-col-head-sub">{ __( 'All 7 Captain Plugins', 'captain-media-shield' ) }</span>
                        <a className="capms-up-cta-table-head capms-up-cta-table-head--bundle" href={ BUNDLE_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Get Bundle', 'captain-media-shield' ) }
                        </a>
                    </div>
                </div>

                { /* Feature Rows */ }
                { FEATURES.map( ( row, i ) => (
                    <div className="capms-up-row" key={ i }>
                        <div className="capms-up-col capms-up-col--feature">{ row.label }</div>
                        <div className="capms-up-col capms-up-col--free">
                            <Cell value={ row.free } variant="free" />
                        </div>
                        <div className="capms-up-col capms-up-col--pro">
                            <Cell value={ row.pro } variant="pro" />
                        </div>
                        <div className="capms-up-col capms-up-col--bundle">
                            <Cell value={ row.bundle } variant="bundle" />
                        </div>
                    </div>
                ) ) }

                { /* Footer Action Row */ }
                <div className="capms-up-row capms-up-row--footer">
                    <div className="capms-up-col capms-up-col--feature" />
                    <div className="capms-up-col capms-up-col--free">
                        <span className="capms-up-footer-free-label">{ __( 'Active Plan', 'captain-media-shield' ) }</span>
                    </div>
                    <div className="capms-up-col capms-up-col--pro">
                        <a className="capms-up-cta capms-up-cta--table" href={ PRO_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Upgrade to Pro', 'captain-media-shield' ) }
                        </a>
                    </div>
                    <div className="capms-up-col capms-up-col--bundle">
                        <a className="capms-up-cta capms-up-cta--table capms-up-cta--bundle" href={ BUNDLE_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Get All-Access Bundle', 'captain-media-shield' ) }
                        </a>
                    </div>
                </div>
            </div>

            { /* Dedicated All-Access Bundle Showcase Card */ }
            <div className="capms-bundle-hero">
                <div className="capms-bundle-hero-badge">
                    <span>👑 { __( 'ALL-IN-ONE POWERHOUSE • BLACK FRIDAY 20% OFF', 'captain-media-shield' ) }</span>
                </div>
                <h2 className="capms-bundle-hero-title">
                    { __( 'Unlock All 7 Captain Pro Plugins in One Bundle', 'captain-media-shield' ) }
                </h2>
                <p className="capms-bundle-hero-desc">
                    { __( 'Why buy single licenses when you can get the entire Captain WordPress ecosystem at an unbeatable 20% Black Friday discount? Built for agencies, developers, and serious site owners.', 'captain-media-shield' ) }
                </p>

                <div className="capms-bundle-plugins-grid">
                    { BUNDLE_PLUGINS.map( ( plugin, idx ) => (
                        <div className="capms-bundle-plugin-item" key={ idx }>
                            <span className="capms-bundle-plugin-bullet">✓</span>
                            <div>
                                <strong>{ plugin.name }</strong>
                                <span>{ plugin.tag }</span>
                            </div>
                        </div>
                    ) ) }
                </div>

                <div className="capms-bundle-hero-footer">
                    <div className="capms-bundle-hero-perks">
                        <span>✨ { __( 'Unlimited Websites', 'captain-media-shield' ) }</span>
                        <span>✨ { __( 'Full White Label Agency Rights', 'captain-media-shield' ) }</span>
                        <span>✨ { __( 'All Future Plugins Included', 'captain-media-shield' ) }</span>
                        <span>✨ { __( 'VIP 1-on-1 Priority Support', 'captain-media-shield' ) }</span>
                    </div>
                    <a className="capms-bundle-hero-btn" href={ BUNDLE_URL } target="_blank" rel="noopener noreferrer">
                        { __( 'Claim All-Access Bundle (20% OFF)', 'captain-media-shield' ) } &rarr;
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Upgrade;
