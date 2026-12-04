import React, { useRef, useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { isProActive } from '../../pro/features.js';
import {
    CAPMS_PRO_URL_PRICING_TABLE,
    CAPMS_BUNDLE_URL_PRICING_TABLE,
} from '../../constants/pro.js';
import './upgrade.scss';

const PRO_URL = CAPMS_PRO_URL_PRICING_TABLE;
const BUNDLE_URL = CAPMS_BUNDLE_URL_PRICING_TABLE;
const GUMROAD = 'https://devangvachheta.gumroad.com/l/';

const PLUGINS = [
    {
        name: 'Captain Media Shield Pro',
        tag: __( 'Media and storage optimizer', 'captain-media-shield' ),
        description: __(
            'Image & text watermarking, Smart Uniform Canvas Resizer, auto whitespace trim, PNG flattening, AI background removal and white label.',
            'captain-media-shield'
        ),
        url: GUMROAD + 'captain-media-shield-pro',
        current: true,
    },
    {
        name: 'Captain Feed for YouTube Pro',
        tag: __( 'YouTube feeds and video analytics', 'captain-media-shield' ),
        description: __(
            'Live Stream feeds, video analytics and CTR, downtime alerts, quota optimizer, 8+ card styles, infinity scroll and white label.',
            'captain-media-shield'
        ),
        url: GUMROAD + 'captain-feed-for-youtube-pro',
    },
    {
        name: 'Captain Widgets Kit Pro',
        tag: __( '50+ Elementor widgets', 'captain-media-shield' ),
        description: __(
            '50+ creative Elementor widgets, advanced post grids, form stylers, interactive animations and pro design templates.',
            'captain-media-shield'
        ),
        url: GUMROAD + 'captain-widgets-kit-pro',
    },
    {
        name: 'Captain Social Review Pro',
        tag: __( 'Multi-platform social reviews', 'captain-media-shield' ),
        description: __(
            'Display verified reviews from Google, Facebook, Yelp, Trustpilot, TripAdvisor and 6+ platforms with auto-sync and AI badges.',
            'captain-media-shield'
        ),
        url: GUMROAD + 'captain-social-review',
    },
    {
        name: 'Captain Advance Filter Pro',
        tag: __( 'Smart AJAX filters and search', 'captain-media-shield' ),
        description: __(
            'AJAX facet filtering, keyword search, price range, categories, tags and custom taxonomy filters with clean SEO URLs.',
            'captain-media-shield'
        ),
        url: GUMROAD + 'captain-advance-filter-pro',
    },
    {
        name: 'Captain Live Chat Pro',
        tag: __( 'AI self-hosted live chat', 'captain-media-shield' ),
        description: __(
            'Self-hosted AI live chat, automated trigger rules, canned replies, agent routing and unlimited conversation history.',
            'captain-media-shield'
        ),
        url: GUMROAD + 'cytsgs',
    },
];

const FREE_HIGHLIGHTS = [
    __( 'Bulk Image & Video Optimizer (lossy & lossless)', 'captain-media-shield' ),
    __( 'Automatic WebP & AVIF conversion on upload & demand', 'captain-media-shield' ),
    __( 'Video FastStart & WebM compression', 'captain-media-shield' ),
    __( 'EXIF & camera metadata stripping', 'captain-media-shield' ),
    __( 'Media cleanup scanner & storage health diagnostics', 'captain-media-shield' ),
];

const PRO_HIGHLIGHTS = [
    __( 'Image & text watermarking engine (9 anchor positions)', 'captain-media-shield' ),
    __( 'Smart Uniform Canvas Resizer (no-crop product grids)', 'captain-media-shield' ),
    __( 'Auto whitespace & transparent border trimming', 'captain-media-shield' ),
    __( 'Smart PNG flattening to JPG/WebP', 'captain-media-shield' ),
    __( 'AI Background Removal (Remove.bg integration)', 'captain-media-shield' ),
    __( 'White label agency branding', 'captain-media-shield' ),
];

const BUNDLE_PERKS = [
    __( 'Unlimited websites license', 'captain-media-shield' ),
    __( 'White label agency rights', 'captain-media-shield' ),
    __( 'Priority developer support', 'captain-media-shield' ),
];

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
        label: __( 'All 6 Captain Pro Plugins Included (Media Shield, YouTube Feed, Widgets Kit, Social Review, Advance Filter & Live Chat)', 'captain-media-shield' ),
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

const PRO_EXTRA_COUNT = Math.max(
    0,
    FEATURES.filter( ( row ) => row.pro === true && row.free === false ).length - PRO_HIGHLIGHTS.length
);

const CheckIcon = () => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

const CrossIcon = () => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const ExternalIcon = () => (
    <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="M7 17 17 7" />
        <path d="M8 7h9v9" />
    </svg>
);

const ChevronIcon = () => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <polyline points="6 9 12 15 18 9" />
    </svg>
);

