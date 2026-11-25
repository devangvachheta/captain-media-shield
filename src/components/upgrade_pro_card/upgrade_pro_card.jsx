import React from 'react';
import { __ } from '@wordpress/i18n';
import { isProActive } from '../../pro/features.js';
import { CAPMS_PRO_URL_SIDEBAR } from '../../constants/pro.js';
import './upgrade_pro_card.scss';

const IconCrown = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2.5 18.5h19l1-9-5.5 4-4-7-4 7-5.5-4 1 9Z" />
        <rect x="2.5" y="19.5" width="19" height="2" rx="1" />
    </svg>
);

const UpgradeProCard = () => {
    if ( isProActive() ) return null;

    return (
        <a
            className="capms-upgrade-pro-card"
            href={ CAPMS_PRO_URL_SIDEBAR }
            target="_blank"
            rel="noopener noreferrer"
        >
            <div className="capms-upgrade-pro-card-top">
                <span className="capms-upgrade-pro-card-icon"><IconCrown /></span>
                <div className="capms-upgrade-pro-card-text">
                    <span className="capms-upgrade-pro-card-title">
                        { __( 'Upgrade to Pro', 'captain-media-shield' ) }
                    </span>
                    <span className="capms-upgrade-pro-card-subtitle">
                        { __( 'Save 20% • Limited Deal', 'captain-media-shield' ) }
                    </span>
                </div>
                <span className="capms-upgrade-pro-card-pill">
                    { __( '20% OFF', 'captain-media-shield' ) }
                </span>
            </div>
            <span className="capms-upgrade-pro-card-btn">
                { __( 'Upgrade Now', 'captain-media-shield' ) } <span aria-hidden="true">&rarr;</span>
            </span>
        </a>
    );
};

export default UpgradeProCard;
