import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { __ } from '@wordpress/i18n';
import { PageHeader } from '../../components/ui.jsx';
import { CLIENTS, ABILITIES, TEST_PROMPT } from './constants.js';
import ConnectTab from './tabs/ConnectTab.jsx';
import AbilitiesTab from './tabs/AbilitiesTab.jsx';
import DocsTab from './tabs/DocsTab.jsx';
import './mcp.scss';

const Mcp = () => {
    const abilitiesSupported = typeof capms_data !== 'undefined' && !! capms_data.abilities_supported;
    const adapterActive      = typeof capms_data !== 'undefined' && !! capms_data.mcp_adapter_active;
    const hasElementorMcp    = typeof capms_data !== 'undefined' && !! capms_data.has_elementor_mcp;

    const [ activeTab, setActiveTab ]           = useState( 'connect' ); // 'connect' | 'abilities' | 'docs'
    const [ selectedClient, setSelectedClient ] = useState( 'cursor' );
    const [ connectMode, setConnectMode ]       = useState( 'auto' ); // 'auto' | 'manual'

    const [ mcpEnabled, setMcpEnabled ] = useState( false );
    const [ flags, setFlags ]           = useState( {} );
    const [ loaded, setLoaded ]         = useState( false );
    const [ savingKey, setSavingKey ]   = useState( '' );

    const [ metaData, setMetaData ] = useState( {
        siteName: typeof capms_data !== 'undefined' ? ( capms_data.site_name || 'WordPress' ) : 'WordPress',
        serverUrl: typeof capms_data !== 'undefined' ? ( capms_data.server_url || capms_data.rest_url || '' ) : '',
        serverName: typeof capms_data !== 'undefined' ? ( capms_data.server_name || 'captain-media-shield' ) : 'captain-media-shield',
        username: typeof capms_data !== 'undefined' ? ( capms_data.current_user_login || 'admin' ) : 'admin',
        canGenerateApplicationPassword: true,
        applicationPasswordWarning: null,
        testCompleted: null,
    } );

    const [ credentialsMap, setCredentialsMap ]         = useState( {} );
    const [ generating, setGenerating ]                 = useState( false );
    const [ genError, setGenError ]                     = useState( '' );
    const [ userConsentChecked, setUserConsentChecked ] = useState( false );

    const [ testResponseInput, setTestResponseInput ] = useState( '' );
    const [ verifying, setVerifying ]                 = useState( false );
    const [ verifyResult, setVerifyResult ]           = useState( null );
    const [ copyToast, setCopyToast ]                 = useState( '' );

    const masterSwitchRef = useRef( null );
    const [ masterPinged, setMasterPinged ] = useState( false );

    const activeClientDef = useMemo(
        () => CLIENTS.find( ( c ) => c.id === selectedClient ) || CLIENTS[ 0 ],
        [ selectedClient ]
    );

    const currentCreds = credentialsMap[ selectedClient ] || null;

    // Load initial settings
    const loadSettings = useCallback( () => {
        const formData = new FormData();
        formData.append( 'action', 'capms_dashboard_ajax_call' );
        formData.append( 'nonce', capms_data.capms_nonce );
        formData.append( 'type', 'get_mcp_settings' );

        fetch( capms_data.ajax_url, { method: 'POST', body: formData } )
            .then( ( r ) => r.json() )
            .then( ( res ) => {
                if ( res.success && res.data ) {
                    const d  = res.data;
                    const st = d.settings || {};
                    setMcpEnabled( st.mcp_enabled === 'true' );

                    const next = {};
                    ABILITIES.forEach( ( a ) => {
                        const raw = st[ 'mcp_ability_' + a.key ];
                        next[ a.key ] = a.risk === 'read'
                            ? ( raw === undefined || raw !== 'false' )
                            : raw === 'true';
                    } );
                    setFlags( next );

                    setMetaData( ( prev ) => ( {
                        ...prev,
                        siteName: d.site_name || prev.siteName,
                        serverUrl: d.server_url || prev.serverUrl,
                        serverName: d.server_name || prev.serverName,
                        username: d.current_user_login || prev.username,
                        canGenerateApplicationPassword: d.can_generate_application_password,
                        applicationPasswordWarning: d.application_password_warning,
                        testCompleted: d.test_completed,
                    } ) );
                }
                setLoaded( true );
            } )
            .catch( () => setLoaded( true ) );
    }, [] );

    useEffect( () => {
        loadSettings();
    }, [ loadSettings ] );

    const showCopyFeedback = ( label ) => {
        setCopyToast( label );
        setTimeout( () => setCopyToast( '' ), 2800 );
    };

    const copyToClipboard = ( text, label = __( 'Copied to clipboard!', 'captain-media-shield' ) ) => {
        if ( navigator?.clipboard ) {
            navigator.clipboard.writeText( text );
            showCopyFeedback( label );
        }
    };

    const ping = ( msg ) => {
        setMasterPinged( true );
        if ( masterSwitchRef.current ) {
            masterSwitchRef.current.scrollIntoView( { behavior: 'smooth', block: 'nearest' } );
        }
        showCopyFeedback( msg || __( 'Turn on Agent Access first', 'captain-media-shield' ) );
        setTimeout( () => setMasterPinged( false ), 3600 );
    };

    // Toggle master switch
    const handleMasterToggle = async () => {
        const nextVal = ! mcpEnabled;
        setSavingKey( 'mcp_enabled' );

        try {
            const formData = new FormData();
            formData.append( 'action', 'capms_dashboard_ajax_call' );
            formData.append( 'nonce', capms_data.capms_nonce );
            formData.append( 'type', 'set_mcp_setting' );
            formData.append( 'key', 'mcp_enabled' );
            formData.append( 'value', nextVal ? 'true' : 'false' );

            await fetch( capms_data.ajax_url, { method: 'POST', body: formData } );
            setMcpEnabled( nextVal );
            showCopyFeedback( nextVal ? __( 'Agent access enabled!', 'captain-media-shield' ) : __( 'Agent access disabled.', 'captain-media-shield' ) );
        } catch ( e ) {
            // silent fail
        } finally {
            setSavingKey( '' );
        }
    };

    // Toggle single ability
    const handleAbilityToggle = async ( abilityKey ) => {
        if ( ! mcpEnabled ) {
            ping( __( 'Turn on Agent Access first to configure individual abilities', 'captain-media-shield' ) );
            return;
        }

        const currentVal = !! flags[ abilityKey ];
        const nextVal    = ! currentVal;
        setSavingKey( abilityKey );

        try {
            const formData = new FormData();
            formData.append( 'action', 'capms_dashboard_ajax_call' );
            formData.append( 'nonce', capms_data.capms_nonce );
            formData.append( 'type', 'set_mcp_setting' );
            formData.append( 'key', 'mcp_ability_' + abilityKey );
            formData.append( 'value', nextVal ? 'true' : 'false' );

            await fetch( capms_data.ajax_url, { method: 'POST', body: formData } );
            setFlags( ( prev ) => ( { ...prev, [ abilityKey ]: nextVal } ) );
            showCopyFeedback( __( 'Ability settings updated.', 'captain-media-shield' ) );
        } catch ( e ) {
            // silent
        } finally {
            setSavingKey( '' );
        }
    };

    // Generate credentials via AJAX
    const generateCredentials = async () => {
        if ( currentCreds ) {
            return currentCreds;
        }
        setGenerating( true );
        setGenError( '' );
        try {
            const formData = new FormData();
            formData.append( 'action', 'capms_dashboard_ajax_call' );
            formData.append( 'nonce', capms_data.capms_nonce );
            formData.append( 'type', 'generate_mcp_credentials' );
            formData.append( 'client', selectedClient );

            const res = await fetch( capms_data.ajax_url, { method: 'POST', body: formData } );
            const json = await res.json();
            if ( ! json.success || ! json.data ) {
                throw new Error( json.message || __( 'Failed to generate application password.', 'captain-media-shield' ) );
            }
            const data = json.data;
            setCredentialsMap( ( prev ) => ( { ...prev, [ selectedClient ]: data } ) );
            showCopyFeedback( __( 'Application password generated!', 'captain-media-shield' ) );
            return data;
        } catch ( err ) {
            setGenError( err.message || __( 'Unable to generate credentials. Please check permissions.', 'captain-media-shield' ) );
            throw err;
        } finally {
            setGenerating( false );
        }
    };

    // Format auto setup prompt
    const buildSetupPrompt = useCallback( ( creds, clientDef ) => {
        if ( ! creds ) return '';
        const isToml = clientDef.configFormat === 'toml';
        const clientConfig = clientDef.serializeConfig( creds );
        const placement = isToml
            ? 'Add this MCP server configuration:'
            : 'Add this MCP server configuration to the mcpServers block:';

        return `I want to connect this WordPress site as an MCP server to my AI assistant for media optimization and storage management.

Connection details:
- Server URL: ${ creds.serverUrl }
- Username: ${ creds.username }
- Application password: ${ creds.password }
- Server name to use in the config: ${ creds.serverName }

Please:
1. Open or create the config file at: ${ clientDef.configFilePath } (for Linux/macOS) or ${ clientDef.windowsConfigFilePath } (for Windows)
2. ${ placement }

\`\`\`${ clientDef.configFormat }
${ clientConfig }
\`\`\`

3. Save the file
4. Restart ${ clientDef.label } if needed`;
    }, [] );

    const handleGenerateOrCopyPrompt = async () => {
        try {
            let creds = currentCreds;
            if ( ! creds ) {
                creds = await generateCredentials();
            }
            const promptText = buildSetupPrompt( creds, activeClientDef );
            copyToClipboard( promptText, __( 'Setup prompt copied to clipboard!', 'captain-media-shield' ) );
        } catch ( e ) {
            // handled
        }
    };

    const handleGenerateAndCopyConfig = async () => {
        try {
            let creds = currentCreds;
            if ( ! creds ) {
                creds = await generateCredentials();
            }
            const configText = activeClientDef.serializeConfig( creds );
            copyToClipboard(
                configText,
                activeClientDef.configFormat === 'toml'
                    ? __( 'TOML configuration copied to clipboard!', 'captain-media-shield' )
                    : __( 'JSON configuration copied to clipboard!', 'captain-media-shield' )
            );
        } catch ( e ) {
            // handled
        }
    };

    // Verify test response
    const handleVerifyResponse = async () => {
        if ( ! testResponseInput.trim() ) {
            setVerifyResult( {
                success: false,
                message: __( 'Please paste the JSON response from your client.', 'captain-media-shield' ),
            } );
            return;
        }

        setVerifying( true );
        setVerifyResult( null );

        try {
            const formData = new FormData();
            formData.append( 'action', 'capms_dashboard_ajax_call' );
            formData.append( 'nonce', capms_data.capms_nonce );
            formData.append( 'type', 'validate_mcp_response' );
            formData.append( 'response', testResponseInput );

            const res  = await fetch( capms_data.ajax_url, { method: 'POST', body: formData } );
            const json = await res.json();

            if ( json.success ) {
                setVerifyResult( {
                    success: true,
                    message: __( 'Connection verified successfully! Your AI client is connected and ready to optimize media and manage storage.', 'captain-media-shield' ),
                } );
                setMetaData( ( prev ) => ( { ...prev, testCompleted: json.data || { completed: true } } ) );
            } else {
                setVerifyResult( {
                    success: false,
                    message: json.message || __( 'Could not verify response. Please check that the output is valid JSON from the diagnose ability.', 'captain-media-shield' ),
                } );
            }
        } catch ( err ) {
            setVerifyResult( {
                success: false,
                message: __( 'An error occurred during verification. Please try again.', 'captain-media-shield' ),
            } );
        } finally {
            setVerifying( false );
        }
    };

    return (
        <div className="capms-settings-wrapper capms-mcp-container">

            {/* ── Top Floating Toast ── */}
            { copyToast && (
                <div className="capms-mcp-toast" role="alert">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                    </svg>
                    <span>{ copyToast }</span>
                </div>
            ) }

            {/* ── Sticky Top Bar: Tabs + Agent Access Switch ── */}
            <div className="capms-mcp-sticky-bar">
                <div className="capms-settings-tabs">
                    <button
                        type="button"
                        className={ `capms-settings-tab ${ activeTab === 'connect' ? 'active' : '' }` }
                        onClick={ () => setActiveTab( 'connect' ) }
                    >
                        <svg className="capms-settings-tab-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                        </svg>
                        { __( 'Connect AI Client', 'captain-media-shield' ) }
                    </button>
                    <button
                        type="button"
                        className={ `capms-settings-tab ${ activeTab === 'abilities' ? 'active' : '' }` }
                        onClick={ () => setActiveTab( 'abilities' ) }
                    >
                        <svg className="capms-settings-tab-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                            <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                        </svg>
                        { __( 'Abilities & Permissions', 'captain-media-shield' ) }
                    </button>
                    <button
                        type="button"
                        className={ `capms-settings-tab ${ activeTab === 'docs' ? 'active' : '' }` }
                        onClick={ () => setActiveTab( 'docs' ) }
                    >
                        <svg className="capms-settings-tab-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                        </svg>
                        { __( 'Documentation & Guide', 'captain-media-shield' ) }
                    </button>
                </div>

                {/* Clean Light Agent Access Switch */}
                <div className={ `capms-mcp-light-toggle ${ masterPinged ? 'capms-mcp-light-toggle--pinged' : '' }` }>
                    <span className="capms-mcp-light-toggle__label">{ __( 'Agent Access', 'captain-media-shield' ) }</span>
                    <button
                        ref={ masterSwitchRef }
                        type="button"
                        className={ `capms-switcher ${ mcpEnabled ? 'capms-switcher--on' : '' }${ masterPinged ? ' capms-switcher--pinged' : '' }` }
                        onClick={ handleMasterToggle }
                        aria-pressed={ mcpEnabled }
                        disabled={ ! loaded || savingKey === 'mcp_enabled' }
                        title={ mcpEnabled ? __( 'Click to disable Agent Access', 'captain-media-shield' ) : __( 'Click to enable Agent Access', 'captain-media-shield' ) }
                    >
                        <span className="capms-switcher-thumb" />
                    </button>
                </div>
            </div>

            <div className="capms-mcp-content">

            {/* ── Status Banners ── */}
            { ! abilitiesSupported && ! adapterActive && (
                <div className="capms-ai-banner capms-ai-banner--warn">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
                        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <strong>{ __( 'Requires WordPress 6.9 or newer (or MCP adapter plugin).', 'captain-media-shield' ) }</strong>
                        <p>{ __( 'WordPress core Abilities API is introduced in WP 6.9. On earlier versions, install the free WordPress MCP bridge plugin.', 'captain-media-shield' ) }</p>
                    </div>
                </div>
            ) }

            { ! metaData.canGenerateApplicationPassword && metaData.applicationPasswordWarning && (
                <div className="capms-ai-banner capms-ai-banner--warn">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="20" height="20">
                        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <strong>{ __( 'Application Passwords Notice', 'captain-media-shield' ) }</strong>
                        <p>{ metaData.applicationPasswordWarning }</p>
                    </div>
                </div>
            ) }

            {/* TAB 1: CONNECT AI CLIENT */}
            { activeTab === 'connect' && (
                <ConnectTab
                    mcpEnabled={ mcpEnabled }
                    selectedClient={ selectedClient }
                    setSelectedClient={ setSelectedClient }
                    setGenError={ setGenError }
                    connectMode={ connectMode }
                    setConnectMode={ setConnectMode }
                    activeClientDef={ activeClientDef }
                    currentCreds={ currentCreds }
                    userConsentChecked={ userConsentChecked }
                    setUserConsentChecked={ setUserConsentChecked }
                    genError={ genError }
                    generating={ generating }
                    handleGenerateOrCopyPrompt={ handleGenerateOrCopyPrompt }
                    copyToClipboard={ copyToClipboard }
                    buildSetupPrompt={ buildSetupPrompt }
                    handleGenerateAndCopyConfig={ handleGenerateAndCopyConfig }
                    testResponseInput={ testResponseInput }
                    setTestResponseInput={ setTestResponseInput }
                    handleVerifyResponse={ handleVerifyResponse }
                    verifying={ verifying }
                    metaData={ metaData }
                    verifyResult={ verifyResult }
                    ping={ ping }
                />
            ) }

            {/* TAB 2: ABILITIES & PERMISSIONS */}
            { activeTab === 'abilities' && (
                <AbilitiesTab
                    flags={ flags }
                    mcpEnabled={ mcpEnabled }
                    loaded={ loaded }
                    savingKey={ savingKey }
                    handleAbilityToggle={ handleAbilityToggle }
                    ping={ ping }
                />
            ) }

            {/* TAB 3: DOCUMENTATION & GUIDE */}
            { activeTab === 'docs' && (
                <DocsTab copyToClipboard={ copyToClipboard } />
            ) }
            </div>
        </div>
    );
};

export default Mcp;