const CheckList = ( { items, tone } ) => (
    <ul className="capms-up-plan-list">
        { items.map( ( text ) => (
            <li key={ text }>
                <span className={ `capms-up-tick capms-up-tick--${ tone }` }>
                    <CheckIcon />
                </span>
                <span>{ text }</span>
            </li>
        ) ) }
    </ul>
);

const FreePlanCard = () => (
    <div className="capms-up-plan">
        <h2 className="capms-up-plan-name">{ __( 'Free', 'captain-media-shield' ) }</h2>
        <p className="capms-up-plan-scope">
            { __( 'Everything you need to start', 'captain-media-shield' ) }
        </p>
        <div className="capms-up-plan-price">
            <span className="capms-up-plan-amount">$0</span>
            <span className="capms-up-plan-period">
                { __( 'always free', 'captain-media-shield' ) }
            </span>
        </div>
        <span className="capms-up-cta capms-up-cta--ghost" aria-disabled="true">
            { __( 'Your current plan', 'captain-media-shield' ) }
        </span>
        <CheckList items={ FREE_HIGHLIGHTS } tone="free" />
    </div>
);

const ProPlanCard = ( { onShowAll } ) => (
    <div className="capms-up-plan capms-up-plan--pro">
        <span className="capms-up-plan-flag">
            { __( 'Most popular', 'captain-media-shield' ) }
        </span>
        <h2 className="capms-up-plan-name">{ __( 'Pro', 'captain-media-shield' ) }</h2>
        <p className="capms-up-plan-scope">
            { __( 'For Captain Media Shield only', 'captain-media-shield' ) }
        </p>
        <div className="capms-up-plan-price">
            <span className="capms-up-plan-amount">$5</span>
            <span className="capms-up-plan-period">
                { __( 'one-time, lifetime license', 'captain-media-shield' ) }
            </span>
        </div>
        <a
            className="capms-up-cta"
            href={ PRO_URL }
            target="_blank"
            rel="noopener noreferrer"
        >
            { __( 'Get Pro for $5', 'captain-media-shield' ) }
        </a>
        <p className="capms-up-plan-lead">
            { __( 'Everything in Free, plus:', 'captain-media-shield' ) }
        </p>
        <CheckList items={ PRO_HIGHLIGHTS } tone="pro" />
        <button
            type="button"
            className="capms-up-plan-more"
            onClick={ onShowAll }
        >
            { PRO_EXTRA_COUNT > 0
                ? sprintf(
                    /* translators: %d: number of additional Pro features */
                    __( '+ %d more Pro features, see full comparison', 'captain-media-shield' ),
                    PRO_EXTRA_COUNT
                )
                : __( 'See full plan comparison', 'captain-media-shield' ) }
        </button>
    </div>
);

