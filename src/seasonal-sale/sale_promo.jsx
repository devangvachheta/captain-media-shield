import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { __, sprintf } from '@wordpress/i18n';
import {
    getActiveSale,
    isSurfaceDismissed,
    dismissSaleSurface,
    copyText,
} from './sale_utils.js';
import './sale_promo.scss';

const CloseIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <line x1="6" y1="6" x2="18" y2="18" />
        <line x1="18" y1="6" x2="6" y2="18" />
    </svg>
);

const CopyIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
);

const CheckIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

/**
 * Simple, dismissible sale strip shown below the feeds table on
 * `/admin.php?page=captain-media-shield` during an active sale window.
 */
export const SaleDashboardBanner = () => {
    const sale = getActiveSale();
    const [ dismissed, setDismissed ] = useState( () => isSurfaceDismissed( 'dashboard_banner', sale ) );
    const [ copied, setCopied ] = useState( false );

    if ( ! sale || dismissed ) {
        return null;
    }

    const handleDismiss = () => {
        dismissSaleSurface( 'dashboard_banner', sale );
        setDismissed( true );
    };

    const handleCopy = () => {
        copyText( sale.coupon_code );
        setCopied( true );
        setTimeout( () => setCopied( false ), 1800 );
    };

    return (
        <div
            className={ `capms-sale-dash-banner capms-sale-dash-banner--${ sale.theme }` }
            role="region"
            aria-label={ sale.name }
        >
            <div className="capms-sale-dash-left">
                <div className="capms-sale-dash-badges">
                    <span className="capms-sale-dash-pill">
                        <span aria-hidden="true">{ sale.emoji }</span> { sale.badge }
                    </span>
                    <span className="capms-sale-dash-off">{ sale.discount }</span>
                    <span className="capms-sale-dash-dates">{ sale.date_label }</span>
                </div>
                <p className="capms-sale-dash-copy">
                    { sale.bundle_coupon_code
                        ? sprintf(
                            /* translators: 1: Pro discount (20% OFF), 2: Pro coupon code, 3: Bundle discount (50% OFF), 4: Bundle coupon code */
                            __( 'Save %1$s on Captain Media Shield Pro (Code: %2$s) & %3$s on the All-Access Bundle (all 7 Captain plugins, Code: %4$s).', 'captain-media-shield' ),
                            sale.discount,
                            sale.coupon_code,
                            sale.bundle_discount,
                            sale.bundle_coupon_code
                        )
                        : sprintf(
                            /* translators: %s: discount text such as 20% OFF */
                            __( 'Save %s on Captain Media Shield Pro (Single & Multi-Site plans). All 7-plugin All-Access Bundle is $20/yr.', 'captain-media-shield' ),
                            sale.discount
                        ) }
                </p>
            </div>

            <div className="capms-sale-dash-right">
                <button
                    type="button"
                    className="capms-sale-code-chip"
                    onClick={ handleCopy }
                    title={ __( 'Click to copy coupon code', 'captain-media-shield' ) }
                >
                    <span className="capms-sale-code-label">
                        { copied ? __( 'Copied!', 'captain-media-shield' ) : __( 'Code:', 'captain-media-shield' ) }
                    </span>
                    <code>{ sale.coupon_code }</code>
                    <span className="capms-sale-code-icon">
                        { copied ? <CheckIcon /> : <CopyIcon /> }
                    </span>
                </button>

                <a
                    href={ sale.pro_url_dashboard }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="capms-sale-dash-cta"
                >
                    { sale.cta_label }
                </a>

                <Link to="/upgrade" className="capms-sale-dash-link">
                    { __( 'View Plans', 'captain-media-shield' ) }
                </Link>

                <button
                    type="button"
                    className="capms-sale-dash-close"
                    onClick={ handleDismiss }
                    aria-label={ __( 'Close sale banner', 'captain-media-shield' ) }
                    title={ __( 'Close', 'captain-media-shield' ) }
                >
                    <CloseIcon />
                </button>
            </div>
        </div>
    );
};

/**
 * 6th grid card shown on `?page=captain-media-shield#/create` during an active sale window.
 */
