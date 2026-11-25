import React from 'react';
import { __ } from '@wordpress/i18n';
import { getProUpgradeUrl, isProActive } from '../../pro/features.js';
import './pro_banner.scss';

const FEATURES = [
    __( 'Watermark Engine (Image & Text)', 'captain-media-shield' ),
    __( 'Smart Canvas (No-Crop Ratios)', 'captain-media-shield' ),
    __( 'AI Background Removal (Remove.bg)', 'captain-media-shield' ),
    __( 'Auto Whitespace Trim & PNG Flatten', 'captain-media-shield' ),
];

const ProBanner = () => {
    if ( isProActive() ) return null;

    return (
        <div className="capms-pro-banner">
            <div className="capms-pro-banner-copy">
                <span className="capms-pro-banner-eyebrow">{ __( 'CAPTAIN MEDIA SHIELD PRO', 'captain-media-shield' ) }</span>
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
                    <a className="capms-pro-banner-cta" href={ getProUpgradeUrl() } target="_blank" rel="noopener noreferrer">
                        { __( 'Upgrade Now', 'captain-media-shield' ) }
                    </a>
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
