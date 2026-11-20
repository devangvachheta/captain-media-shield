import React from 'react';
import { __ } from '@wordpress/i18n';
import { IconStop, IconRefresh, IconPlay } from '../../../components/icons.jsx';

const ScanBar = ( { state, progress, label, onStart, onCancel, startLabel } ) => {
    const pct = progress.total ? Math.round( ( progress.done / progress.total ) * 100 ) : 0;
    return (
        <div className="capms-cl-scanbar">
            { state === 'scanning' ? (
                <>
                    <div className="capms-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={ pct }>
                        <div className="capms-progress-bar capms-progress-bar--animated" style={ { width: `${ pct }%` } } />
                    </div>
                    <div className="capms-cl-scanrow">
                        <span>{ label } · { pct }%</span>
                        <button type="button" className="capms-btn capms-btn--warning" onClick={ onCancel }>
                            <IconStop />
                            { __( 'Stop', 'captain-media-shield' ) }
                        </button>
                    </div>
                </>
            ) : (
                <button type="button" className="capms-btn capms-btn--primary" onClick={ onStart }>
                    { state === 'done' ? <IconRefresh /> : <IconPlay /> }
                    { state === 'done' ? __( 'Scan again', 'captain-media-shield' ) : startLabel }
                </button>
            ) }
        </div>
    );
};

export default ScanBar;
