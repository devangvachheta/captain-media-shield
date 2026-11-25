/**
 * Extension point between Captain Media Shield (free) and the Pro add-on.
 *
 * The free app exposes `window.CapmsApp`. The Pro add-on script is loaded
 * after the free app and calls `window.CapmsApp.registerProPage( slug, Component )`
 * for each Pro screen. The free router renders the registered component
 * inside the normal sidebar / theme shell, so both plugins feel like one app.
 *
 * Slugs: overview, watermark, canvas, trim, png, ai-bg.
 */
import * as ui from '../components/ui.jsx';
import * as icons from '../components/icons.jsx';

const pages     = {};
const listeners = new Set();

export const getProPage = ( slug ) => pages[ slug ] || null;

export const subscribeProPages = ( fn ) => {
    listeners.add( fn );
    return () => listeners.delete( fn );
};

export const registerProPage = ( slug, Component ) => {
    pages[ slug ] = Component;
    listeners.forEach( ( fn ) => fn() );
};

/**
 * Publish the shared API for add-ons. Called once when the bundle loads.
 */
export const exposeAppApi = () => {
    window.CapmsApp = Object.assign( window.CapmsApp || {}, {
        version: ( typeof capms_data !== 'undefined' && capms_data?.capms_version ) ? capms_data.capms_version : '',
        apiVersion: ( typeof capms_data !== 'undefined' && capms_data?.api_version ) ? capms_data.api_version : 2,
        ui,
        icons,
        registerProPage,
    } );
};
