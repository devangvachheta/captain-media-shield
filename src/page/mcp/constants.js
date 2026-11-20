import { __ } from '@wordpress/i18n';

export const CLIENTS = [
    {
        id: 'cursor',
        label: 'Cursor',
        configFormat: 'json',
        configFilePath: '~/.cursor/mcp.json',
        windowsConfigFilePath: '%USERPROFILE%\\.cursor\\mcp.json',
        serializeConfig: ( d ) => JSON.stringify( {
            mcpServers: {
                [ d.serverName ]: {
                    url: d.serverUrl,
                    headers: {
                        Authorization: `Basic ${ d.encodedCredentials }`,
                    },
                },
            },
        }, null, 2 ),
    },
    {
        id: 'claude-code',
        label: 'Claude Code',
        configFormat: 'json',
        configFilePath: '~/.claude.json',
        windowsConfigFilePath: '%USERPROFILE%\\.claude.json',
        serializeConfig: ( d ) => JSON.stringify( {
            mcpServers: {
                [ d.serverName ]: {
                    type: 'http',
                    url: d.serverUrl,
                    headers: {
                        Authorization: `Basic ${ d.encodedCredentials }`,
                    },
                },
            },
        }, null, 2 ),
    },
    {
        id: 'antigravity',
        label: 'Antigravity',
        configFormat: 'json',
        configFilePath: '~/.gemini/config/mcp_config.json',
        windowsConfigFilePath: '%USERPROFILE%\\.gemini\\config\\mcp_config.json',
        serializeConfig: ( d ) => JSON.stringify( {
            mcpServers: {
                [ d.serverName ]: {
                    command: 'npx',
                    args: [
                        '-y',
                        'mcp-remote',
                        d.serverUrl,
                        '--header',
                        `Authorization: Basic ${ d.encodedCredentials }`,
                    ],
                },
            },
        }, null, 2 ),
    },
    {
        id: 'claude-desktop',
        label: 'Claude Desktop',
        configFormat: 'json',
        configFilePath: '~/Library/Application Support/Claude/claude_desktop_config.json',
        windowsConfigFilePath: '%APPDATA%\\Claude\\claude_desktop_config.json',
        serializeConfig: ( d ) => JSON.stringify( {
            mcpServers: {
                [ d.serverName ]: {
                    command: 'npx',
                    args: [
                        '-y',
                        'mcp-remote',
                        d.serverUrl,
                        '--header',
                        `Authorization: Basic ${ d.encodedCredentials }`,
                    ],
                },
            },
        }, null, 2 ),
    },
    {
        id: 'codex',
        label: 'Codex',
        configFormat: 'toml',
        configFilePath: '~/.codex/config.toml',
        windowsConfigFilePath: '%USERPROFILE%\\.codex\\config.toml',
        serializeConfig: ( d ) => {
            const escapedUrl = ( d.serverUrl || '' ).replace( /\\/g, '\\\\' ).replace( /"/g, '\\"' );
            const auth = `Basic ${ d.encodedCredentials }`.replace( /\\/g, '\\\\' ).replace( /"/g, '\\"' );
            return `[mcp_servers.${ d.serverName }]\nurl = "${ escapedUrl }"\n\n[mcp_servers.${ d.serverName }.headers]\nAuthorization = "${ auth }"\n`;
        },
    },
    {
        id: 'other',
        label: 'Other',
        configFormat: 'json',
        configFilePath: '~/mcp-config.json',
        windowsConfigFilePath: '%USERPROFILE%\\mcp-config.json',
        serializeConfig: ( d ) => JSON.stringify( {
            mcpServers: {
                [ d.serverName ]: {
                    type: 'http',
                    url: d.serverUrl,
                    headers: {
                        Authorization: `Basic ${ d.encodedCredentials }`,
                    },
                },
            },
        }, null, 2 ),
    },
];

export const ABILITIES = [
    {
        key: 'diagnose',
        label: __( 'Diagnose System', 'captain-media-shield' ),
        desc: __( 'Inspect GD, Imagick, FFmpeg, Next-Gen WebP/AVIF support, memory limits, and plugin health. Read-only.', 'captain-media-shield' ),
        risk: 'read',
    },
    {
        key: 'get_storage_stats',
        label: __( 'Get Storage Stats', 'captain-media-shield' ),
        desc: __( 'Inspect library media counts, total space savings, and safety backup disk usage. Read-only.', 'captain-media-shield' ),
        risk: 'read',
    },
    {
        key: 'list_media',
        label: __( 'List Media Attachments', 'captain-media-shield' ),
        desc: __( 'Search and inspect media library files, sizes, and WebP/AVIF formats. Read-only.', 'captain-media-shield' ),
        risk: 'read',
    },
    {
        key: 'scan_cleanable_media',
        label: __( 'Scan Cleanable Media', 'captain-media-shield' ),
        desc: __( 'Scan for unused orphan uploads, duplicate images, and leftover thumbnails. Read-only.', 'captain-media-shield' ),
        risk: 'read',
    },
    {
        key: 'optimize_media',
        label: __( 'Optimize Media', 'captain-media-shield' ),
        desc: __( 'Compress image or video attachments and generate Next-Gen WebP and AVIF files.', 'captain-media-shield' ),
        risk: 'write',
    },
    {
        key: 'restore_media',
        label: __( 'Restore Original Media', 'captain-media-shield' ),
        desc: __( 'Restore an optimized image or video back to its original file from safety backup.', 'captain-media-shield' ),
        risk: 'write',
    },
    {
        key: 'clean_media',
        label: __( 'Clean & Purge Media', 'captain-media-shield' ),
        desc: __( 'Permanently delete confirmed orphan files, duplicate images, or leftover thumbnails. Cannot be undone.', 'captain-media-shield' ),
        risk: 'destructive',
    },
];

export const TEST_PROMPT = 'Call the "captain-media-shield/diagnose" ability and return the output.';
