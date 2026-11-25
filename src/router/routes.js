import React from 'react';
import { Navigate } from 'react-router-dom';
import Bulk from '../page/bulk/bulk.jsx';
import Images from '../page/images/images.jsx';
import Videos from '../page/videos/videos.jsx';
import StorageHealth from '../page/storage-health/storage-health.jsx';
import Cleanup from '../page/cleanup/cleanup.jsx';
import Docs from '../page/docs/docs.jsx';
import Settings from '../page/settings/settings.jsx';
import Help from '../page/help/help.jsx';
import OurProducts from '../page/our-products/our-products.jsx';
import WhiteLabelUpsell from '../page/white-label/white_label_upsell.jsx';
import Upgrade from '../page/upgrade/upgrade.jsx';
import Mcp from '../page/mcp/mcp.jsx';
import ProSlot from '../pro/pro-slot.jsx';
import { ProFeatureUpsell } from '../pro/pro-upsell.jsx';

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
    { path: '/pro',           element: <Navigate to="/pro/image-tools" replace /> },
    { path: '/pro/watermark', element: <ProSlot slug="watermark" fallback={ <ProFeatureUpsell featureId="image-tools" initialTool="watermark" /> } initialTool="watermark" /> },
    { path: '/pro/image-tools', element: <ProSlot slug="image-tools" fallback={ <ProFeatureUpsell featureId="image-tools" /> } /> },
    { path: '/pro/canvas',    element: <ProSlot slug="canvas" fallback={ <ProFeatureUpsell featureId="image-tools" initialTool="canvas" /> } initialTool="canvas" /> },
    { path: '/pro/trim',      element: <ProSlot slug="trim" fallback={ <ProFeatureUpsell featureId="image-tools" initialTool="trim" /> } initialTool="trim" /> },
    { path: '/pro/png',       element: <ProSlot slug="png" fallback={ <ProFeatureUpsell featureId="image-tools" initialTool="png" /> } initialTool="png" /> },
    { path: '/pro/ai-bg',     element: <ProSlot slug="ai-bg" fallback={ <ProFeatureUpsell featureId="ai-bg" /> } /> },
    { path: '/settings',      element: <Settings /> },
    { path: '/help',          element: <Help /> },
    { path: '/white-label',   element: <ProSlot slug="white-label" fallback={ <WhiteLabelUpsell /> } /> },
    { path: '/upgrade',       element: <Upgrade /> },
    { path: '/our-products',  element: <OurProducts /> },
    { path: '/docs/*',       element: <Docs /> },
    { path: '*',             element: <Bulk /> },
];

export default routes;
