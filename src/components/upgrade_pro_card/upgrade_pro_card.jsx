import React from 'react';
import { __ } from '@wordpress/i18n';
import { isProActive } from '../../pro/features.js';
import { CAPMS_PRO_URL_SIDEBAR } from '../../constants/pro.js';
// [SEASONAL SALE] Reads active campaign from `capms_data.active_sale`.
import { getActiveSale } from '../../seasonal-sale/sale_utils.js';
import './upgrade_pro_card.scss';

const IconCrown = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2.5 18.5h19l1-9-5.5 4-4-7-4 7-5.5-4 1 9Z" />
        <rect x="2.5" y="19.5" width="19" height="2" rx="1" />
    </svg>
);

const UpgradeProCard = () => {
    const sale = getActiveSale();
    if ( isProActive() && ! sale?.is_preview && ! sale?.is_forced_test ) return null;

    const href     = sale ? sale.pro_url_sidebar : CAPMS_PRO_URL_SIDEBAR;
    const subtitle = sale
        ? `Code: ${ sale.coupon_code }`
        : __( 'Unlock Unlimited Power', 'captain-media-shield' );
    const btnText  = sale
        ? __( 'Get 20% Off', 'captain-media-shield' )
        : __( 'Upgrade Now', 'captain-media-shield' );

    return (
        <a
            className={ `capms-upgrade-pro-card${ sale ? ` capms-upgrade-pro-card--sale capms-upgrade-pro-card--${ sale.theme }` : '' }` }
            href={ href }
            target="_blank"
            rel="noopener noreferrer"
        >
            { sale && (
                <div className="capms-upgrade-pro-card-sale-row">
                    <span className="capms-upgrade-pro-card-sale-badge">
                        { sale.discount }
                    </span>
                    <span className="capms-upgrade-pro-card-sale-name">
                        { sale.short_name }
                    </span>
                </div>
            ) }
            <div className="capms-upgrade-pro-card-top">
                <span className="capms-upgrade-pro-card-icon"><IconCrown /></span>
                <div className="capms-upgrade-pro-card-text">
                    <span className="capms-upgrade-pro-card-title">
                        { __( 'Upgrade to Pro', 'captain-media-shield' ) }
                    </span>
                    <span className="capms-upgrade-pro-card-subtitle">
                        { subtitle }
                    </span>
                </div>
            </div>
            <span className="capms-upgrade-pro-card-btn">
                { btnText } { ! sale && <span aria-hidden="true">&rarr;</span> }
            </span>
        </a>
    );
};

export default UpgradeProCard;
