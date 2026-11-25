import React, { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import './range_slider.scss';

/**
 * RangeSlider - Custom modern slider control matching Captain Feed for YouTube.
 *
 * Provides a custom pill track, dynamic gradient progress fill,
 * floating thumb knob with hover/active states, and a monospace number input with quick reset.
 *
 * @param {Object}          props
 * @param {number|string}   [props.value]
 * @param {Function}        props.onChange
 * @param {number}          [props.min=0]
 * @param {number}          [props.max=100]
 * @param {number}          [props.step=1]
 * @param {number}          [props.defaultValue=0]
 * @param {string}          [props.suffix='']
 * @param {string}          [props.ariaLabel]
 * @param {string}          [props.className]
 * @param {boolean}         [props.showReset=true]
 */
const RangeSlider = ( {
    value = 0,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    defaultValue = 0,
    suffix = '',
    ariaLabel = '',
    className = '',
    showReset = true,
} ) => {
    const numVal = value === '' || isNaN( Number( value ) ) ? defaultValue : Number( value );
    const [ inputValue, setInputValue ] = useState( value ?? '' );

    useEffect( () => {
        setInputValue( value ?? '' );
    }, [ value ] );

    // Calculate fill percentage [0 - 100]
    const clampedVal = Math.min( max, Math.max( min, numVal ) );
    const percent = max > min ? ( ( clampedVal - min ) / ( max - min ) ) * 100 : 0;

    const handleSliderChange = ( e ) => {
        const val = Number( e.target.value );
        setInputValue( val );
        onChange?.( val );
    };

    const handleInputChange = ( e ) => {
        const raw = e.target.value;
        setInputValue( raw );
        if ( raw === '' || raw === '-' ) {
            onChange?.( raw );
            return;
        }
        const parsed = Number( raw );
        if ( ! isNaN( parsed ) ) {
            onChange?.( parsed );
        }
    };

    const handleBlur = () => {
        if ( inputValue === '' || inputValue === '-' || isNaN( Number( inputValue ) ) ) {
            setInputValue( defaultValue );
            onChange?.( defaultValue );
        } else {
            const clamped = Math.min( max, Math.max( min, Number( inputValue ) ) );
            setInputValue( clamped );
            onChange?.( clamped );
        }
    };

    const handleReset = () => {
        setInputValue( defaultValue );
        onChange?.( defaultValue );
    };

    const isModified = defaultValue !== undefined && numVal !== defaultValue;

    return (
        <div className={ `capms-range-slider ${ className }`.trim() }>
            <div className="capms-range-slider__track-wrap">
                <div className="capms-range-slider__rail">
                    <div
                        className="capms-range-slider__fill"
                        style={ { width: `${ percent }%` } }
                    />
                </div>
                <input
                    type="range"
                    className="capms-range-slider__input"
                    min={ min }
                    max={ max }
                    step={ step }
                    value={ clampedVal }
                    onChange={ handleSliderChange }
                    aria-label={ ariaLabel }
                />
            </div>
            <div className="capms-range-slider__controls">
                <div className="capms-range-slider__input-box">
                    <input
                        type="number"
                        className="capms-range-slider__number"
                        min={ min }
                        max={ max }
                        step={ step }
                        value={ inputValue }
                        onChange={ handleInputChange }
                        onBlur={ handleBlur }
                        placeholder={ String( defaultValue ) }
                        aria-label={ ariaLabel ? `${ ariaLabel } value` : 'Value' }
                    />
                    { suffix && <span className="capms-range-slider__suffix">{ suffix }</span> }
                </div>
                { showReset && isModified && (
                    <button
                        type="button"
                        className="capms-range-slider__reset-btn"
                        onClick={ handleReset }
                        title={ __( 'Reset to default', 'captain-media-shield' ) }
                        aria-label={ __( 'Reset to default', 'captain-media-shield' ) }
                    >
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                            <path d="M3 3v5h5" />
                        </svg>
                    </button>
                ) }
            </div>
        </div>
    );
};

export default RangeSlider;
