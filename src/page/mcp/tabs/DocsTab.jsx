import React from 'react';
import { __ } from '@wordpress/i18n';

const DocsTab = ( { copyToClipboard } ) => (
    <div className="capms-settings-sections">

        {/* Overview Box */}
        <div className="capms-settings-section">
            <div className="capms-settings-section-header">
                <div className="capms-settings-section-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                </div>
                <div>
                    <h2 className="capms-settings-section-title">{ __( 'How MCP Works with Captain Media Shield', 'captain-media-shield' ) }</h2>
                    <p className="capms-settings-section-desc">
                        { __( 'Understand how AI assistants interact with your WordPress media system safely through natural language.', 'captain-media-shield' ) }
                    </p>
                </div>
            </div>

            <div className="capms-settings-section-body capms-mcp-guide-body">
                <p>
                    { __( 'Captain Media Shield natively implements the WordPress Abilities API and Model Context Protocol. It exposes tools to diagnose system health, inspect media library savings, scan for unused orphan files, compress media, and clean storage directly from natural language prompts.', 'captain-media-shield' ) }
                </p>
                <p>
                    { __( 'Security is strictly enforced: every operation executes under your administrator WordPress credentials via WordPress Application Passwords. No third-party servers ever read or store your database credentials.', 'captain-media-shield' ) }
                </p>

                <div className="capms-mcp-guide-grid">
                    <div className="capms-mcp-guide-step">
                        <div className="capms-mcp-guide-step-header">
                            <div className="capms-mcp-guide-step-badge">1</div>
                            <h4>{ __( 'Turn on Access', 'captain-media-shield' ) }</h4>
                        </div>
                        <p>{ __( 'Enable agent access in the top bar above. This unlocks the MCP endpoint for your administrator user.', 'captain-media-shield' ) }</p>
                    </div>
                    <div className="capms-mcp-guide-step">
                        <div className="capms-mcp-guide-step-header">
                            <div className="capms-mcp-guide-step-badge">2</div>
                            <h4>{ __( 'Connect Client', 'captain-media-shield' ) }</h4>
                        </div>
                        <p>{ __( 'Select Cursor, Claude Code, Antigravity, Claude Desktop, or Codex. Use the automatic setup prompt or manual config.', 'captain-media-shield' ) }</p>
                    </div>
                    <div className="capms-mcp-guide-step">
                        <div className="capms-mcp-guide-step-header">
                            <div className="capms-mcp-guide-step-badge">3</div>
                            <h4>{ __( 'Manage & Optimize', 'captain-media-shield' ) }</h4>
                        </div>
                        <p>{ __( 'Instruct your AI to diagnose server engines, scan for uncompressed files, convert to WebP/AVIF, or purge orphan attachments.', 'captain-media-shield' ) }</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Example Prompts */}
        <div className="capms-settings-section">
            <div className="capms-settings-section-header">
                <div className="capms-settings-section-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                </div>
                <div>
                    <h2 className="capms-settings-section-title">{ __( 'Example Prompts to Try', 'captain-media-shield' ) }</h2>
                    <p className="capms-settings-section-desc">
                        { __( 'Copy and paste any of these prompts into your connected AI assistant:', 'captain-media-shield' ) }
                    </p>
                </div>
            </div>

            <div className="capms-settings-section-body">
                <div className="capms-mcp-prompts-grid">
                    <div className="capms-mcp-prompt-item">
                        <div className="capms-mcp-prompt-header">
                            <span className="capms-mcp-prompt-tag">{ __( 'Storage Savings', 'captain-media-shield' ) }</span>
                            <button
                                type="button"
                                className="capms-mcp-prompt-copy-btn"
                                onClick={ () => copyToClipboard( 'Show me my total storage savings and how many images are converted to WebP and AVIF.', __( 'Prompt copied!', 'captain-media-shield' ) ) }
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                </svg>
                                { __( 'Copy', 'captain-media-shield' ) }
                            </button>
                        </div>
                        <p className="capms-mcp-prompt-text">
                            "Show me my total storage savings and how many images are converted to WebP and AVIF."
                        </p>
                    </div>

                    <div className="capms-mcp-prompt-item">
                        <div className="capms-mcp-prompt-header">
                            <span className="capms-mcp-prompt-tag">{ __( 'System Health', 'captain-media-shield' ) }</span>
                            <button
                                type="button"
                                className="capms-mcp-prompt-copy-btn"
                                onClick={ () => copyToClipboard( 'Run a diagnosis on Captain Media Shield and check whether FFmpeg, WebP, and AVIF are available on this server.', __( 'Prompt copied!', 'captain-media-shield' ) ) }
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                </svg>
                                { __( 'Copy', 'captain-media-shield' ) }
                            </button>
                        </div>
                        <p className="capms-mcp-prompt-text">
                            "Run a diagnosis on Captain Media Shield and check whether FFmpeg, WebP, and AVIF are available on this server."
                        </p>
                    </div>

                    <div className="capms-mcp-prompt-item">
                        <div className="capms-mcp-prompt-header">
                            <span className="capms-mcp-prompt-tag">{ __( 'Media Cleanup', 'captain-media-shield' ) }</span>
                            <button
                                type="button"
                                className="capms-mcp-prompt-copy-btn"
                                onClick={ () => copyToClipboard( 'Scan my WordPress uploads for unused media attachments and show me potential storage savings.', __( 'Prompt copied!', 'captain-media-shield' ) ) }
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                </svg>
                                { __( 'Copy', 'captain-media-shield' ) }
                            </button>
                        </div>
                        <p className="capms-mcp-prompt-text">
                            "Scan my WordPress uploads for unused media attachments and show me potential storage savings."
                        </p>
                    </div>

                    <div className="capms-mcp-prompt-item">
                        <div className="capms-mcp-prompt-header">
                            <span className="capms-mcp-prompt-tag">{ __( 'Media Optimization', 'captain-media-shield' ) }</span>
                            <button
                                type="button"
                                className="capms-mcp-prompt-copy-btn"
                                onClick={ () => copyToClipboard( 'Optimize media attachments 12, 15, and 18, and convert them to Next-Gen WebP format.', __( 'Prompt copied!', 'captain-media-shield' ) ) }
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                </svg>
                                { __( 'Copy', 'captain-media-shield' ) }
                            </button>
                        </div>
                        <p className="capms-mcp-prompt-text">
                            "Optimize media attachments 12, 15, and 18, and convert them to Next-Gen WebP format."
                        </p>
                    </div>
                </div>
            </div>
        </div>

    </div>
);

export default DocsTab;
