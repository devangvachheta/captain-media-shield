import React from 'react';
import Bulk from '../page/bulk/bulk.jsx';
import Images from '../page/images/images.jsx';
import Videos from '../page/videos/videos.jsx';
import StorageHealth from '../page/storage-health/storage-health.jsx';
import Cleanup from '../page/cleanup/cleanup.jsx';
import Docs from '../page/docs/docs.jsx';
import Settings from '../page/settings/settings.jsx';
import Help from '../page/help/help.jsx';
import OurProducts from '../page/our-products/our-products.jsx';
import Mcp from '../page/mcp/mcp.jsx';

const routes = [
    { path: '/',             element: <Bulk /> },
    { path: '/bulk',         element: <Bulk /> },
    { path: '/images',       element: <Images /> },
    { path: '/videos',       element: <Videos /> },
    { path: '/storage-health', element: <StorageHealth /> },
    { path: '/backup',       element: <StorageHealth initialTab="backup" /> },
    { path: '/health',       element: <StorageHealth initialTab="health" /> },
    { path: '/storage',      element: <StorageHealth initialTab="storage" /> },
    { path: '/cleanup',      element: <Cleanup /> },
    { path: '/mcp',          element: <Mcp /> },
    { path: '/settings',     element: <Settings /> },
    { path: '/help',         element: <Help /> },
    { path: '/our-products', element: <OurProducts /> },
    { path: '/docs/*',       element: <Docs /> },
    { path: '*',             element: <Bulk /> },
];

export default routes;
