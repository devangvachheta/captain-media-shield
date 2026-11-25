<?php
/**
 * 1-Day In-App Rating Prompt for Captain Media Shield.
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/admin
 * @since      1.0.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Capms_Rating_Prompt' ) ) {

	/**
	 * Class Capms_Rating_Prompt
	 */
	class Capms_Rating_Prompt {

		/**
		 * Singleton instance.
		 *
		 * @var Capms_Rating_Prompt
		 */
		private static $instance = null;

		/**
		 * Initiator.
		 *
		 * @return Capms_Rating_Prompt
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
			add_action( 'admin_init', array( $this, 'check_install_time' ) );
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
			add_action( 'admin_footer', array( $this, 'render_card' ) );
		}

		/**
		 * Ensure installation timestamp is tracked.
		 *
		 * @return void
		 */
		public function check_install_time() {
			$install_time = get_option( 'capms_install_time' );
			if ( ! $install_time ) {
				add_option( 'capms_install_time', time() );
			}
		}

		/**
		 * Check whether the current admin screen belongs to this plugin.
		 *
		 * @return bool
		 */
		private function is_plugin_screen() {
			$page = isset( $_GET['page'] ) ? sanitize_text_field( wp_unslash( $_GET['page'] ) ) : '';
			if ( false !== strpos( $page, 'capms' ) || false !== strpos( $page, 'captain-media-shield' ) || false !== strpos( $page, 'media-shield' ) ) {
				return true;
			}

			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			if ( $screen && ( false !== strpos( $screen->id, 'capms' ) || false !== strpos( $screen->id, 'captain-media-shield' ) || false !== strpos( $screen->id, 'media-shield' ) ) ) {
				return true;
			}

			return false;
		}

		/**
		 * Check whether the rating card should be displayed.
		 *
		 * @return bool
		 */
		public function should_display() {
			if ( ! current_user_can( 'manage_options' ) ) {
				return false;
			}

			if ( isset( $_GET['capms_preview_rating'] ) ) {
				return true;
			}

			// Only show on this plugin's own dashboard / admin screens
			if ( ! $this->is_plugin_screen() ) {
				return false;
			}

			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			if ( $screen && ( $screen->is_block_editor() || 'customize' === $screen->base ) ) {
				return false;
			}

			if ( get_option( 'capms_rating_submitted' ) ) {
				return false;
			}

			if ( get_option( 'capms_rating_dismissed_never' ) ) {
				return false;
			}

			$dismissed_later   = get_option( 'capms_rating_dismissed_later' );
			$dismissed_version = get_option( 'capms_rating_dismissed_version' );
			$current_version   = defined( 'CAPMS_VERSION' ) ? CAPMS_VERSION : '1.0.4';

			if ( $dismissed_later ) {
				$cooldown_passed = ( time() - $dismissed_later ) >= ( 14 * DAY_IN_SECONDS );
				$version_changed = ! empty( $dismissed_version ) && version_compare( $current_version, $dismissed_version, '>' );

				if ( ! $cooldown_passed && ! $version_changed ) {
					return false;
				}
			}

			$install_time = get_option( 'capms_install_time' );
			if ( ! $install_time ) {
				add_option( 'capms_install_time', time() );
				return false;
			}

			if ( ( time() - $install_time ) < DAY_IN_SECONDS ) {
				return false;
			}

			return true;
		}

		/**
		 * Enqueue styles and scripts.
		 *
		 * @return void
		 */
		public function enqueue_assets() {
			if ( ! $this->should_display() ) {
				return;
			}

			$ver = ( defined( 'WP_DEBUG' ) && WP_DEBUG ) ? time() : CAPMS_VERSION;

			wp_enqueue_style(
				'capms-rating-prompt',
				CAPMS_URL . 'assets/css/rating-prompt.css',
				array(),
				$ver
			);

			wp_enqueue_script(
				'capms-rating-prompt',
				CAPMS_URL . 'assets/js/rating-prompt.js',
				array( 'jquery' ),
				$ver,
				true
			);

			wp_localize_script(
				'capms-rating-prompt',
				'capmsRatingData',
				array(
					'ajax_url'  => admin_url( 'admin-ajax.php' ),
					'nonce'     => wp_create_nonce( 'capms_rating_nonce' ),
					'wporg_url' => 'https://wordpress.org/support/plugin/captain-media-shield/reviews/#new-post',
					'i18n'      => array(
						'sending'   => __( 'Sending…', 'captain-media-shield' ),
						'thank_you' => __( 'Thank you! ❤️', 'captain-media-shield' ),
					),
				)
			);
		}

		/**
		 * Render card.
		 *
		 * @return void
		 */
		public function render_card() {
			if ( ! $this->should_display() ) {
				return;
			}

			$admin_email = get_option( 'admin_email' );
			?>
			<div id="capms-rating-card" class="capms-rating-card" role="dialog" aria-labelledby="capms-rate-title" aria-modal="false">
				<button type="button" class="capms-rating-close" id="capms-rate-close" title="<?php esc_attr_e( 'Close', 'captain-media-shield' ); ?>" aria-label="<?php esc_attr_e( 'Close', 'captain-media-shield' ); ?>">&times;</button>

				<div class="capms-rating-body">
					<!-- Step 1: Initial Question & 1-5 Rating -->
					<div class="capms-rating-step capms-rating-step--ask" id="capms-step-ask">
						<div class="capms-rating-header">
							<span class="capms-rating-badge"><?php esc_html_e( 'Feedback', 'captain-media-shield' ); ?></span>
							<h4 class="capms-rating-title" id="capms-rate-title">
								<?php
								/* translators: %s: Plugin name */
								printf( esc_html__( 'How is your experience with %s?', 'captain-media-shield' ), '<strong>Captain Media Shield</strong>' );
								?>
							</h4>
							<p class="capms-rating-sub">
								<?php esc_html_e( 'Your feedback helps us build a better product!', 'captain-media-shield' ); ?>
							</p>
						</div>

						<div class="capms-rating-scale" role="radiogroup" aria-label="<?php esc_attr_e( 'Rate 1 to 5', 'captain-media-shield' ); ?>">
							<?php
							for ( $i = 1; $i <= 5; $i++ ) :
								/* translators: %d: rating score from 1 to 5 */
								$rate_tip = sprintf( __( 'Rate %d of 5', 'captain-media-shield' ), $i );
								?>
								<button type="button" class="capms-scale-btn" data-rating="<?php echo esc_attr( $i ); ?>" title="<?php echo esc_attr( $rate_tip ); ?>">
									<span class="capms-scale-num"><?php echo esc_html( $i ); ?></span>
									<span class="capms-scale-star">★</span>
								</button>
							<?php endfor; ?>
						</div>

						<label class="capms-rating-consent" for="capms-consent-checkbox">
							<input type="checkbox" id="capms-consent-checkbox" />
							<span class="capms-consent-text">
								<?php
								/* translators: %s: admin email */
								printf( esc_html__( 'Allow sharing email (%s) & site URL to follow up on feedback.', 'captain-media-shield' ), esc_html( $admin_email ) );
								?>
							</span>
						</label>

						<div class="capms-rating-footer">
							<button type="button" class="capms-action-link capms-action-later" id="capms-action-later">
								<?php esc_html_e( 'Maybe Later', 'captain-media-shield' ); ?>
							</button>
							<button type="button" class="capms-action-link capms-action-never" id="capms-action-never">
								<?php esc_html_e( "Don't show again", 'captain-media-shield' ); ?>
							</button>
						</div>
					</div>

					<!-- Step 2: High Rating (4 or 5) -->
					<div class="capms-rating-step capms-rating-step--high" id="capms-step-high" style="display:none;">
						<div class="capms-rating-header">
							<span class="capms-rating-badge capms-badge-success"><?php esc_html_e( 'Thank You! 🎉', 'captain-media-shield' ); ?></span>
							<h4 class="capms-rating-title">
								<?php esc_html_e( 'Would you mind helping us with a review?', 'captain-media-shield' ); ?>
							</h4>
							<p class="capms-rating-sub">
								<?php esc_html_e( 'Positive reviews on WordPress.org motivate us and help others discover Captain Media Shield!', 'captain-media-shield' ); ?>
							</p>
						</div>

						<div class="capms-step-actions">
							<a href="https://wordpress.org/support/plugin/captain-media-shield/reviews/#new-post" target="_blank" rel="noopener noreferrer" class="capms-btn-primary" id="capms-btn-wporg">
								<?php esc_html_e( '⭐ Leave a 5-Star Review', 'captain-media-shield' ); ?>
							</a>
							<button type="button" class="capms-btn-secondary" id="capms-btn-high-done">
								<?php esc_html_e( "I've already done it / Done", 'captain-media-shield' ); ?>
							</button>
						</div>
					</div>

					<!-- Step 3: Low Rating (1, 2, or 3) -->
					<div class="capms-rating-step capms-rating-step--low" id="capms-step-low" style="display:none;">
						<div class="capms-rating-header">
							<span class="capms-rating-badge capms-badge-muted"><?php esc_html_e( 'We appreciate it', 'captain-media-shield' ); ?></span>
							<h4 class="capms-rating-title">
								<?php esc_html_e( 'How can we make it better?', 'captain-media-shield' ); ?>
							</h4>
							<p class="capms-rating-sub">
								<?php esc_html_e( 'Tell us what was missing or what we should improve:', 'captain-media-shield' ); ?>
							</p>
						</div>

						<textarea class="capms-rating-textarea" id="capms-feedback-text" rows="3" placeholder="<?php esc_attr_e( 'What went wrong or what feature would help you? (optional)', 'captain-media-shield' ); ?>"></textarea>

						<div class="capms-step-actions">
							<button type="button" class="capms-btn-primary" id="capms-btn-submit-feedback">
								<?php esc_html_e( 'Send Feedback', 'captain-media-shield' ); ?>
							</button>
							<button type="button" class="capms-btn-secondary" id="capms-btn-low-done">
								<?php esc_html_e( 'Close', 'captain-media-shield' ); ?>
							</button>
						</div>
					</div>
				</div>
			</div>
			<?php
		}
	}
}
