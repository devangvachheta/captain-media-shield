<?php
/**
 * Scheduled Seasonal Sale Campaigns (Single Source of Truth).
 *
 * ============================================================================
 * NEXT VERSION RELEASE CHECKLIST (CLEANUP GUIDE)
 * ============================================================================
 * Before releasing a new plugin version:
 * 1. Check `end_date` of each campaign below against today's date.
 * 2. DELETE any campaign whose `end_date` has already passed so expired
 *    promotional code/copy is never left sitting in the plugin.
 * 3. If NO upcoming campaigns remain and none are planned soon:
 *    - Delete folders: `includes/admin/seasonal-sale/` and `src/seasonal-sale/`
 *    - Search the codebase for `[SEASONAL SALE]` and remove those 1-line hooks.
 *
 * ============================================================================
 * HOW TO ADD A FUTURE SALE
 * ============================================================================
 * Add a new entry to the array below following the exact same structure:
 *   'unique-sale-id' => array(
 *       'id'           => 'unique-sale-id',
 *       'name'         => __( 'Sale Full Name', 'captain-media-shield' ),
 *       'short_name'   => __( 'Short Name', 'captain-media-shield' ),
 *       'badge'        => __( 'Sale Badge Label', 'captain-media-shield' ),
 *       'emoji'        => '🎉',
 *       'discount'     => __( '20% OFF', 'captain-media-shield' ),
 *       'discount_pct' => 20,
 *       'coupon_code'  => 'COUPONCODE',
 *       'date_label'   => __( 'MMM DD – MMM DD', 'captain-media-shield' ),
 *       'start_date'   => 'YYYY-MM-DD', // Inclusive, WordPress local timezone
 *       'end_date'     => 'YYYY-MM-DD', // Inclusive, WordPress local timezone
 *       'theme'        => 'green-monday', // Built-in themes: 'green-monday' | 'new-year'
 *       'headline'     => __( '...', 'captain-media-shield' ),
 *       'description'  => __( '...', 'captain-media-shield' ),
 *       'cta_label'    => __( 'Grab 20% Off', 'captain-media-shield' ),
 *       'utm_campaign' => 'utm_slug_here',
 *   ),
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/admin/seasonal-sale
 * @since      1.0.0
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

return array(
	'green-monday-2026' => array(
		'id'                 => 'green-monday-2026',
		'name'               => __( 'Green Monday Sale 2026', 'captain-media-shield' ),
		'short_name'         => __( 'Green Monday', 'captain-media-shield' ),
		'badge'              => __( 'Green Monday Sale', 'captain-media-shield' ),
		'emoji'              => '🌿',
		'discount'           => __( '20% OFF', 'captain-media-shield' ),
		'discount_pct'       => 20,
		'coupon_code'        => 'GREENMONDAY26',
		'bundle_discount'    => __( '50% OFF', 'captain-media-shield' ),
		'bundle_coupon_code' => 'BUNDLE50',
		'bundle_price'       => '$17.50',
		'date_label'         => __( 'Dec 14 – Dec 20', 'captain-media-shield' ),
		'start_date'         => '2026-12-14',
		'end_date'           => '2026-12-20',
		'theme'              => 'green-monday',
		'headline'           => __( 'Green Monday Sale — 20% OFF Pro & 50% OFF 7-Plugin Bundle!', 'captain-media-shield' ),
		'description'        => __( 'Unlock Watermarks, Smart Canvas, AI Background Removal & White Label with 20% off Captain Media Shield Pro, or get all 7 plugins at 50% off ($17.50/yr) in the All-Access Bundle.', 'captain-media-shield' ),
		'cta_label'          => __( 'Grab 20% Off', 'captain-media-shield' ),
		'utm_campaign'       => 'green_monday_2026',
	),
	'new-year-2026'     => array(
		'id'                 => 'new-year-2026',
		'name'               => __( 'Christmas & New Year Sale 2026', 'captain-media-shield' ),
		'short_name'         => __( 'Christmas & New Year', 'captain-media-shield' ),
		'badge'              => __( 'Christmas & New Year Sale', 'captain-media-shield' ),
		'emoji'              => '🎄',
		'discount'           => __( '20% OFF', 'captain-media-shield' ),
		'discount_pct'       => 20,
		'coupon_code'        => 'NEWYEAR27',
		'bundle_discount'    => '',
		'bundle_coupon_code' => '',
		'bundle_price'       => '$20',
		'date_label'         => __( 'Dec 22 – Jan 5, 2027', 'captain-media-shield' ),
		'start_date'         => '2026-12-22',
		'end_date'           => '2027-01-05',
		'theme'              => 'new-year',
		'headline'           => __( 'Christmas & New Year Sale — Flat 20% OFF Captain Media Shield Pro!', 'captain-media-shield' ),
		'description'        => __( 'Ring in 2027 with 20% off Captain Media Shield Pro, or grab all 7 Captain Pro plugins in the All-Access Bundle.', 'captain-media-shield' ),
		'cta_label'          => __( 'Claim 20% Off', 'captain-media-shield' ),
		'utm_campaign'       => 'new_year_2026',
	),
);
