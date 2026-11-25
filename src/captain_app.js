import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import routes from './router/routes.js';
import Navigation from './page/navigation/navigation.jsx';
import { AttentionPingProvider } from './context/AttentionPingContext.jsx';

/**
 * ScrollToTop component:
 * Whenever the route or menu item changes, immediately reset scroll
 * position of the window, document, WordPress admin content container,
 * and the app main content container to (0, 0).
 */
const ScrollToTop = () => {
    const { pathname, search, hash } = useLocation();

    useEffect( () => {
        window.scrollTo( { top: 0, left: 0, behavior: 'instant' } );
        if ( document.documentElement ) {
            document.documentElement.scrollTop = 0;
        }
        if ( document.body ) {
            document.body.scrollTop = 0;
        }

        const mainContent = document.querySelector( '.capms-app-main-content' );
        if ( mainContent ) {
            mainContent.scrollTop = 0;
        }

        const wpbody = document.getElementById( 'wpbody-content' );
        if ( wpbody ) {
            wpbody.scrollTop = 0;
        }

        const appWrapper = document.getElementById( 'captain-media-shield-app' );
        if ( appWrapper ) {
            appWrapper.scrollTop = 0;
        }
    }, [ pathname, search, hash ] );

    useEffect( () => {
        const handleHashChange = () => {
            window.scrollTo( { top: 0, left: 0, behavior: 'instant' } );
            if ( document.documentElement ) document.documentElement.scrollTop = 0;
            if ( document.body ) document.body.scrollTop = 0;
            const mainContent = document.querySelector( '.capms-app-main-content' );
            if ( mainContent ) mainContent.scrollTop = 0;
            const wpbody = document.getElementById( 'wpbody-content' );
            if ( wpbody ) wpbody.scrollTop = 0;
        };

        window.addEventListener( 'hashchange', handleHashChange );
        return () => window.removeEventListener( 'hashchange', handleHashChange );
    }, [] );

    return null;
};

const AppContent = () => {
    const theme            = useSelector( state => state.theme );
    const sidebarCollapsed = useSelector( state => state.sidebarCollapsed );

    // Apply data-capms-theme on the root wrapper - CSS vars cascade from here
    useEffect( () => {
        const el = document.getElementById( 'captain-media-shield-app' );
        if ( el ) {
            el.setAttribute( 'data-capms-theme', theme );
        }
    }, [ theme ] );

    // Hide any third-party notices injected outside the React root
    useEffect( () => {
        const wpbody = document.getElementById( 'wpbody-content' );
        if ( wpbody ) {
            const notices = wpbody.querySelectorAll( '.notice, .e-notice, .update-nag, .elementor-message, div[class*="notice"]' );
            notices.forEach( ( el ) => {
                if ( ! el.closest( '#captain-media-shield-app' ) ) {
                    el.style.display = 'none';
                }
            } );
        }
    }, [] );

    return (
        <div className="capms-app" data-capms-theme={ theme } data-capms-sidebar={ sidebarCollapsed ? 'collapsed' : 'expanded' }>
            <Navigation />
            <div className={ `capms-app-main-content${ sidebarCollapsed ? ' capms-app-main-content--collapsed' : '' }` }>
                <React.Suspense fallback={ null }>
                    <Routes>
                        { routes.map( ( route, index ) => (
                            <Route key={ index } path={ route.path } element={ route.element } />
                        ) ) }
                    </Routes>
                </React.Suspense>
            </div>
        </div>
    );
};

const Captain_app = () => (
    <HashRouter>
        <AttentionPingProvider>
            <ScrollToTop />
            <AppContent />
        </AttentionPingProvider>
    </HashRouter>
);

export default Captain_app;
