import React from 'react';
import { __ } from '@wordpress/i18n';

const SelectAll = ( { items, selected, setSelected } ) => {
    const all = items.length > 0 && items.every( ( i ) => selected.has( i.id ) );
    return (
        <label className="capms-checkbox">
            <input
                type="checkbox"
                checked={ all }
                onChange={ ( e ) => setSelected( e.target.checked ? new Set( items.map( ( i ) => i.id ) ) : new Set() ) }
            />
            <span>{ all ? __( 'Deselect all', 'captain-media-shield' ) : __( 'Select all', 'captain-media-shield' ) }</span>
        </label>
    );
};

export default SelectAll;
