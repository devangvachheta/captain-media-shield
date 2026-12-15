import React, { useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';
import './onboarding.scss';

/* ─────────────────────────────────────
   Constants
───────────────────────────────────── */
const STEPS = [
    { key: 'welcome',   label: __( 'Welcome',   'captain-media-shield' ) },
    { key: 'community', label: __( 'Community', 'captain-media-shield' ) },
];

const SOCIAL_LINKS = {
    youtube:  'https://www.youtube.com/@captaininfotech',
    facebook: 'https://www.facebook.com/people/Captain-InfoTech/61590753579945/',
};

const FEATURES = [
    {
        key:  'optimizer',
        name: __( 'Image & Video Optimizer', 'captain-media-shield' ),
        sub:  __( 'Lossy/lossless image compression, FastStart video & WebM', 'captain-media-shield' ),
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
            </svg>
        ),
    },
    {
        key:  'formats',
        name: __( 'WebP & AVIF Formats', 'captain-media-shield' ),
        sub:  __( 'Auto-convert uploads, thumbnails & flexible delivery', 'captain-media-shield' ),
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
        ),
    },
    {
        key:  'cleanup',
        name: __( 'Deep Media Cleanup', 'captain-media-shield' ),
        sub:  __( 'Find unused media, MD5 duplicates & leftover thumbnails', 'captain-media-shield' ),
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
        ),
    },
    {
        key:  'backups_ai',
        name: __( 'Backups, Inspector & MCP', 'captain-media-shield' ),
        sub:  __( '1-click original restore, Admin Bar scanner & AI abilities', 'captain-media-shield' ),
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        ),
    },
];

const COMMUNITY_CARDS = [
    {
        key:       'youtube',
        name:      __( 'YouTube Channel', 'captain-media-shield' ),
        sub:       __( 'Watch video tutorials, setup guides & tips.', 'captain-media-shield' ),
        link:      SOCIAL_LINKS.youtube,
        linkLabel: __( 'Watch on YouTube', 'captain-media-shield' ),
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#dc2626" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
        ),
    },
    {
        key:       'facebook',
        name:      __( 'Facebook Community', 'captain-media-shield' ),
        sub:       __( 'Connect with users, share tips & get updates.', 'captain-media-shield' ),
        link:      SOCIAL_LINKS.facebook,
        linkLabel: __( 'Join Facebook', 'captain-media-shield' ),
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877f2" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
        ),
    },
];

/* ─────────────────────────────────────
   API / AJAX helpers
───────────────────────────────────── */

/**
 * Fire-and-forget: dismiss onboarding via WP AJAX.
 *
 * Does NOT block the UI transition to step 2 or close.
 *
 * @since 1.1.2
 * @param {boolean} sendData True = PHP sends anonymous site telemetry to Captain Data API.
 * @return {void}
 */
const capms_dismiss_onboarding_ajax = ( sendData ) => {
    if ( typeof capms_data === 'undefined' || ! capms_data?.ajax_url ) {
        return;
    }

    const form = new FormData();
    form.append( 'action', 'capms_onboarding_dismiss' );
    form.append( 'nonce', capms_data.capms_nonce || '' );
    form.append( 'send_data', sendData ? '1' : '0' );

    fetch( capms_data.ajax_url, {
        method: 'POST',
        body:   form,
    } ).catch( () => {} );
};

/**
 * Subscribe email to newsletter via Captain Data external API.
 *
 * @since 1.1.2
 * @param {string} email Subscriber email address.
 * @return {Promise<{success: boolean}>}
 */
const capms_subscribe_newsletter = async ( email ) => {
    const apiBase = typeof capms_data !== 'undefined' ? ( capms_data?.capms_api_base || '' ) : '';
    if ( ! apiBase ) {
        return { success: false };
    }

    try {
        const res = await fetch(
            `${ apiBase }v1/capms/newsletter`,
            {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify( {
                    email,
                    plugin_type: 'captain-media-shield',
                } ),
            }
        );

        if ( ! res.ok ) {
            return { success: false };
        }

        const json = await res.json().catch( () => null );
        if ( json && false === json.success ) {
            return { success: false };
        }

        return { success: true };
    } catch ( e ) {
        return { success: false };
    }
};

/* ─────────────────────────────────────
   Sidebar
───────────────────────────────────── */

/**
 * Left brand-blue sidebar with plugin logo + step progress list.
 *
 * @since 1.1.2
 * @param {number} props.currentStep 1-based active step index.
 * @return {JSX.Element}
 */
