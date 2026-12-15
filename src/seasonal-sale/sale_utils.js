/**
 * Shared helpers for active seasonal/upcoming sales in the React dashboard.
 * All campaign dates, coupon codes, and URLs come from PHP (`capms_data.active_sale`)
 * so there is a single source of truth across WordPress admin and React.
 */

const getGlobalData = () => ( typeof capms_data !== 'undefined' ? capms_data : null );

export const getActiveSale = () => {
    const data = getGlobalData();
    return data && data.active_sale ? data.active_sale : null;
};

const getLocalKey = ( surface, saleId ) => `capms_sale_${ surface }_dismissed_${ saleId }`;

export const isSurfaceDismissed = ( surface, sale ) => {
    if ( ! sale ) return true;
    if ( sale.is_preview ) return false;

    if ( 'dashboard_banner' === surface && sale.dashboard_dismissed ) {
        return true;
    }
    if ( 'create_card' === surface && sale.create_dismissed ) {
        return true;
    }

    try {
        return '1' === window.localStorage.getItem( getLocalKey( surface, sale.id ) );
    } catch ( e ) {
        return false;
    }
};

export const dismissSaleSurface = ( surface, sale ) => {
    if ( ! sale ) return;

    if ( ! sale.is_preview ) {
        try {
            window.localStorage.setItem( getLocalKey( surface, sale.id ), '1' );
        } catch ( e ) {
            // Storage unavailable; still persist server-side.
        }
    }

    const data = getGlobalData();
    if ( ! data || ! data.ajax_url || ! sale.sale_nonce ) return;

    try {
        const fd = new window.FormData();
        fd.append( 'action', 'capms_dismiss_sale_surface' );
        fd.append( 'nonce', sale.sale_nonce );
        fd.append( 'surface', surface );
        fd.append( 'sale_id', sale.id );

        window.fetch( data.ajax_url, {
            method: 'POST',
            body: fd,
            credentials: 'same-origin',
            keepalive: true,
        } ).catch( () => {} );
    } catch ( e ) {
        // Ignore network errors; localStorage fallback already saved.
    }
};

export const copyText = ( text ) => {
    if ( ! text ) return;
    try {
        if ( navigator.clipboard && navigator.clipboard.writeText ) {
            navigator.clipboard.writeText( text ).catch( () => {} );
        }
    } catch ( e ) {
        // Ignore clipboard errors in restricted contexts.
    }
};