const BundlePlanCard = ( { showSaving } ) => (
    <div className="capms-up-plan capms-up-plan--bundle">
        <span className="capms-up-plan-flag capms-up-plan-flag--bundle">
            { showSaving
                ? __( 'Best value, save $10', 'captain-media-shield' )
                : __( 'All 6 plugins', 'captain-media-shield' ) }
        </span>
        <h2 className="capms-up-plan-name">
            { __( 'All-Access Bundle', 'captain-media-shield' ) }
        </h2>
        <p className="capms-up-plan-scope">
            { __( 'All 6 Captain Pro plugins, not just this one', 'captain-media-shield' ) }
        </p>
        <div className="capms-up-plan-price">
            <span className="capms-up-plan-amount">$20</span>
            { showSaving && (
                <s className="capms-up-plan-was">$30</s>
            ) }
            <span className="capms-up-plan-period">
                { __( 'one-time, all 6 plugins', 'captain-media-shield' ) }
            </span>
        </div>
        <a
            className="capms-up-cta capms-up-cta--bundle"
            href={ BUNDLE_URL }
            target="_blank"
            rel="noopener noreferrer"
        >
            { __( 'Get the Bundle for $20', 'captain-media-shield' ) }
        </a>
        <p className="capms-up-plan-lead">
            { __( 'Includes these 6 Pro plugins:', 'captain-media-shield' ) }
        </p>
        <CheckList
            items={ PLUGINS.map( ( plugin ) => plugin.name ) }
            tone="bundle"
        />
        <p className="capms-up-plan-perks">{ BUNDLE_PERKS.join( ', ' ) }</p>
    </div>
);

const CompareCell = ( { value, variant } ) => {
    if ( typeof value === 'string' ) {
        return <span className={ `capms-up-cell-text capms-up-cell-text--${ variant }` }>{ value }</span>;
    }
    return value ? (
        <span className={ `capms-up-icon capms-up-icon--yes capms-up-icon--${ variant }` }>
            <CheckIcon />
        </span>
    ) : (
        <span className="capms-up-icon capms-up-icon--no">
            <CrossIcon />
        </span>
    );
};

