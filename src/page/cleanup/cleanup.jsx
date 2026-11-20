import React, { useState, useMemo } from 'react';
import { __ } from '@wordpress/i18n';
import { PageHeader, TabBar } from '../../components/ui.jsx';
import UnusedTab from './tabs/UnusedTab.jsx';
import DuplicatesTab from './tabs/DuplicatesTab.jsx';
import ThumbsTab from './tabs/ThumbsTab.jsx';
import SafetyTab from './tabs/SafetyTab.jsx';
import { TABS } from './utils.js';
import './cleanup.scss';

const Cleanup = () => {
    const [ tab, setTab ] = useState( 'unused' );
    const tabsList = useMemo( () => TABS(), [] );

    return (
        <div className="capms-settings-wrapper">
            <PageHeader
                title={ __( 'Media Cleanup', 'captain-media-shield' ) }
                subtitle={ __( 'Take back disk space: remove files nothing uses, identical copies and leftover thumbnails. Nothing is deleted until you confirm.', 'captain-media-shield' ) }
            />

            <TabBar tabs={ tabsList } activeTab={ tab } onChange={ setTab } />

            <div className="capms-settings-sections" key={ tab }>
                <div hidden={ tab !== 'unused' }><UnusedTab /></div>
                <div hidden={ tab !== 'duplicates' }><DuplicatesTab /></div>
                <div hidden={ tab !== 'thumbs' }><ThumbsTab /></div>
                <div hidden={ tab !== 'safety' }><SafetyTab /></div>
            </div>
        </div>
    );
};

export default Cleanup;