const ObSidebar = ( { currentStep } ) => (
    <div className="capms-ob-sidebar">
        <div className="capms-ob-brand">
            <div className="capms-ob-brand-logo">
                <svg width="34" height="34" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M89.5 24.2C84.2 15 76.1 7.8 66.4 3.7 56.8-.4 46.2-1.1 36.1 1.6 26 4.3 17.1 10.3 10.6 18.7 4.1 27.1.4 37.5 0 48.3c-.3 10.8 2.7 21.4 8.6 30.2 5.9 8.9 14.5 15.5 24.3 18.9 9.9 3.4 20.5 3.4 30.4.1 9.9-3.4 18.4-10 24.4-18.8L74.6 69.1c-4 5.9-9.7 10.3-16.3 12.5-6.6 2.3-13.7 2.3-20.3 0-6.6-2.3-12.3-6.7-16.2-12.6-4-5.9-6-13-5.7-20.1.2-7.2 2.7-14.1 7-19.7 4.3-5.6 10.3-9.6 17-11.4 6.7-1.8 13.8-1.3 20.2 1.4 6.4 2.7 11.8 7.5 15.4 13.7L89.5 24.2Z" fill="#ffffff" />
                    <path d="M66 36.5l-16-6-16 6v11c0 10.5 7 19.6 16 22 9-2.4 16-11.5 16-22v-11Z" fill="#ffffff" />
                    <path d="M43.5 49.5l5 5 9-10" stroke="#1e639e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>
            <span className="capms-ob-brand-name">
                { __( 'Captain Media Shield', 'captain-media-shield' ) }
            </span>
        </div>

        <div className="capms-ob-step-list">
            { STEPS.map( ( s, i ) => {
                const num    = i + 1;
                const active = num === currentStep;
                const done   = num < currentStep;
                return (
                    <div
                        key={ s.key }
                        className={ `capms-ob-step-item${ active ? ' is-active' : done ? ' is-done' : '' }` }
                    >
                        <div className="capms-ob-step-num">
                            { done
                                ? <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                : num }
                        </div>
                        <span className="capms-ob-step-name">{ s.label }</span>
                    </div>
                );
            } ) }
        </div>

        <div className="capms-ob-sidebar-dots">
            { STEPS.map( ( s, i ) => {
                const num    = i + 1;
                const active = num === currentStep;
                const done   = num < currentStep;
                return (
                    <div
                        key={ s.key }
                        className={ `capms-ob-sidebar-dot${ active ? ' is-active' : done ? ' is-done' : '' }` }
                    />
                );
            } ) }
        </div>
    </div>
);

/* ─────────────────────────────────────
   Step 1 - Welcome & Features
───────────────────────────────────── */

/**
 * Step 1: Welcome screen with feature highlights.
 *
 * "Continue" fires dismiss AJAX in background (send_data: 1)
 * and moves to step 2 immediately.
 *
 * @since 1.1.2
 * @param {Function} props.onAllow Move to step 2 (fires AJAX in bg).
 * @param {Function} props.onSkip  Skip entirely (fires AJAX in bg).
 * @return {JSX.Element}
 */
const ObStep1 = ( { onAllow, onSkip } ) => (
    <>
        <div className="capms-ob-body">
            <div>
                <div className="capms-ob-label-pill">
                    { __( 'WELCOME', 'captain-media-shield' ) }
                </div>
                <h2 className="capms-ob-title" style={ { marginTop: '10px' } }>
                    { __( 'Optimize Images & Videos. Save Storage.', 'captain-media-shield' ) }
                </h2>
                <p className="capms-ob-desc" style={ { marginTop: '8px' } }>
                    { __( 'Captain Media Shield optimizes images to WebP & AVIF, compresses videos, and removes unused or duplicate files 100% on your own server. All free.', 'captain-media-shield' ) }
                </p>
            </div>

            <div className="capms-ob-features-grid">
                { FEATURES.map( ( f ) => (
                    <div className="capms-ob-feature-card" key={ f.key }>
                        <div className="capms-ob-feature-icon">{ f.icon }</div>
                        <div className="capms-ob-feature-info">
                            <div className="capms-ob-feature-name-row">
                                <p className="capms-ob-feature-name">{ f.name }</p>
                                <span className="capms-ob-feature-badge">{ __( 'FREE', 'captain-media-shield' ) }</span>
                            </div>
                            <p className="capms-ob-feature-sub">{ f.sub }</p>
                        </div>
                    </div>
                ) ) }
            </div>

            <div className="capms-ob-info-strip">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                { __( 'Help us improve by sharing basic anonymous site info - WordPress version, PHP, server & language.', 'captain-media-shield' ) }
            </div>
        </div>

        <div className="capms-ob-footer">
            <button type="button" className="capms-ob-skip-btn" onClick={ onSkip }>
                { __( 'Skip', 'captain-media-shield' ) }
            </button>
            <span className="capms-ob-step-counter">
                { __( 'Step 1 of 2', 'captain-media-shield' ) }
            </span>
            <button
                type="button"
                key="capms-ob-continue"
                className="capms-ob-primary-btn"
                onClick={ onAllow }
            >
                { __( 'Continue', 'captain-media-shield' ) }
            </button>
        </div>
    </>
);