const CompareTable = ( { open, onToggle, sectionRef } ) => (
    <section className="capms-up-compare" ref={ sectionRef }>
        <button
            type="button"
            className="capms-up-compare-toggle"
            aria-expanded={ open }
            aria-controls="capms-up-compare-body"
            onClick={ onToggle }
        >
            <span className="capms-up-compare-title">
                { __( 'Compare Free, Media Shield Pro, and All-Access Bundle', 'captain-media-shield' ) }
            </span>
            <span className="capms-up-compare-state">
                { open
                    ? __( 'Hide', 'captain-media-shield' )
                    : __( 'Show all features', 'captain-media-shield' ) }
                <span className={ `capms-up-chevron${ open ? ' is-open' : '' }` }>
                    <ChevronIcon />
                </span>
            </span>
        </button>
        { open && (
            <div id="capms-up-compare-body" className="capms-up-table">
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
                        <span className="capms-col-head-name">{ __( 'Media Shield Pro', 'captain-media-shield' ) }</span>
                        <span className="capms-col-head-sub">{ __( 'Single Plugin', 'captain-media-shield' ) }</span>
                        <a className="capms-up-cta-table-head" href={ PRO_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Get Pro', 'captain-media-shield' ) }
                        </a>
                    </div>
                    <div className="capms-up-col capms-up-col--bundle">
                        <div className="capms-col-head-pill capms-col-head-pill--bundle">{ __( 'BEST VALUE', 'captain-media-shield' ) }</div>
                        <span className="capms-col-head-name">{ __( 'All-Access Bundle', 'captain-media-shield' ) }</span>
                        <span className="capms-col-head-sub">{ __( 'All 6 Captain Plugins', 'captain-media-shield' ) }</span>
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
                            <CompareCell value={ row.free } variant="free" />
                        </div>
                        <div className="capms-up-col capms-up-col--pro">
                            <CompareCell value={ row.pro } variant="pro" />
                        </div>
                        <div className="capms-up-col capms-up-col--bundle">
                            <CompareCell value={ row.bundle } variant="bundle" />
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
                        <a className="capms-up-cta capms-up-cta--inline capms-up-cta--table" href={ PRO_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Upgrade to Pro', 'captain-media-shield' ) }
                        </a>
                    </div>
                    <div className="capms-up-col capms-up-col--bundle">
                        <a className="capms-up-cta capms-up-cta--inline capms-up-cta--table capms-up-cta--bundle" href={ BUNDLE_URL } target="_blank" rel="noopener noreferrer">
                            { __( 'Get All-Access Bundle', 'captain-media-shield' ) }
                        </a>
                    </div>
                </div>
            </div>
        ) }
    </section>
);

const BundleContents = ( { isPro } ) => (
    <section className="capms-up-inside">
        <h2 className="capms-up-section-title">
            { __( 'What is inside the bundle', 'captain-media-shield' ) }
        </h2>
        <div className="capms-up-inside-grid">
            { PLUGINS.map( ( plugin ) => (
                <div className="capms-up-inside-card" key={ plugin.name }>
                    <a
                        className="capms-up-inside-name"
                        href={ plugin.url }
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <strong>{ plugin.name }</strong>
                        <ExternalIcon />
                    </a>
                    <span className="capms-up-inside-tag">{ plugin.tag }</span>
                    <p className="capms-up-inside-desc">{ plugin.description }</p>
                    <div className="capms-up-inside-foot">
                        { isPro && plugin.current ? (
                            <span className="capms-up-badge capms-up-badge--active">
                                { __( 'Your plan', 'captain-media-shield' ) }
                            </span>
                        ) : (
                            <span className="capms-up-badge">
                                { __( 'Included in bundle', 'captain-media-shield' ) }
                            </span>
                        ) }
                        <span className="capms-up-inside-price">
                            { __( '$5 on its own', 'captain-media-shield' ) }
                        </span>
                    </div>
                </div>
            ) ) }
        </div>
    </section>
);

const PageShell = ( { title, subtitle, children } ) => (
    <div className="capms-up-wrapper">
        <header className="capms-up-header">
            <h1 className="capms-up-title">{ title }</h1>
            <p className="capms-up-subtitle">{ subtitle }</p>
        </header>
        <div className="capms-up-body">{ children }</div>
    </div>
);

const Upgrade = () => {
    const isPro = isProActive();
    const [ compareOpen, setCompareOpen ] = useState( true );
    const compareRef = useRef( null );

    const showAll = () => {
        setCompareOpen( true );
        requestAnimationFrame( () => {
            compareRef.current?.scrollIntoView( {
                behavior: 'smooth',
                block: 'start',
            } );
        } );
    };

    if ( isPro ) {
        return (
            <PageShell
                title={ __( 'Get more Captain Pro plugins', 'captain-media-shield' ) }
                subtitle={ __(
                    'You are on Captain Media Shield Pro. The All-Access Bundle adds the other 5 Captain Pro plugins.',
                    'captain-media-shield'
                ) }
            >
                <div className="capms-up-plans capms-up-plans--single">
                    <BundlePlanCard showSaving={ false } />
                </div>
                <BundleContents isPro />
            </PageShell>
        );
    }

    return (
        <PageShell
            title={ __( 'Upgrade Captain Media Shield', 'captain-media-shield' ) }
            subtitle={ __(
                'Pro for this plugin is $5. The $20 All-Access Bundle includes Pro for all 6 Captain plugins.',
                'captain-media-shield'
            ) }
        >
            <div className="capms-up-plans">
                <FreePlanCard />
                <ProPlanCard onShowAll={ showAll } />
                <BundlePlanCard showSaving />
            </div>
            <CompareTable
                open={ compareOpen }
                onToggle={ () => setCompareOpen( ( value ) => ! value ) }
                sectionRef={ compareRef }
            />
            <BundleContents isPro={ false } />
        </PageShell>
    );
};

export default Upgrade;
