import React from 'react';
import { __ } from '@wordpress/i18n';
import { ABILITIES } from '../constants.js';

const AbilitiesTab = ( { flags, mcpEnabled, loaded, savingKey, handleAbilityToggle, ping } ) => (
    <div className="capms-settings-sections">

        { ! mcpEnabled && (
            <div
                className="capms-ai-banner capms-ai-banner--warn"
                onClick={ ping ? () => ping() : undefined }
                style={ { cursor: 'pointer' } }
                title={ __( 'Click to highlight Agent Access toggle', 'captain-media-shield' ) }
            >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
                    <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <div>
                    <strong>{ __( 'Agent Access is Disabled', 'captain-media-shield' ) }</strong>
                    <p>{ __( 'Turn ON "Agent Access" in the top bar above to activate external AI interaction with these abilities.', 'captain-media-shield' ) }</p>
                </div>
            </div>
        ) }

        {/* Registered Abilities Section */}
        <div
            className={ `capms-settings-section ${ ! mcpEnabled ? 'capms-mcp-step--disabled' : '' }` }
            onClick={ ! mcpEnabled && ping ? ( e ) => { e.preventDefault(); ping(); } : undefined }
            title={ ! mcpEnabled ? __( 'Click to highlight Agent Access toggle', 'captain-media-shield' ) : undefined }
        >
            <div className="capms-settings-section-header">
                <div className="capms-settings-section-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                    </svg>
                </div>
                <div>
                    <h2 className="capms-settings-section-title">{ __( 'Registered Abilities & Permissions', 'captain-media-shield' ) }</h2>
                    <p className="capms-settings-section-desc">
                        { __( 'Configure permissions for each ability. Read-only abilities are on by default. Write and Destructive abilities (optimizing, restoring, cleaning media) require explicit activation.', 'captain-media-shield' ) }
                    </p>
                </div>
            </div>

            <div className="capms-settings-section-body" style={ { padding: 0 } }>
                { ABILITIES.map( ( a, index ) => (
                    <div
                        key={ a.key }
                        className={ `capms-settings-toggle-row ${ index < ABILITIES.length - 1 ? 'capms-settings-row--border' : '' }` }
                    >
                        <div className="capms-settings-toggle-info">
                            <div className="capms-mcp-ability-title-row">
                                <span className="capms-settings-cache-label">{ a.label }</span>
                                <span className={ `capms-mcp-badge capms-mcp-badge--${ a.risk }` }>
                                    { a.risk === 'read' && __( 'Read-only', 'captain-media-shield' ) }
                                    { a.risk === 'write' && __( 'Write', 'captain-media-shield' ) }
                                    { a.risk === 'destructive' && __( 'Destructive', 'captain-media-shield' ) }
                                </span>
                                <span className="capms-mcp-ability-key">{ 'captain-media-shield/' + a.key }</span>
                            </div>
                            <span className="capms-settings-cache-hint">{ a.desc }</span>
                        </div>
                        <button
                            type="button"
                            className={ `capms-switcher ${ flags[ a.key ] && mcpEnabled ? 'capms-switcher--on' : '' }${ a.risk === 'destructive' ? ' capms-switcher--danger' : '' }${ ! mcpEnabled ? ' capms-switcher--locked' : '' }` }
                            onClick={ () => handleAbilityToggle( a.key ) }
                            aria-pressed={ !! flags[ a.key ] }
                            disabled={ ! loaded || savingKey === a.key }
                            title={ flags[ a.key ] ? __( 'Disable ability', 'captain-media-shield' ) : __( 'Enable ability', 'captain-media-shield' ) }
                        >
                            <span className="capms-switcher-thumb" />
                        </button>
                    </div>
                ) ) }
            </div>
        </div>

    </div>
);

export default AbilitiesTab;