/* ─────────────────────────────────────
   Step 2 - Community & Newsletter
───────────────────────────────────── */

/**
 * Step 2: Community join + newsletter subscription.
 *
 * @since 1.1.2
 * @param {Function} props.onFinish Close modal.
 * @param {Function} props.onBack   Go to step 1.
 * @return {JSX.Element}
 */
const ObStep2 = ( { onFinish, onBack } ) => {

    const [ email,     setEmail     ] = useState( ( typeof capms_data !== 'undefined' && capms_data?.user_email ) || '' );
    const [ nlLoading, setNlLoading ] = useState( false );
    const [ nlMsg,     setNlMsg     ] = useState( null );

    /**
     * Validate email format.
     *
     * @since 1.1.2
     * @param {string} val
     * @return {boolean}
     */
    const isValidEmail = ( val ) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( ( val || '' ).trim() );

    /**
     * Submit newsletter form.
     *
     * @since 1.1.2
     * @return {Promise<void>}
     */
    const handleSubscribe = async () => {
        const trimmed = ( email || '' ).trim();
        if ( ! isValidEmail( trimmed ) ) {
            setNlMsg( { type: 'error', text: __( 'Please enter a valid email address.', 'captain-media-shield' ) } );
            return;
        }
        setNlLoading( true );
        setNlMsg( null );
        const result = await capms_subscribe_newsletter( trimmed );
        setNlLoading( false );
        if ( result.success ) {
            setNlMsg( { type: 'success', text: __( 'Subscribed! Thank you 🎉', 'captain-media-shield' ) } );
            setEmail( '' );
        } else {
            setNlMsg( { type: 'error', text: __( 'Something went wrong. Please try again.', 'captain-media-shield' ) } );
        }
    };

    return (
        <>
            <div className="capms-ob-body">
                <div>
                    <h2 className="capms-ob-title">
                        { __( 'Join the Community 🤝', 'captain-media-shield' ) }
                    </h2>
                    <p className="capms-ob-desc" style={ { marginTop: '8px' } }>
                        { __( 'Stay connected, get tips, and be the first to know about new features.', 'captain-media-shield' ) }
                    </p>
                </div>

                {/* Newsletter */}
                <div className="capms-ob-newsletter">
                    <div className="capms-ob-newsletter-header">
                        <div className="capms-ob-newsletter-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                <polyline points="22,6 12,13 2,6" />
                            </svg>
                        </div>
                        <div>
                            <p className="capms-ob-newsletter-title">
                                { __( 'Join Our Newsletter', 'captain-media-shield' ) }
                            </p>
                            <p className="capms-ob-newsletter-sub">
                                { __( 'Latest updates, tips & special offers.', 'captain-media-shield' ) }
                            </p>
                        </div>
                    </div>

                    <div className="capms-ob-newsletter-row">
                        <input
                            type="email"
                            className="capms-ob-input"
                            placeholder={ __( 'your@email.com', 'captain-media-shield' ) }
                            value={ email }
                            onChange={ ( e ) => setEmail( e.target.value ) }
                            onKeyDown={ ( e ) => { if ( 'Enter' === e.key ) handleSubscribe(); } }
                        />
                        <button
                            type="button"
                            className="capms-ob-primary-btn"
                            disabled={ nlLoading }
                            onClick={ handleSubscribe }
                        >
                            <span>{ __( 'Subscribe', 'captain-media-shield' ) }</span>
                            { nlLoading && <span className="capms-ob-spinner" aria-hidden="true" /> }
                        </button>
                    </div>

                    { nlMsg && (
                        <p className={ `capms-ob-newsletter-msg capms-ob-newsletter-msg--${ nlMsg.type }` }>
                            { nlMsg.text }
                        </p>
                    ) }
                </div>

                {/* Community cards */}
                <div className="capms-ob-community-grid">
                    { COMMUNITY_CARDS.map( ( c ) => (
                        <a
                            key={ c.key }
                            className="capms-ob-community-card"
                            href={ c.link }
                            target="_blank"
                            rel="noreferrer"
                        >
                            <div className="capms-ob-community-header">
                                { c.icon }
                                <p className="capms-ob-community-name">{ c.name }</p>
                            </div>
                            <p className="capms-ob-community-sub">{ c.sub }</p>
                            <span className="capms-ob-community-link">{ c.linkLabel }</span>
                        </a>
                    ) ) }
                </div>
            </div>

            <div className="capms-ob-footer">
                <button type="button" className="capms-ob-back-btn" onClick={ onBack }>
                    { __( 'Back', 'captain-media-shield' ) }
                </button>
                <span className="capms-ob-step-counter">
                    { __( 'Step 2 of 2', 'captain-media-shield' ) }
                </span>
                <button
                    type="button"
                    key="capms-ob-finish"
                    className="capms-ob-primary-btn"
                    onClick={ onFinish }
                >
                    { __( 'Finish Setup', 'captain-media-shield' ) }
                </button>
            </div>
        </>
    );
};

