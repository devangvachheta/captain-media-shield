<?php
/**
 * Admin menu + React app assets.
 *
 * @since      0.0.1
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/admin
 */

/**
 * Exit if accessed directly.
 * */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Capms_Menu' ) ) {

	/**
	 * Capms_Menu
	 *
	 * @since 0.0.1
	 */
	class Capms_Menu {

		/**
		 * Member Variable
		 *
		 * @var instance
		 */
		private static $instance;

		/**
		 * Initiator
		 *
		 * @since 0.0.1
		 */
		public static function get_instance() {
			if ( ! isset( self::$instance ) ) {
				self::$instance = new self();
			}
			return self::$instance;
		}

		/**
		 * Define the core functionality of the plugin.
		 *
		 * @since 0.0.1
		 */
		public function __construct() {
			add_action( 'admin_menu', array( $this, 'capms_admin_menu' ) );
			add_action( 'admin_enqueue_scripts', array( $this, 'capms_admin_enqueue_scripts' ), 10, 1 );
			add_action( 'admin_enqueue_scripts', array( $this, 'capms_admin_menu_upgrade_style' ) );
			add_filter( 'plugin_action_links_' . plugin_basename( CAPMS_FILE ), array( $this, 'capms_action_links' ) );
			add_filter( 'plugin_row_meta', array( $this, 'capms_plugin_row_meta' ), 10, 2 );
			add_filter( 'load_script_translation_file', array( $this, 'capms_load_script_translation_file' ), 10, 3 );
		}

		/**
		 * Register the menu.
		 *
		 * @since 0.0.1
		 */
		public function capms_admin_menu() {
			$capability = 'manage_options';

			if ( ! current_user_can( $capability ) ) {
				return;
			}

			// Lives under Media (upload.php). The React app has its own sidebar
			// with every screen, so one entry is enough here.
			$hook_suffix = add_submenu_page(
				'upload.php',
				__( 'Captain Media Shield', 'captain-media-shield' ),
				__( 'Captain Media Shield', 'captain-media-shield' ),
				$capability,
				'captain-media-shield',
				array( $this, 'capms_menu_page_template' )
			);

			// "Upgrade Now" - free version only, hidden the moment Pro is active.
			if ( ! class_exists( 'CAPMS_Pro' ) ) {
				// [SEASONAL SALE] Append compact sale pill (e.g. "20% OFF") when a scheduled sale is active.
				$sale_badge = class_exists( 'Capms_Seasonal_Sale' ) ? Capms_Seasonal_Sale::get_menu_sale_badge() : '';
				add_submenu_page(
					'upload.php',
					__( 'Upgrade Now', 'captain-media-shield' ),
					__( 'Upgrade Now', 'captain-media-shield' ) . ' <span class="capms-menu-crown" aria-hidden="true">&#9813;</span>' . $sale_badge,
					$capability,
					'upload.php?page=captain-media-shield#/upgrade'
				);
			}
		}

		/**
		 * Enqueues styling for the gold "Upgrade Now" submenu item and crown icon.
		 *
		 * @since 1.1.0
		 * @return void
		 */
		public function capms_admin_menu_upgrade_style() {
			if ( class_exists( 'CAPMS_Pro' ) ) {
				return;
			}

			$css = '#adminmenu li#menu-media .capms-menu-crown, #adminmenu a[href*="page=captain-media-shield#/upgrade"] .capms-menu-crown { color: #ffb900; margin-left: 2px; } #adminmenu li#menu-media ul li a[href*="page=captain-media-shield#/upgrade"] { color: #ffb900 !important; font-weight: 600; } #adminmenu li#menu-media ul li a[href*="page=captain-media-shield#/upgrade"]:hover { color: #ffd75e !important; } .capms-menu-sale-badge { display: inline-block; margin-left: 5px; padding: 1px 5px; border-radius: 3px; font-size: 9px; font-weight: 700; line-height: 1.4; letter-spacing: .02em; color: #fff; background: #16a34a; vertical-align: middle; } .capms-menu-sale-badge--new-year { background: #dc2626; }';

			wp_register_style( 'capms-admin-menu-upgrade', false, array(), CAPMS_VERSION );
			wp_enqueue_style( 'capms-admin-menu-upgrade' );
			wp_add_inline_style( 'capms-admin-menu-upgrade', $css );
		}

		/**
		 * Settings and upgrade action links on the Plugins screen.
		 *
		 * @since 0.0.1
		 * @param array $links Links.
		 * @return array
		 */
		public function capms_action_links( $links ) {
			$action_links = array(
				'settings' => sprintf(
					'<a href="%1$s">%2$s</a>',
					esc_url( admin_url( 'upload.php?page=captain-media-shield' ) ),
					esc_html__( 'Settings', 'captain-media-shield' )
				),
			);

			if ( ! class_exists( 'CAPMS_Pro' ) ) {
				$pro_url = 'https://devangvachheta.gumroad.com/l/captain-media-shield-pro?utm_source=plugins_page&utm_medium=action_link&utm_campaign=captain_media_shield_pro&utm_content=action_link_cta';
				$action_links['upgrade'] = sprintf(
					'<a href="%1$s" target="_blank" rel="noopener noreferrer" style="color:#d63638;font-weight:600;">%2$s</a>',
					esc_url( $pro_url ),
					esc_html__( 'Upgrade to Pro', 'captain-media-shield' )
				);
			}

			return array_merge( $action_links, $links );
		}

		/**
		 * Adds row meta links on the Plugins screen (under description).
		 *
		 * @since 1.1.0
		 * @param array  $links Existing row meta links.
		 * @param string $file  Plugin file the row belongs to.
		 * @return array Modified row meta links.
		 */
		public function capms_plugin_row_meta( $links, $file ) {
			if ( plugin_basename( CAPMS_FILE ) !== $file ) {
				return $links;
			}

			$row_meta = array(
				'video_tutorials' => sprintf(
					'<a href="%1$s" target="_blank" rel="noopener noreferrer">%2$s</a>',
					esc_url( 'https://www.youtube.com/@captaininfokit' ),
					esc_html__( 'Video Tutorials', 'captain-media-shield' )
				),
				'community'       => sprintf(
					'<a href="%1$s" target="_blank" rel="noopener noreferrer">%2$s</a>',
					esc_url( 'https://www.facebook.com/captaininfokit/' ),
					esc_html__( 'Join Community', 'captain-media-shield' )
				),
				'request_feature' => sprintf(
					'<a href="%1$s" target="_blank" rel="noopener noreferrer">%2$s</a>',
					esc_url( 'https://discord.gg/wKHDy2pyS6' ),
					esc_html__( 'Request Feature', 'captain-media-shield' )
				),
				'support'         => sprintf(
					'<a href="%1$s" target="_blank" rel="noopener noreferrer">%2$s</a>',
					esc_url( 'https://wordpress.org/support/plugin/captain-media-shield/' ),
					esc_html__( 'Support', 'captain-media-shield' )
				),
			);

			return array_merge( $links, $row_meta );
		}

		/**
		 * React mount point.
		 *
		 * @since 0.0.1
		 */
		public function capms_menu_page_template() {
			echo '<div id="captain-media-shield-app"></div>';
		}

		/**
		 * Enqueue admin assets on the plugin page only.
		 *
		 * @since 0.0.1
		 * @param string $hook Current admin page.
		 * @return void
		 */
		public function capms_admin_enqueue_scripts( $hook ) {
			$theme_css_path = CAPMS_PATH . 'assets/css/capms-theme.css';
			$theme_css_ver  = file_exists( $theme_css_path ) ? filemtime( $theme_css_path ) : CAPMS_VERSION;
			wp_register_style( 'capms-theme', CAPMS_URL . 'assets/css/capms-theme.css', array(), $theme_css_ver );

			if ( 'media_page_captain-media-shield' !== $hook ) {
				return;
			}

			$asset_file = CAPMS_PATH . 'build/index.asset.php';
			$asset      = file_exists( $asset_file ) ? include $asset_file : array(
				'dependencies' => array( 'wp-i18n', 'wp-element' ),
				'version'      => CAPMS_VERSION,
			);

			// Backward compatibility: ensure react-jsx-runtime exists on WordPress < 6.6
			if ( ! wp_script_is( 'react-jsx-runtime', 'registered' ) ) {
				wp_register_script( 'react-jsx-runtime', false, array( 'react' ), CAPMS_VERSION, true );
				wp_add_inline_script(
					'react-jsx-runtime',
					'window.ReactJSXRuntime = window.ReactJSXRuntime || (window.React ? { jsx: window.React.createElement, jsxs: window.React.createElement, Fragment: window.React.Fragment } : {});'
				);
			}

			$build_css_path = CAPMS_PATH . 'build/index.css';
			$build_js_path  = CAPMS_PATH . 'build/index.js';
			$build_css_ver  = file_exists( $build_css_path ) ? filemtime( $build_css_path ) : CAPMS_VERSION;
			$build_js_ver   = file_exists( $build_js_path ) ? filemtime( $build_js_path ) : CAPMS_VERSION;

			wp_enqueue_style( 'capms-admin-app', CAPMS_URL . 'build/index.css', array( 'capms-theme' ), $build_css_ver );
			wp_style_add_data( 'capms-admin-app', 'rtl', 'replace' );

			wp_add_inline_style(
				'capms-admin-app',
				'body.media_page_captain-media-shield #wpbody-content > .notice,
				body.media_page_captain-media-shield #wpbody-content > .notice-warning,
				body.media_page_captain-media-shield #wpbody-content > .notice-error,
				body.media_page_captain-media-shield #wpbody-content > .notice-info,
				body.media_page_captain-media-shield #wpbody-content > .notice-success,
				body.media_page_captain-media-shield #wpbody-content > .update-nag,
				body.media_page_captain-media-shield #wpbody-content > div.error,
				body.media_page_captain-media-shield #wpbody-content > div.updated,
				body.media_page_captain-media-shield #wpbody-content > .is-dismissible,
				body.media_page_captain-media-shield #wpbody-content > * > .notice,
				body.media_page_captain-media-shield #wpbody-content > * > .update-nag,
				body.media_page_captain-media-shield #wpbody-content > * > div.error,
				body.media_page_captain-media-shield #wpbody-content > * > div.updated,
				body.media_page_captain-media-shield #wpbody-content > * > .is-dismissible,
				body.media_page_captain-media-shield .notice:not(.capms-notice),
				body.media_page_captain-media-shield .update-nag,
				body.media_page_captain-media-shield div.error:not(.capms-notice),
				body.media_page_captain-media-shield div.updated:not(.capms-notice),
				body.media_page_captain-media-shield #wpbody-content > div[class*="notice"],
				body.media_page_captain-media-shield #wpbody-content > div[class*="e-notice"],
				body.media_page_captain-media-shield .e-notice,
				body.media_page_captain-media-shield .elementor-message {
					display: none !important;
				}'
			);

			wp_enqueue_script( 'capms-admin-app', CAPMS_URL . 'build/index.js', $asset['dependencies'], $build_js_ver, true );
			wp_set_script_translations( 'capms-admin-app', 'captain-media-shield', CAPMS_PATH . 'languages' );

			// Seasonal Christmas snow effect (auto-hides after 2027-01-05; standalone file).
			$snow_js_path        = CAPMS_PATH . 'assets/js/christmas-snow.js';
			$snow_js_ver         = file_exists( $snow_js_path ) ? filemtime( $snow_js_path ) : CAPMS_VERSION;
			$capms_snow_disabled = (bool) Capms_Settings::get( 'disable_christmas_snow', false );
			$snow_today          = current_time( 'Y-m-d' );
			if ( ! $capms_snow_disabled && $snow_today >= '2026-12-01' && $snow_today <= '2027-01-05' ) {
				wp_enqueue_script( 'capms-christmas-snow', CAPMS_URL . 'assets/js/christmas-snow.js', array(), $snow_js_ver, true );
			}

			$current_user_id = get_current_user_id();
			$current_user    = wp_get_current_user();
			$user_email      = ( $current_user && $current_user->exists() ) ? $current_user->user_email : get_option( 'admin_email' );
			$show_onboarding = ! get_user_meta( $current_user_id, 'capms_onboarding_dismissed', true );

			wp_localize_script(
				'capms-admin-app',
				'capms_data',
				array(
					'ajax_url'            => admin_url( 'admin-ajax.php' ),
					'capms_nonce'         => wp_create_nonce( 'capms_nonce' ),
					'home_url'            => esc_url( home_url( '/' ) ),
					'media_url'           => esc_url( admin_url( 'upload.php?mode=list' ) ),
					'capms_version'       => CAPMS_VERSION,
					'snow_ver'            => $snow_js_ver,
					'api_version'         => defined( 'CAPMS_API_VERSION' ) ? CAPMS_API_VERSION : 2,
					'plugin_url'          => CAPMS_URL,
					'wp_version'          => get_bloginfo( 'version' ),
					'user_email'          => sanitize_email( $user_email ),
					'show_onboarding'     => $show_onboarding,
					'capms_api_base'      => defined( 'CAPMS_API_BASE' ) ? trailingslashit( CAPMS_API_BASE ) : '',
					'backup_dir'          => 'wp-content/uploads/' . CAPMS_BACKUP_DIR_NAME . '/',
					'rest_url'            => rest_url(),
					'site_name'           => get_bloginfo( 'name' ),
					'server_url'          => rest_url( 'captain-media-shield/v1/mcp/' ),
					'server_name'         => ( sanitize_title( get_bloginfo( 'name' ) ) ? sanitize_title( get_bloginfo( 'name' ) ) . '-captain-media-shield' : 'captain-media-shield' ),
					'current_user_login'  => ( is_user_logged_in() && wp_get_current_user() ) ? wp_get_current_user()->user_login : 'admin',
					'abilities_supported' => class_exists( 'WP_Ability' ),
					'has_elementor_mcp'   => class_exists( 'Elementor\MCP\Composer\Mcp\Registry' ),
					'mcp_adapter_active'  => class_exists( 'WP\MCP\Core\McpAdapter' ) || class_exists( 'Easy_MCP_AI' ) || defined( 'EASY_MCP_AI_VERSION' ),
					'is_pro_active'       => class_exists( 'CAPMS_Pro' ),
					'capms_wl'            => class_exists( 'Capms_Pro_White_Label' ) ? Capms_Pro_White_Label::get_settings() : array(),
					'pro_upgrade_url'     => 'https://devangvachheta.gumroad.com/l/captain-media-shield-pro?utm_campaign=captain_media_shield_pro&utm_content=pricing_table_cta&utm_medium=pricing&utm_source=pricing&utm_term=pricing_table',
					// [SEASONAL SALE] Remove when deleting `includes/admin/seasonal-sale/`.
					'active_sale'         => class_exists( 'Capms_Seasonal_Sale' ) ? Capms_Seasonal_Sale::get_active_sale_for_js() : null,
				)
			);
		}

		/**
		 * Fallback loader for script translations with strict exact handle match only.
		 *
		 * @since 1.0.3
		 * @param string|false $file   Path to the translation file or false.
		 * @param string       $handle Script handle.
		 * @param string       $domain Text domain.
		 * @return string|false
		 */
		public function capms_load_script_translation_file( $file, $handle, $domain ) {
			if ( 'captain-media-shield' !== $domain ) {
				return $file;
			}

			if ( $file && file_exists( $file ) ) {
				return $file;
			}

			// Strictly check exact handle file: languages/captain-media-shield-{locale}-{handle}.json
			// No arbitrary glob fallback to prevent loading unrelated handle translations.
			$locale     = determine_locale();
			$lang_dir   = trailingslashit( CAPMS_PATH ) . 'languages/';
			$exact_file = $lang_dir . $domain . '-' . $locale . '-' . $handle . '.json';

			if ( file_exists( $exact_file ) ) {
				return $exact_file;
			}

			return $file;
		}
	}

	Capms_Menu::get_instance();
}
