import React from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { CLIENTS, TEST_PROMPT } from '../constants.js';

const ConnectTab = ( {
    mcpEnabled,
    selectedClient,
    setSelectedClient,
    setGenError,
    connectMode,
    setConnectMode,
    activeClientDef,
    currentCreds,
    userConsentChecked,
    setUserConsentChecked,
    genError,
    generating,
    handleGenerateOrCopyPrompt,
    copyToClipboard,
    buildSetupPrompt,
    handleGenerateAndCopyConfig,
    testResponseInput,
    setTestResponseInput,
    handleVerifyResponse,
    verifying,
    metaData,
    verifyResult,
    ping,
} ) => {
    const handleDisabledClick = ( e ) => {
        if ( ! mcpEnabled && ping ) {
            e.preventDefault();
            e.stopPropagation();
            ping( __( 'Turn on Agent Access in the top bar to connect your AI client.', 'captain-media-shield' ) );
        }
    };

    return (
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
                        <p>{ __( 'Turn ON "Agent Access" in the top bar above to allow AI assistants to connect and interact with your site.', 'captain-media-shield' ) }</p>
                    </div>
                </div>
            ) }

            {/* ── STEP 1: Connect your client ── */}
            <div
                className={ `capms-settings-section capms-mcp-step ${ ! mcpEnabled ? 'capms-mcp-step--disabled' : '' }` }
                onClick={ ! mcpEnabled ? handleDisabledClick : undefined }
                title={ ! mcpEnabled ? __( 'Click to highlight Agent Access toggle', 'captain-media-shield' ) : undefined }
            >
            <div className="capms-settings-section-header">
                <div className="capms-mcp-step-num">1</div>
                <div className="capms-mcp-step-heading">
                    <h2 className="capms-settings-section-title">{ __( 'Connect your client', 'captain-media-shield' ) }</h2>
                    <p className="capms-settings-section-desc">
                        { __( 'Select your AI tool below to generate an Application Password and setup configuration.', 'captain-media-shield' ) }
                    </p>
                </div>
            </div>

            <div className="capms-settings-section-body capms-mcp-step-body">
                {/* Client Selector Pills */}
                <div className="capms-mcp-client-selector">
                    { CLIENTS.map( ( c ) => (
                        <button
                            key={ c.id }
                            type="button"
                            className={ `capms-mcp-client-btn ${ selectedClient === c.id ? 'active' : '' }` }
                            onClick={ () => {
                                setSelectedClient( c.id );
                                setGenError( '' );
                            } }
                        >
                            { c.label }
                        </button>
                    ) ) }
                </div>

                {/* Connection Mode: AUTO (Prompt Setup) */}
                { connectMode === 'auto' ? (
                    <div className="capms-mcp-auto-layout">
                        <div className="capms-mcp-auto-left">
                            <h3 className="capms-mcp-target-title">
                                { sprintf( /* translators: %s: AI client name */ __( 'Connect this site to %s', 'captain-media-shield' ), activeClientDef.label ) }
                            </h3>
                            <p className="capms-mcp-target-desc">
                                { sprintf(
                                    /* translators: %s: AI client name */
                                    __( 'Paste this prompt into %s to connect your site. As part of this process, an application password will be created to enable the connection.', 'captain-media-shield' ),
                                    activeClientDef.label
                                ) }
                            </p>

                            { ! currentCreds && (
                                <label className="capms-mcp-consent-box">
                                    <input
                                        type="checkbox"
                                        checked={ userConsentChecked }
                                        onChange={ ( e ) => setUserConsentChecked( e.target.checked ) }
                                    />
                                    <span>
                                        { __( 'I understand that clicking ', 'captain-media-shield' ) }
                                        <strong>{ __( 'Generate Prompt', 'captain-media-shield' ) }</strong>
                                        { __( ' will create a WordPress application password for this site.', 'captain-media-shield' ) }
                                    </span>
                                </label>
                            ) }

                            <div className="capms-mcp-action-row">
                                <button
                                    type="button"
                                    className="capms-btn capms-btn--primary"
                                    onClick={ handleGenerateOrCopyPrompt }
                                    disabled={ generating || ( ! currentCreds && ! userConsentChecked ) || ! mcpEnabled }
                                >
                                    { generating ? (
                                        <>
                                            <span className="capms-settings-btn-spinner" />
                                            { __( 'Generating prompt...', 'captain-media-shield' ) }
                                        </>
                                    ) : currentCreds ? (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                            </svg>
                                            { __( 'Copy prompt', 'captain-media-shield' ) }
                                        </>
                                    ) : (
                                        __( 'Generate Prompt', 'captain-media-shield' )
                                    ) }
                                </button>

                                <button
                                    type="button"
                                    className="capms-mcp-link-btn"
                                    onClick={ () => setConnectMode( 'manual' ) }
                                >
                                    { __( 'Prefer manual configuration?', 'captain-media-shield' ) }
                                </button>
                            </div>

                            { genError && (
                                <div className="capms-settings-feedback capms-settings-feedback--error">
                                    { genError }
                                </div>
                            ) }
                        </div>

                        <div className="capms-mcp-auto-right">
                            <div className="capms-mcp-code-block">
                                <div className="capms-mcp-code-header">
                                    <span className="capms-mcp-code-tag">{ __( 'Setup Prompt', 'captain-media-shield' ) }</span>
                                    { currentCreds && (
                                        <button
                                            type="button"
                                            className="capms-mcp-copy-btn"
                                            onClick={ () => copyToClipboard( buildSetupPrompt( currentCreds, activeClientDef ), __( 'Prompt copied!', 'captain-media-shield' ) ) }
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                            </svg>
                                            { __( 'Copy', 'captain-media-shield' ) }
                                        </button>
                                    )}
                                </div>
                                <pre className="capms-mcp-code-view">
                                    <code>
                                        { currentCreds
                                            ? buildSetupPrompt( currentCreds, activeClientDef )
                                            : __( 'Your setup prompt will appear here after you click Generate Prompt.', 'captain-media-shield' ) }
                                    </code>
                                </pre>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Connection Mode: MANUAL (3 Columns) */
                    <div className="capms-mcp-manual-grid">
                        {/* Col 1 */}
                        <div className="capms-mcp-manual-card">
                            <span className="capms-mcp-manual-badge">01</span>
                            <h4 className="capms-mcp-manual-title">{ __( 'Open configuration file', 'captain-media-shield' ) }</h4>

                            <div className="capms-mcp-path-item">
                                <span className="capms-mcp-path-label">{ __( 'Windows', 'captain-media-shield' ) }</span>
                                <div className="capms-mcp-path-input">
                                    <code>{ activeClientDef.windowsConfigFilePath }</code>
                                    <button
                                        type="button"
                                        onClick={ () => copyToClipboard( activeClientDef.windowsConfigFilePath, __( 'Path copied!', 'captain-media-shield' ) ) }
                                    >
                                        { __( 'Copy', 'captain-media-shield' ) }
                                    </button>
                                </div>
                            </div>

                            <div className="capms-mcp-path-item">
                                <span className="capms-mcp-path-label">{ __( 'macOS / Linux', 'captain-media-shield' ) }</span>
                                <div className="capms-mcp-path-input">
                                    <code>{ activeClientDef.configFilePath }</code>
                                    <button
                                        type="button"
                                        onClick={ () => copyToClipboard( activeClientDef.configFilePath, __( 'Path copied!', 'captain-media-shield' ) ) }
                                    >
                                        { __( 'Copy', 'captain-media-shield' ) }
                                    </button>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="capms-mcp-link-btn"
                                onClick={ () => setConnectMode( 'auto' ) }
                            >
                                { __( 'Use automatic setup instead', 'captain-media-shield' ) }
                            </button>
                        </div>

                        {/* Col 2 */}
                        <div className="capms-mcp-manual-card">
                            <span className="capms-mcp-manual-badge">02</span>
                            <h4 className="capms-mcp-manual-title">{ __( 'Generate and copy configuration', 'captain-media-shield' ) }</h4>
                            <p className="capms-mcp-manual-subtext">
                                { sprintf( /* translators: %s: AI client name */ __( "We'll create an application password and add it to your %s configuration.", 'captain-media-shield' ), activeClientDef.label ) }
                            </p>

                            { currentCreds && (
                                <div className="capms-mcp-pwd-box">
                                    <span className="capms-mcp-pwd-tag">{ __( 'Application Password:', 'captain-media-shield' ) }</span>
                                    <div className="capms-mcp-path-input">
                                        <code>{ currentCreds.password }</code>
                                        <button
                                            type="button"
                                            onClick={ () => copyToClipboard( currentCreds.password, __( 'Password copied!', 'captain-media-shield' ) ) }
                                        >
                                            { __( 'Copy', 'captain-media-shield' ) }
                                        </button>
                                    </div>
                                </div>
                            ) }

                            <div className="capms-mcp-code-block capms-mcp-code-block--compact">
                                <pre className="capms-mcp-code-view">
                                    <code>
                                        { currentCreds
                                            ? activeClientDef.serializeConfig( currentCreds )
                                            : sprintf( /* translators: %s: AI client name */ __( '// %s configuration snippet will generate here...', 'captain-media-shield' ), activeClientDef.label ) }
                                    </code>
                                </pre>
                            </div>

                            <button
                                type="button"
                                className="capms-btn capms-btn--primary capms-btn--block"
                                onClick={ handleGenerateAndCopyConfig }
                                disabled={ generating || ! mcpEnabled }
                            >
                                { generating ? (
                                    <>
                                        <span className="capms-settings-btn-spinner" />
                                        { __( 'Generating...', 'captain-media-shield' ) }
                                    </>
                                ) : currentCreds ? (
                                    __( 'Copy configuration', 'captain-media-shield' )
                                ) : (
                                    __( 'Generate & Copy configuration', 'captain-media-shield' )
                                ) }
                            </button>

                            { genError && (
                                <div className="capms-settings-feedback capms-settings-feedback--error">
                                    { genError }
                                </div>
                            ) }
                        </div>

                        {/* Col 3 */}
                        <div className="capms-mcp-manual-card">
                            <span className="capms-mcp-manual-badge">03</span>
                            <h4 className="capms-mcp-manual-title">{ __( 'Paste configuration & save file', 'captain-media-shield' ) }</h4>
                            <p className="capms-mcp-manual-subtext">
                                { activeClientDef.configFormat === 'toml'
                                    ? __( 'Add this MCP server configuration block to the config.toml file and save.', 'captain-media-shield' )
                                    : __( 'If the file already contains an "mcpServers" block, add this entry inside it. Otherwise paste the full object and save.', 'captain-media-shield' ) }
                            </p>
                            <p className="capms-mcp-manual-subtext">
                                { sprintf( /* translators: %s: AI client name */ __( 'Restart %s to apply changes.', 'captain-media-shield' ), activeClientDef.label ) }
                            </p>
                        </div>
                    </div>
                ) }
            </div>
        </div>

        {/* ── STEP 2: Check connection (Test Request) ── */}
        <div
            className={ `capms-settings-section capms-mcp-step ${ ! mcpEnabled ? 'capms-mcp-step--disabled' : '' }` }
            onClick={ ! mcpEnabled ? handleDisabledClick : undefined }
            title={ ! mcpEnabled ? __( 'Click to highlight Agent Access toggle', 'captain-media-shield' ) : undefined }
        >
            <div className="capms-settings-section-header">
                <div className="capms-mcp-step-num">2</div>
                <div className="capms-mcp-step-heading">
                    <h2 className="capms-settings-section-title">{ __( 'Check connection', 'captain-media-shield' ) }</h2>
                    <p className="capms-settings-section-desc">
                        { __( 'Verify that your AI client can communicate with Captain Media Shield.', 'captain-media-shield' ) }
                    </p>
                </div>

                { metaData.testCompleted && (
                    <div className="capms-mcp-active-badge">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                        </svg>
                        { __( 'Verified Active', 'captain-media-shield' ) }
                    </div>
                ) }
            </div>

            <div className="capms-settings-section-body">
                <div className="capms-mcp-test-grid">
                    <div className="capms-mcp-test-col">
                        <h4 className="capms-mcp-test-title">{ __( '1. Send a test request in your client', 'captain-media-shield' ) }</h4>
                        <p className="capms-mcp-test-desc">
                            { __( 'Copy this prompt into your configured AI client (Claude, Cursor, Antigravity), then paste its response below so we can verify the connection.', 'captain-media-shield' ) }
                        </p>

                        <div className="capms-mcp-code-block capms-mcp-code-block--compact">
                            <div className="capms-mcp-code-header">
                                <span className="capms-mcp-code-tag">{ __( 'Prompt to run in your client', 'captain-media-shield' ) }</span>
                                <button
                                    type="button"
                                    className="capms-mcp-copy-btn"
                                    onClick={ () => copyToClipboard( TEST_PROMPT, __( 'Test prompt copied!', 'captain-media-shield' ) ) }
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                    </svg>
                                    { __( 'Copy test prompt', 'captain-media-shield' ) }
                                </button>
                            </div>
                            <pre className="capms-mcp-code-view">
                                <code>{ TEST_PROMPT }</code>
                            </pre>
                        </div>
                    </div>

                    <div className="capms-mcp-test-col">
                        <h4 className="capms-mcp-test-title">{ __( '2. Paste client response to verify', 'captain-media-shield' ) }</h4>
                        <textarea
                            className="capms-mcp-textarea"
                            rows="4"
                            placeholder={ __( 'Paste the JSON response from your AI client here...', 'captain-media-shield' ) }
                            value={ testResponseInput }
                            onChange={ ( e ) => setTestResponseInput( e.target.value ) }
                        />

                        <div className="capms-mcp-test-actions">
                            <button
                                type="button"
                                className="capms-btn capms-btn--primary"
                                onClick={ handleVerifyResponse }
                                disabled={ verifying || ! testResponseInput.trim() || ! mcpEnabled }
                            >
                                { verifying ? (
                                    <>
                                        <span className="capms-settings-btn-spinner" />
                                        { __( 'Verifying...', 'captain-media-shield' ) }
                                    </>
                                ) : (
                                    __( 'Verify Connection', 'captain-media-shield' )
                                ) }
                            </button>
                        </div>

                        { verifyResult && (
                            <div className={ `capms-settings-feedback ${ verifyResult.success ? 'capms-settings-feedback--success' : 'capms-settings-feedback--error' }` }>
                                <span>{ verifyResult.message }</span>
                            </div>
                        ) }
                    </div>
                </div>
            </div>
        </div>

    </div>
    );
};

export default ConnectTab;
