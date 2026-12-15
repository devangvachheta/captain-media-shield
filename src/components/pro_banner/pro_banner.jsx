import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { __, sprintf } from '@wordpress/i18n';
import { getProUpgradeUrl, isProActive } from '../../pro/features.js';
import { CAPMS_BUNDLE_URL_BANNER } from '../../constants/pro.js';
import { getActiveSale, copyText } from '../../seasonal-sale/sale_utils.js';
import './pro_banner.scss';

const FEATURES = [
    __( 'Watermark Engine (Image & Text)', 'captain-media-shield' ),
    __( 'Smart Canvas (No-Crop Ratios)', 'captain-media-shield' ),
    __( 'AI Background Removal (Remove.bg)', 'captain-media-shield' ),
    __( 'Auto Whitespace Trim & PNG Flatten', 'captain-media-shield' ),
];

const ProBanner = () => {
    const sale = getActiveSale();
    const [ copiedCode, setCopiedCode ] = useState( '' );

    if ( isProActive() && ! sale?.is_preview && ! sale?.is_forced_test ) return null;

    const singleUrl = sale ? sale.pro_url_dashboard : getProUpgradeUrl();
    const bundleUrl = sale ? sale.bundle_url : CAPMS_BUNDLE_URL_BANNER;

    const handleCopy = ( code ) => {
        if ( ! code ) return;
        copyText( code );
        setCopiedCode( code );
        setTimeout( () => setCopiedCode( '' ), 1800 );
    };

    return (
        <div className={ `capms-pro-banner${ sale ? ` capms-pro-banner--sale capms-pro-banner--${ sale.theme }` : '' }` }>
            <div className="capms-pro-banner-copy">
                <div className="capms-pro-banner-eyebrow-row">
                    <span className="capms-pro-banner-eyebrow">{ __( 'CAPTAIN MEDIA SHIELD PRO', 'captain-media-shield' ) }</span>
                    { sale && (
                        <span className="capms-pro-banner-sale-pill">
                            <span aria-hidden="true">{ sale.emoji }</span>
                            <span>{ `${ sale.badge } • ${ sale.discount }` }</span>
                        </span>
                    ) }
                </div>
                <h3 className="capms-pro-banner-title">
                    { __( 'Unlock every image tool, every option.', 'captain-media-shield' ) }
                </h3>
                <p className="capms-pro-banner-desc">
                    { __( 'Get automated watermarking, smart canvas ratios, AI background removal, whitespace trimming, and priority support. Everything you need to protect and enhance your media library.', 'captain-media-shield' ) }
                </p>
                <ul className="capms-pro-banner-features">
                    { FEATURES.map( ( f, i ) => (
                        <li key={ i }>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            { f }
                        </li>
                    ) ) }
                </ul>
                <div className="capms-pro-banner-actions">
                    <a className="capms-pro-banner-cta" href={ singleUrl } target="_blank" rel="noopener noreferrer">
                        { sale
                            ? sprintf(
                                /* translators: %s: discount label such as 20% OFF */
                                __( 'Get Single Pro (%s)', 'captain-media-shield' ),
                                sale.discount
                            )
                            : __( 'Get Single Pro', 'captain-media-shield' ) }
                    </a>
                    <a className="capms-pro-banner-cta capms-pro-banner-cta--bundle" href={ bundleUrl } target="_blank" rel="noopener noreferrer">
                        { sale?.bundle_discount
                            ? sprintf(
                                /* translators: %s: discount label such as 50% OFF */
                                __( 'Get All-Access Bundle (%s)', 'captain-media-shield' ),
                                sale.bundle_discount
                            )
                            : __( 'Get All-Access Bundle', 'captain-media-shield' ) }
                    </a>
                    { sale?.coupon_code && (
                        <button
                            type="button"
                            className="capms-pro-banner-code"
                            onClick={ () => handleCopy( sale.coupon_code ) }
                            title={ __( 'Click to copy Pro coupon code', 'captain-media-shield' ) }
                        >
                            <span>{ copiedCode === sale.coupon_code ? __( 'Copied!', 'captain-media-shield' ) : __( 'Pro:', 'captain-media-shield' ) }</span>
                            <code>{ sale.coupon_code }</code>
                        </button>
                    ) }
                    { sale?.bundle_coupon_code && (
                        <button
                            type="button"
                            className="capms-pro-banner-code"
                            onClick={ () => handleCopy( sale.bundle_coupon_code ) }
                            title={ __( 'Click to copy Bundle coupon code', 'captain-media-shield' ) }
                        >
                            <span>{ copiedCode === sale.bundle_coupon_code ? __( 'Copied!', 'captain-media-shield' ) : __( 'Bundle:', 'captain-media-shield' ) }</span>
                            <code>{ sale.bundle_coupon_code }</code>
                        </button>
                    ) }
                    <Link className="capms-pro-banner-link" to="/upgrade">
                        { __( 'Compare Plans', 'captain-media-shield' ) }
                    </Link>
                </div>
            </div>
            <div className="capms-pro-banner-visual" aria-hidden="true">
                { [ 'Watermark', 'Smart Canvas', 'AI Background', 'PNG Flatten' ].map( ( label, i ) => (
                    <div className="capms-pro-banner-chip" key={ i }>
                        <span className="capms-pro-banner-chip-dot" />
                        { label }
                    </div>
                ) ) }
            </div>
        </div>
    );
};

export default ProBanner;
