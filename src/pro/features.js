import { CAPMS_PRO_URL_BANNER } from '../constants/pro.js';

/**
 * Pro feature helpers: URLs and active status.
 */
export const PRO_UPGRADE_FALLBACK = CAPMS_PRO_URL_BANNER;

export const getProUpgradeUrl = ( fallback = PRO_UPGRADE_FALLBACK ) => (
    ( typeof capms_data !== 'undefined' && capms_data?.pro_upgrade_url ) ? capms_data.pro_upgrade_url : fallback
);

export const isProActive = () => Boolean( typeof capms_data !== 'undefined' && capms_data?.is_pro_active );
