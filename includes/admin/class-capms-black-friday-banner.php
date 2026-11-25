<?php
/**
 * Black Friday Sale Admin Banner for Captain Media Shield.
 *
 * Displays a non-intrusive, custom-designed Black Friday sale banner
 * on targeted admin screens (Plugins, Media, Dashboard) for free users.
 * Automatically deactivates after 3 December 23:59:59.
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/admin
 * @since      1.1.1
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Capms_Black_Friday_Banner' ) ) {

	/**
	 * Class Capms_Black_Friday_Banner
	 */
	class Capms_Black_Friday_Banner {

		/**
		 * Singleton instance.
		 *
		 * @var Capms_Black_Friday_Banner|null
		 */
		private static $instance = null;

		/**
		 * User meta key to remember dismissal.
		 */
		const DISMISS_META_KEY = 'capms_black_friday_2026_dismissed';

		/**
		 * Gumroad purchase URL tagged with Black Friday UTM parameters.
		 */
		const DEAL_URL = 'https://devangvachheta.gumroad.com/l/captain-media-shield-pro?utm_source=black_friday&utm_medium=admin_banner&utm_campaign=black_friday_sale&utm_content=grab_the_deal';

		/**
		 * Gumroad Bundle URL tagged with Black Friday UTM parameters.
		 */
		const BUNDLE_URL = 'https://devangvachheta.gumroad.com/l/captain-plugins-bundle?utm_source=black_friday&utm_medium=admin_banner&utm_campaign=black_friday_sale&utm_content=bundle_deal';

		/**
		 * Initiator.
		 *
		 * @return Capms_Black_Friday_Banner
		 */
		public static function get_instance() {
			if ( null === self::$instance ) {
				self::$instance = new self();
			}
			return self::$instance;
		}

		/**
		 * Constructor.
		 */
		public function __construct() {
			add_action( 'admin_notices', array( $this, 'render_banner' ), 5 );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
			add_action( 'wp_ajax_capms_dismiss_black_friday_banner', array( $this, 'ajax_dismiss' ) );
		}

		/**
		 * Checks whether the Black Friday sale is currently active.
		 * Automatically disables itself after 3 December 23:59:59.
		 *
		 * @return bool
		 */
		public static function is_sale_active() {
			$current_time = time();
			$year         = gmdate( 'Y', $current_time );
			$start_time   = strtotime( $year . '-11-01 00:00:00' );
			$end_time     = strtotime( $year . '-12-03 23:59:59' );

			return ( $current_time >= $start_time && $current_time <= $end_time );
		}

		/**
		 * Determines whether the banner should be rendered on the current screen.
		 *
		 * @return bool
		 */
		private function should_display() {
			// 1. Must be within the active sale window (until 3 Dec).
			if ( ! self::is_sale_active() ) {
				return false;
			}

			// 2. Only for users who can manage options.
			if ( ! is_admin() || ! current_user_can( 'manage_options' ) ) {
				return false;
			}

			// 3. Suppress if Pro is already active.
			if ( class_exists( 'CAPMS_Pro' ) ) {
				return false;
			}

			// 4. Suppress if dismissed by current user.
			$user_id   = get_current_user_id();
			$dismissed = get_user_meta( $user_id, self::DISMISS_META_KEY, true );
			if ( ! empty( $dismissed ) ) {
				return false;
			}

			// 5. Targeted Screens: Plugins screen (plugins.php), Media Library (upload.php),
			// Dashboard (index.php), or Captain Media Shield admin page.
			global $pagenow;
			$allowed_pages = array( 'plugins.php', 'upload.php', 'index.php' );
			if ( isset( $pagenow ) && in_array( $pagenow, $allowed_pages, true ) ) {
				return true;
			}

			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			if ( $screen ) {
				$allowed_screens = array( 'plugins', 'upload', 'dashboard', 'media_page_captain-media-shield' );
				if ( in_array( $screen->base, $allowed_screens, true ) || in_array( $screen->id, $allowed_screens, true ) ) {
					return true;
				}
			}

			return false;
		}

		/**
		 * Enqueues styles and dismiss script only when banner is displayed.
		 *
		 * @return void
		 */
		public function enqueue_assets() {
			if ( ! $this->should_display() ) {
				return;
			}

			$css = <<<'CSS'
.capms-bf-banner-wrap {
	clear: both !important;
	position: relative !important;
	box-sizing: border-box !important;
	margin: 14px 0 18px 0 !important;
	padding: 0 !important;
	border: none !important;
	background: transparent !important;
	box-shadow: none !important;
	width: 100% !important;
	max-width: 100% !important;
}

/* Offset banner on Captain Media Shield dashboard so it never collides with fixed sidebar */
body.media_page_captain-media-shield .capms-bf-banner-wrap {
	margin: 14px 28px 14px calc(225px + 28px) !important;
	width: auto !important;
	max-width: none !important;
	transition: margin-left 0.25s ease;
}
body.media_page_captain-media-shield:has([data-capms-sidebar="collapsed"]) .capms-bf-banner-wrap {
	margin-left: calc(72px + 28px) !important;
}
@media (max-width: 782px) {
	body.media_page_captain-media-shield .capms-bf-banner-wrap {
		margin: 12px 14px !important;
	}
}
.capms-bf-banner {
	position: relative;
	box-sizing: border-box;
	display: block;
	width: 100%;
	padding: 10px 18px;
	background: linear-gradient(135deg, #0b0f19 0%, #111a2e 50%, #0a0f1d 100%);
	border: 1px solid rgba(56, 189, 248, 0.25);
	border-top: 1px solid rgba(56, 189, 248, 0.45);
	border-radius: 6px;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.04);
	overflow: hidden;
	font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
	transition: opacity 0.25s ease, transform 0.25s ease, max-height 0.3s ease, margin 0.3s ease, padding 0.3s ease;
	max-height: 200px;
}
.capms-bf-banner.is-dismissing {
	opacity: 0;
	transform: translateY(-8px);
	max-height: 0;
	padding-top: 0;
	padding-bottom: 0;
	margin: 0;
	pointer-events: none;
}
.capms-bf-banner::before {
	content: "";
	position: absolute;
	top: -60%;
	left: 15%;
	width: 320px;
	height: 120px;
	background: radial-gradient(ellipse at center, rgba(56, 189, 248, 0.16), transparent 70%);
	pointer-events: none;
}
.capms-bf-banner::after {
	content: "";
	position: absolute;
	bottom: -60%;
	right: 20%;
	width: 280px;
	height: 120px;
	background: radial-gradient(ellipse at center, rgba(239, 68, 68, 0.18), transparent 70%);
	pointer-events: none;
}
.capms-bf-content {
	position: relative;
	z-index: 1;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
	flex-wrap: wrap;
}
.capms-bf-brand {
	display: flex;
	align-items: center;
	gap: 11px;
}
.capms-bf-logo {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 34px;
	height: 34px;
	background: rgba(15, 23, 42, 0.9);
	border: 1px solid rgba(56, 189, 248, 0.35);
	border-radius: 6px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
	flex-shrink: 0;
}
.capms-bf-brand-text {
	display: flex;
	flex-direction: column;
	gap: 2px;
}
.capms-bf-brand-name {
	font-size: 14px;
	font-weight: 700;
	color: #ffffff;
	display: flex;
	align-items: center;
	gap: 6px;
	letter-spacing: -0.01em;
	line-height: 1.2;
}
.capms-bf-pro-tag {
	font-size: 9.5px;
	font-weight: 800;
	padding: 1px 5px;
	border-radius: 3px;
	background: linear-gradient(135deg, #0284c7, #2563eb);
	color: #ffffff;
	letter-spacing: 0.04em;
	line-height: 1.3;
}
.capms-bf-tagline {
	font-size: 10px;
	font-weight: 600;
	letter-spacing: 0.08em;
	color: #f87171;
	text-transform: uppercase;
	line-height: 1.2;
}
.capms-bf-deal {
	display: flex;
	align-items: center;
	gap: 14px;
}
.capms-bf-badge {
	display: inline-flex;
	align-items: center;
	gap: 5px;
	padding: 4px 10px;
	background: rgba(220, 38, 38, 0.16);
	border: 1px solid rgba(239, 68, 68, 0.45);
	border-radius: 4px;
	font-size: 11px;
	font-weight: 800;
	letter-spacing: 0.07em;
	color: #fca5a5;
	text-transform: uppercase;
	box-shadow: 0 0 12px rgba(239, 68, 68, 0.2);
	white-space: nowrap;
}
.capms-bf-badge-icon {
	font-size: 11.5px;
}
.capms-bf-discount {
	display: flex;
	align-items: baseline;
	gap: 5px;
	white-space: nowrap;
}
.capms-bf-disc-prefix {
	font-size: 12.5px;
	font-weight: 500;
	color: #94a3b8;
}
.capms-bf-disc-value {
	font-size: 22px;
	font-weight: 900;
	letter-spacing: -0.01em;
	background: linear-gradient(135deg, #ffffff 0%, #fef08a 50%, #facc15 100%);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	filter: drop-shadow(0 2px 8px rgba(250, 204, 21, 0.3));
}
.capms-bf-actions {
	display: flex;
	align-items: center;
	gap: 8px;
	flex-shrink: 0;
	flex-wrap: nowrap;
}
.capms-bf-cta-btn {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 7px 15px;
	background: linear-gradient(135deg, #f43f5e 0%, #e11d48 50%, #be123c 100%);
	color: #ffffff !important;
	text-decoration: none !important;
	font-size: 12px;
	font-weight: 700;
	border-radius: 5px;
	box-shadow: 0 2px 10px rgba(225, 29, 72, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2);
	transition: all 0.2s ease;
	white-space: nowrap;
}
.capms-bf-cta-btn:hover {
	transform: translateY(-1px);
	box-shadow: 0 4px 16px rgba(244, 63, 94, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.3);
	color: #ffffff !important;
}
.capms-bf-bundle-btn {
	display: inline-flex;
	align-items: center;
	gap: 5px;
	padding: 7px 11px;
	background: rgba(250, 204, 21, 0.12);
	border: 1px solid rgba(250, 204, 21, 0.4);
	color: #fef08a !important;
	text-decoration: none !important;
	font-size: 11.5px;
	font-weight: 700;
	border-radius: 5px;
	transition: all 0.2s ease;
	white-space: nowrap;
}
.capms-bf-bundle-btn:hover {
	background: rgba(250, 204, 21, 0.22);
	border-color: rgba(250, 204, 21, 0.7);
	color: #ffffff !important;
	transform: translateY(-1px);
}
.capms-bf-close-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 26px;
	height: 26px;
	padding: 0;
	background: rgba(255, 255, 255, 0.06);
	border: 1px solid rgba(255, 255, 255, 0.12);
	border-radius: 5px;
	color: #94a3b8;
	cursor: pointer;
	transition: all 0.2s ease;
	flex-shrink: 0;
}
.capms-bf-close-btn:hover {
	background: rgba(239, 68, 68, 0.2);
	border-color: rgba(239, 68, 68, 0.4);
	color: #ffffff;
}
@media (max-width: 900px) {
	.capms-bf-content {
		justify-content: center;
		text-align: center;
		gap: 12px;
	}
	.capms-bf-brand {
		justify-content: center;
	}
	.capms-bf-actions {
		width: 100%;
		justify-content: center;
	}
}
CSS;

			wp_register_style( 'capms-black-friday', false, array(), CAPMS_VERSION );
			wp_enqueue_style( 'capms-black-friday' );
			wp_add_inline_style( 'capms-black-friday', $css );

			$js = <<<'JS'
document.addEventListener('DOMContentLoaded', function() {
	var banner = document.getElementById('capms-bf-banner');
	if (!banner) return;

	var closeBtn = document.getElementById('capms-bf-dismiss');
	if (!closeBtn) return;

	closeBtn.addEventListener('click', function(e) {
		e.preventDefault();
		banner.classList.add('is-dismissing');

		var nonce = banner.getAttribute('data-nonce') || '';

		var formData = new FormData();
		formData.append('action', 'capms_dismiss_black_friday_banner');
		formData.append('nonce', nonce);

		fetch(ajaxurl, {
			method: 'POST',
			body: formData,
			credentials: 'same-origin'
		}).then(function() {
			setTimeout(function() {
				var wrap = banner.closest('.capms-bf-banner-wrap');
				if (wrap) {
					wrap.remove();
				} else {
					banner.remove();
				}
			}, 300);
		}).catch(function() {
			setTimeout(function() {
				var wrap = banner.closest('.capms-bf-banner-wrap');
				if (wrap) {
					wrap.remove();
				} else {
					banner.remove();
				}
			}, 300);
		});
	});
});
JS;

			wp_register_script( 'capms-black-friday-js', false, array(), CAPMS_VERSION, true );
			wp_enqueue_script( 'capms-black-friday-js' );
			wp_add_inline_script( 'capms-black-friday-js', $js );
		}

		/**
		 * Render the promotional admin banner.
		 *
		 * @return void
		 */
		public function render_banner() {
			if ( ! $this->should_display() ) {
				return;
			}

			$nonce      = wp_create_nonce( 'capms_bf_nonce' );
			$deal_url   = self::DEAL_URL;
			$bundle_url = self::BUNDLE_URL;
			?>
			<div class="capms-bf-banner-wrap">
				<div class="capms-bf-banner" id="capms-bf-banner" data-nonce="<?php echo esc_attr( $nonce ); ?>">
					<div class="capms-bf-content">
						<!-- Brand Logo & Title -->
						<div class="capms-bf-brand">
							<div class="capms-bf-logo" aria-hidden="true">
								<svg width="24" height="24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
									<path d="M89.5 24.2C84.2 15 76.1 7.8 66.4 3.7 56.8-.4 46.2-1.1 36.1 1.6 26 4.3 17.1 10.3 10.6 18.7 4.1 27.1.4 37.5 0 48.3c-.3 10.8 2.7 21.4 8.6 30.2 5.9 8.9 14.5 15.5 24.3 18.9 9.9 3.4 20.5 3.4 30.4.1 9.9-3.4 18.4-10 24.4-18.8L74.6 69.1c-4 5.9-9.7 10.3-16.3 12.5-6.6 2.3-13.7 2.3-20.3 0-6.6-2.3-12.3-6.7-16.2-12.6-4-5.9-6-13-5.7-20.1.2-7.2 2.7-14.1 7-19.7 4.3-5.6 10.3-9.6 17-11.4 6.7-1.8 13.8-1.3 20.2 1.4 6.4 2.7 11.8 7.5 15.4 13.7L89.5 24.2Z" fill="#38bdf8" />
									<path d="M66 36.5l-16-6-16 6v11c0 10.5 7 19.6 16 22 9-2.4 16-11.5 16-22v-11Z" fill="#38bdf8" />
									<path d="M43.5 49.5l5 5 9-10" stroke="#0f172a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
								</svg>
							</div>
							<div class="capms-bf-brand-text">
								<span class="capms-bf-brand-name">
									Captain Media Shield
									<span class="capms-bf-pro-tag">PRO</span>
								</span>
								<span class="capms-bf-tagline">
									<?php esc_html_e( 'Smart Media Optimizer & Compression', 'captain-media-shield' ); ?>
								</span>
							</div>
						</div>

						<!-- Center Black Friday Offer -->
						<div class="capms-bf-deal">
							<span class="capms-bf-badge">
								<span class="capms-bf-badge-icon">⚡</span>
								<?php esc_html_e( 'Black Friday', 'captain-media-shield' ); ?>
							</span>
							<div class="capms-bf-discount">
								<span class="capms-bf-disc-prefix"><?php esc_html_e( 'Flat', 'captain-media-shield' ); ?></span>
								<span class="capms-bf-disc-value"><?php esc_html_e( '20% OFF', 'captain-media-shield' ); ?></span>
							</div>
						</div>

						<!-- Right CTA & Dismiss -->
						<div class="capms-bf-actions">
							<a href="<?php echo esc_url( $deal_url ); ?>" target="_blank" rel="noopener noreferrer" class="capms-bf-cta-btn">
								<span><?php esc_html_e( 'Grab Deal', 'captain-media-shield' ); ?></span>
								<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<line x1="5" y1="12" x2="19" y2="12"></line>
									<polyline points="12 5 19 12 12 19"></polyline>
								</svg>
							</a>
							<a href="<?php echo esc_url( $bundle_url ); ?>" target="_blank" rel="noopener noreferrer" class="capms-bf-bundle-btn" title="<?php esc_attr_e( 'Get All Captain Plugins Bundle with 20% OFF', 'captain-media-shield' ); ?>">
								<span>📦 <?php esc_html_e( 'Bundle Deal', 'captain-media-shield' ); ?></span>
							</a>
							<button type="button" class="capms-bf-close-btn" id="capms-bf-dismiss" aria-label="<?php esc_attr_e( 'Dismiss Black Friday banner', 'captain-media-shield' ); ?>" title="<?php esc_attr_e( 'Dismiss', 'captain-media-shield' ); ?>">
								<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
									<line x1="1" y1="1" x2="13" y2="13"></line>
									<line x1="13" y1="1" x2="1" y2="13"></line>
								</svg>
							</button>
						</div>
					</div>
				</div>
			</div>
			<?php
		}

		/**
		 * AJAX handler for dismissing the Black Friday banner.
		 *
		 * @return void
		 */
		public function ajax_dismiss() {
			check_ajax_referer( 'capms_bf_nonce', 'nonce' );

			if ( ! current_user_can( 'manage_options' ) ) {
				wp_send_json_error( array( 'message' => 'Permission denied' ), 403 );
			}

			update_user_meta( get_current_user_id(), self::DISMISS_META_KEY, 1 );

			wp_send_json_success( array( 'dismissed' => true ) );
		}
	}
}
