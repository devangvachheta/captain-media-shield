import React from 'react';
import './attention_tooltip.scss';

/**
 * Floating "look here" tooltip bubble - purely presentational, driven by
 * the global attention-ping system (src/context/AttentionPingContext.jsx).
 */
const AttentionTooltip = ( { message, top, left, placement = 'top' } ) => {
    if ( ! message ) return null;

    return (
        <div
            className={ `capms-attn-tooltip capms-attn-tooltip--${ placement }` }
            style={ { top, left } }
        >
            { message }
            <span className="capms-attn-tooltip-arrow" />
        </div>
    );
};

export default AttentionTooltip;