export const SaleCreateCard = () => {
    const sale = getActiveSale();
    const [ dismissed, setDismissed ] = useState( () => isSurfaceDismissed( 'create_card', sale ) );
    const [ copied, setCopied ] = useState( false );

    if ( ! sale || dismissed ) {
        return null;
    }

    const handleDismiss = ( e ) => {
        e.preventDefault();
        e.stopPropagation();
        dismissSaleSurface( 'create_card', sale );
        setDismissed( true );
    };

    const handleCopy = ( e ) => {
        e.preventDefault();
        e.stopPropagation();
        copyText( sale.coupon_code );
        setCopied( true );
        setTimeout( () => setCopied( false ), 1800 );
    };

    return (
        <div className={ `capms-wp-content-item capms-sale-create-card capms-sale-create-card--${ sale.theme }` }>
            <button
                type="button"
                className="capms-sale-create-close"
                onClick={ handleDismiss }
                aria-label={ __( 'Dismiss sale card', 'captain-media-shield' ) }
                title={ __( 'Close', 'captain-media-shield' ) }
            >
                <CloseIcon />
            </button>

            <div className="capms-sale-create-top">
                <span className="capms-sale-create-emoji" aria-hidden="true">{ sale.emoji }</span>
                <span className="capms-sale-create-off">{ sale.discount }</span>
                <span className="capms-sale-create-dates">{ sale.date_label }</span>
            </div>

            <span className="capms-wp-content-item-title capms-sale-create-title">
                { sale.name }
            </span>

            <span className="capms-wp-content-item-description capms-sale-create-desc">
                { sprintf(
                    /* translators: %s: discount text */
                    __( 'Unlock Watermarks, Smart Resizer & AI Background Removal at %s.', 'captain-media-shield' ),
                    sale.discount
                ) }
            </span>

            <div className="capms-sale-create-actions">
                <button
                    type="button"
                    className="capms-sale-create-code"
                    onClick={ handleCopy }
                    title={ __( 'Click to copy coupon code', 'captain-media-shield' ) }
                >
                    <code>{ sale.coupon_code }</code>
                    <span>{ copied ? __( 'Copied', 'captain-media-shield' ) : __( 'Copy', 'captain-media-shield' ) }</span>
                </button>

                <a
                    href={ sale.pro_url_create }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="capms-sale-create-cta"
                >
                    { sale.cta_label }
                </a>
            </div>
        </div>
    );
};

/**
 * Compact active-sale strip displayed on the `#/upgrade` page.
 */
export const SaleUpgradeStrip = () => {
    const sale = getActiveSale();
    const [ copiedCode, setCopiedCode ] = useState( '' );

    if ( ! sale ) {
        return null;
    }

    const handleCopy = ( code ) => {
        if ( ! code ) return;
        copyText( code );
        setCopiedCode( code );
        setTimeout( () => setCopiedCode( '' ), 1800 );
    };

    return (
        <div className={ `capms-sale-upgrade-strip capms-sale-upgrade-strip--${ sale.theme }` }>
            <div className="capms-sale-upgrade-left">
                <span className="capms-sale-upgrade-badge">
                    <span aria-hidden="true">{ sale.emoji }</span> { sale.badge }
                </span>
                <span className="capms-sale-upgrade-text">
                    { sale.bundle_discount ? (
                        <>
                            <strong>{ sale.discount }</strong>
                            { ' ' }
                            { __( 'on Pro', 'captain-media-shield' ) }
                            { ' • ' }
                            <strong>{ sale.bundle_discount }</strong>
                            { ' ' }
                            { sprintf(
                                /* translators: 1: bundle sale price, 2: sale dates */
                                __( 'on All-Access Bundle (%1$s/yr, %2$s)', 'captain-media-shield' ),
                                sale.bundle_price || '$17.50',
                                sale.date_label
                            ) }
                        </>
                    ) : (
                        <>
                            <strong>{ sale.discount }</strong>
                            { ' ' }
                            { sprintf(
                                /* translators: %s: sale dates */
                                __( 'on Captain Media Shield Pro (%s)', 'captain-media-shield' ),
                                sale.date_label
                            ) }
                        </>
                    ) }
                </span>
            </div>
            <div style={ { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }>
                <button
                    type="button"
                    className="capms-sale-code-chip"
                    onClick={ () => handleCopy( sale.coupon_code ) }
                    title={ __( 'Click to copy Pro coupon code', 'captain-media-shield' ) }
                >
                    <span className="capms-sale-code-label">
                        { copiedCode === sale.coupon_code ? __( 'Copied!', 'captain-media-shield' ) : __( 'Pro code:', 'captain-media-shield' ) }
                    </span>
                    <code>{ sale.coupon_code }</code>
                    <span className="capms-sale-code-icon">
                        { copiedCode === sale.coupon_code ? <CheckIcon /> : <CopyIcon /> }
                    </span>
                </button>
                { sale.bundle_coupon_code && (
                    <button
                        type="button"
                        className="capms-sale-code-chip"
                        onClick={ () => handleCopy( sale.bundle_coupon_code ) }
                        title={ __( 'Click to copy Bundle coupon code', 'captain-media-shield' ) }
                    >
                        <span className="capms-sale-code-label">
                            { copiedCode === sale.bundle_coupon_code ? __( 'Copied!', 'captain-media-shield' ) : __( 'Bundle code:', 'captain-media-shield' ) }
                        </span>
                        <code>{ sale.bundle_coupon_code }</code>
                        <span className="capms-sale-code-icon">
                            { copiedCode === sale.bundle_coupon_code ? <CheckIcon /> : <CopyIcon /> }
                        </span>
                    </button>
                ) }
            </div>
        </div>
    );
};
