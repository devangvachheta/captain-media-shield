import React, { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';
import AttentionTooltip from '../components/attention_tooltip/attention_tooltip.jsx';

const TOOLTIP_DURATION = 3000;
const HIGHLIGHT_EXTRA_MS = 1500;
const HIGHLIGHT_DURATION = TOOLTIP_DURATION + HIGHLIGHT_EXTRA_MS;
const SCROLL_SETTLE_DELAY = 100;
const SPACE_THRESHOLD = 100;
const VIEWPORT_PADDING = 12;
const TOOLTIP_HALF_WIDTH = 130;
const GAP = 10;

const AttentionPingContext = createContext( null );

const getTooltipData = ( targetEl, message ) => {
    const rect = targetEl.getBoundingClientRect();
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;

    const placement = spaceAbove >= SPACE_THRESHOLD
        ? 'top'
        : ( spaceBelow >= SPACE_THRESHOLD ? 'bottom' : 'top' );

    const left = Math.min(
        Math.max( rect.left + rect.width / 2, VIEWPORT_PADDING + TOOLTIP_HALF_WIDTH ),
        window.innerWidth - VIEWPORT_PADDING - TOOLTIP_HALF_WIDTH
    );
    const top = placement === 'top' ? rect.top - GAP : rect.bottom + GAP;

    return { message, top, left, placement };
};

export const AttentionPingProvider = ( { children } ) => {
    const [ highlightEl, setHighlightEl ] = useState( null );
    const [ tooltipData, setTooltipData ] = useState( null );
    const [ hoverActive, setHoverActive ] = useState( false );

    const showTimer           = useRef( null );
    const hideTooltipTimer    = useRef( null );
    const clearHighlightTimer = useRef( null );

    const clearTimers = () => {
        clearTimeout( showTimer.current );
        clearTimeout( hideTooltipTimer.current );
        clearTimeout( clearHighlightTimer.current );
    };

    useEffect( () => clearTimers, [] );

    const ping = useCallback( ( targetEl, message ) => {
        if ( ! targetEl ) return;

        clearTimers();
        setHoverActive( false );
        setTooltipData( null );
        setHighlightEl( targetEl );

        showTimer.current = setTimeout( () => {
            setTooltipData( getTooltipData( targetEl, message ) );
        }, SCROLL_SETTLE_DELAY );

        hideTooltipTimer.current = setTimeout( () => {
            setTooltipData( null );
        }, SCROLL_SETTLE_DELAY + TOOLTIP_DURATION );

        clearHighlightTimer.current = setTimeout( () => {
            setHighlightEl( null );
        }, HIGHLIGHT_DURATION );
    }, [] );

    const showHover = useCallback( ( targetEl, message ) => {
        if ( ! targetEl || ! message ) return;
        clearTimers();
        setHighlightEl( null );
        setTooltipData( getTooltipData( targetEl, message ) );
        setHoverActive( true );
    }, [] );

    const hideHover = useCallback( () => {
        setHoverActive( false );
        setTooltipData( null );
    }, [] );

    useEffect( () => {
        if ( ! hoverActive ) return;
        const onScroll = () => hideHover();
        window.addEventListener( 'scroll', onScroll, true );
        return () => window.removeEventListener( 'scroll', onScroll, true );
    }, [ hoverActive, hideHover ] );

    return (
        <AttentionPingContext.Provider value={ { ping, highlightEl, showHover, hideHover } }>
            { children }
            <AttentionTooltip { ...tooltipData } />
        </AttentionPingContext.Provider>
    );
};

export const useAttentionPing = () => {
    const ctx = useContext( AttentionPingContext );
    const targetRef = useRef( null );

    const ping = useCallback( ( message ) => {
        if ( ctx && targetRef.current ) ctx.ping( targetRef.current, message );
    }, [ ctx ] );

    return {
        targetRef,
        highlighted: !! ctx && ctx.highlightEl !== null && targetRef.current === ctx.highlightEl,
        ping,
    };
};

export const useGlobalTooltip = ( message ) => {
    const ctx = useContext( AttentionPingContext );

    return {
        onMouseEnter: ( e ) => ctx?.showHover( e.currentTarget, message ),
        onMouseLeave: () => ctx?.hideHover(),
        onFocus:      ( e ) => ctx?.showHover( e.currentTarget, message ),
        onBlur:       () => ctx?.hideHover(),
    };
};

export default AttentionPingProvider;