/* ─────────────────────────────────────
   Main Onboarding
───────────────────────────────────── */

/**
 * Multi-step onboarding modal with split layout in Captain Media Shield brand colors.
 *
 * Step 1 - Welcome + feature highlights.
 *   "Continue"     - fires dismiss AJAX in background (send_data: 1) -> step 2 instantly.
 *   "Skip"         - fires dismiss AJAX in background (send_data: 0) -> closes instantly.
 *
 * Step 2 - Community + newsletter.
 *   "Finish Setup" - closes modal.
 *   "Back"         - returns to step 1.
 *
 * @since 1.1.2
 * @param {Function} props.onClose Unmount callback.
 * @return {JSX.Element}
 */
const Onboarding = ( { onClose } ) => {

    const [ step, setStep ] = useState( 1 );
    const stepEnteredAtRef = useRef( 0 );

    /**
     * "Continue" - fire dismiss AJAX in background, go to step 2 immediately.
     *
     * Records transition timestamp so a fast double-click or mouse bounce on
     * "Continue" cannot immediately trigger "Finish Setup" in the same slot.
     *
     * @since 1.1.2
     * @return {void}
     */
    const handleAllow = () => {
        capms_dismiss_onboarding_ajax( true );
        stepEnteredAtRef.current = Date.now();
        setStep( 2 );
    };

    /**
     * "Finish Setup" - closes modal once the user intentionally clicks it
     * after transitioning into step 2.
     *
     * @since 1.1.2
     * @return {void}
     */
    const handleFinish = () => {
        if ( Date.now() - stepEnteredAtRef.current < 350 ) {
            return;
        }
        onClose();
    };

    /**
     * "Skip" - fire dismiss AJAX in background (send_data: 0), close immediately.
     *
     * @since 1.1.2
     * @return {void}
     */
    const handleSkip = () => {
        capms_dismiss_onboarding_ajax( false );
        onClose();
    };

    /**
     * Close button handler: persist dismiss on step 1 without sending telemetry,
     * or simply close on step 2 (already dismissed on Continue).
     *
     * @since 1.1.2
     * @return {void}
     */
    const handleClose = () => {
        if ( step === 1 ) {
            handleSkip();
            return;
        }
        onClose();
    };

    return (
        <div className="capms-ob-overlay" role="dialog" aria-modal="true" aria-label={ __( 'Welcome to Captain Media Shield', 'captain-media-shield' ) }>
            <div className="capms-ob-modal">

                {/* Left sidebar */}
                <ObSidebar currentStep={ step } />

                {/* Right content panel */}
                <div className="capms-ob-content">
                    <button
                        type="button"
                        className="capms-ob-close"
                        onClick={ handleClose }
                        title={ __( 'Close', 'captain-media-shield' ) }
                        aria-label={ __( 'Close', 'captain-media-shield' ) }
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 6 6 18" />
                            <path d="M6 6l12 12" />
                        </svg>
                    </button>

                    { step === 1 && (
                        <ObStep1
                            key="capms-ob-step-1"
                            onAllow={ handleAllow }
                            onSkip={ handleSkip }
                        />
                    ) }

                    { step === 2 && (
                        <ObStep2
                            key="capms-ob-step-2"
                            onFinish={ handleFinish }
                            onBack={ () => setStep( 1 ) }
                        />
                    ) }
                </div>

            </div>
        </div>
    );
};

export default Onboarding;
