/**
 * ProUpgradeModal - generic "this is a Pro feature" popup.
 *
 * Used anywhere a locked/Pro-only control is clicked on the free version,
 * exactly like Captain Feed for YouTube.
 */

import React, { useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import './pro_upgrade_modal.scss';

const ProUpgradeModal = ( {
    open,
    onClose,
    title,
    description,
    features = [],
    ctaUrl,
    ctaText,
} ) => {
    // Close on Esc while open.
    useEffect( () => {
        if ( ! open ) return;
        const onKeyDown = ( e ) => { if ( e.key === 'Escape' ) onClose?.(); };
        document.addEventListener( 'keydown', onKeyDown );
        return () => document.removeEventListener( 'keydown', onKeyDown );
    }, [ open, onClose ] );

    if ( ! open ) return null;

    return (
        <div
            className="capms-pro-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={ title || __( 'Available on Pro', 'captain-media-shield' ) }
            onClick={ ( e ) => { if ( e.target === e.currentTarget ) onClose?.(); } }
        >
            <div className="capms-pro-modal">
                <button
                    type="button"
                    className="capms-pro-modal-close"
                    onClick={ onClose }
                    aria-label={ __( 'Close', 'captain-media-shield' ) }
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="M6 6l12 12" /></svg>
                </button>

                <div className="capms-pro-modal-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" width="26" height="26"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                </div>

                <h3 className="capms-pro-modal-title">
                    { title || __( 'Available on Pro', 'captain-media-shield' ) }
                </h3>

                { description && (
                    <p className="capms-pro-modal-desc">{ description }</p>
                ) }

                { !! features.length && (
                    <ul className="capms-pro-modal-features">
                        { features.map( ( f, i ) => (
                            <li key={ i }>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                { f }
                            </li>
                        ) ) }
                    </ul>
                ) }

                <div className="capms-pro-modal-actions">
                    <button type="button" className="capms-pro-modal-btn capms-pro-modal-btn--secondary" onClick={ onClose }>
                        { __( 'Maybe later', 'captain-media-shield' ) }
                    </button>
                    { ctaUrl && (
                        <a
                            href={ ctaUrl }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="capms-pro-modal-btn capms-pro-modal-btn--primary"
                        >
                            { ctaText || __( 'Upgrade to Pro', 'captain-media-shield' ) }
                        </a>
                    ) }
                </div>
            </div>
        </div>
    );
};

export default ProUpgradeModal;
