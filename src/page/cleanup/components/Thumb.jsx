import React from 'react';

const Thumb = ( { item } ) => (
    item.thumb
        ? <img className="capms-cl-thumb" src={ item.thumb } alt="" loading="lazy" />
        : <span className="capms-cl-thumb capms-cl-thumb--file">{ ( ( item.file || '' ).split( '.' ).pop() || '' ).slice( 0, 4 ).toUpperCase() }</span>
);

export default Thumb;
