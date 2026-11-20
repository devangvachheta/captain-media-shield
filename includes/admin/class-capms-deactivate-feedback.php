<?php
/**
 * Deactivation Feedback Modal Handler for Captain Media Shield
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/admin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Capms_Deactivate_Feedback' ) ) {

	/**
	 * Capms_Deactivate_Feedback
	 */
	class Capms_Deactivate_Feedback {

		/**
		 * Singleton instance.
		 *
		 * @var Capms_Deactivate_Feedback
		 */
		private static $instance;

		/**
		 * Initiator.
		 *
		 * @return Capms_Deactivate_Feedback
		 */
		public static function get_instance() {
			if ( ! isset( self::$instance ) ) {
				self::$instance = new self();
			}
			return self::$instance;
		}

		/**
		 * Constructor.
		 */
		public function __construct() {
			add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
			add_action( 'admin_footer', array( $this, 'render_modal' ) );
		}

		/**
		 * Enqueue assets on plugins.php screen only.
		 *
		 * @param string $hook
		 */
		public function enqueue_assets( $hook ) {
			if ( 'plugins.php' !== $hook ) {
				return;
			}

			wp_enqueue_style(
				'capms-deactivate-feedback',
				CAPMS_URL . 'assets/css/deactivate-feedback.css',
				array(),
				CAPMS_VERSION
			);

			wp_enqueue_script(
				'capms-deactivate-feedback',
				CAPMS_URL . 'assets/js/deactivate-feedback.js',
				array( 'jquery' ),
				CAPMS_VERSION,
				true
			);

			wp_localize_script(
				'capms-deactivate-feedback',
				'capmsDeactivate',
				array(
					'ajax_url' => admin_url( 'admin-ajax.php' ),
					'nonce'    => wp_create_nonce( 'capms_deactivate_nonce' ),
				)
			);
		}

		/**
		 * Render modal HTML in admin footer.
		 */
		public function render_modal() {
			$screen = get_current_screen();

			if ( ! $screen || 'plugins' !== $screen->id ) {
				return;
			}
			?>
			<div id="capms-deactivate-overlay" style="display:none;" aria-hidden="true">
				<div id="capms-deactivate-modal" role="dialog" aria-modal="true" aria-labelledby="capms-modal-title">

					<!-- Header -->
					<div class="capms-modal-header">
						<span class="capms-modal-title" id="capms-modal-title"><?php esc_html_e( 'Quick Feedback', 'captain-media-shield' ); ?></span>
						<button type="button" class="capms-modal-close" id="capms-modal-close" aria-label="<?php esc_attr_e( 'Close', 'captain-media-shield' ); ?>">&times;</button>
					</div>

					<!-- Body -->
					<div class="capms-modal-body">
						<p class="capms-modal-subtitle">
							<?php esc_html_e( 'If you have a moment, please share why you are deactivating', 'captain-media-shield' ); ?>
							<strong><?php esc_html_e( 'Captain Media Shield', 'captain-media-shield' ); ?></strong>:
						</p>

						<!-- Professional Thumbs Row -->
						<div class="capms-thumb-grid">
							<button type="button" class="capms-thumb-card capms-thumb-active" id="capms-thumb-like" data-val="like">
								<svg class="capms-thumb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
									<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
								</svg>
								<span class="capms-thumb-text"><?php esc_html_e( 'Like it', 'captain-media-shield' ); ?></span>
							</button>

							<button type="button" class="capms-thumb-card" id="capms-thumb-notlike" data-val="notlike">
								<svg class="capms-thumb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
									<path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"></path>
								</svg>
								<span class="capms-thumb-text"><?php esc_html_e( 'Not Like it', 'captain-media-shield' ); ?></span>
							</button>
						</div>

						<!-- Like it View -->
						<div id="capms-like-view" class="capms-view-section">
							<textarea
								id="capms-like-message"
								class="capms-textarea"
								rows="3"
								placeholder="<?php esc_attr_e( 'Want to share anything else? (optional)', 'captain-media-shield' ); ?>"
							></textarea>
						</div>

						<!-- Not Like it View: Sleek Reasons -->
						<div id="capms-reason-view" class="capms-view-section" style="display:none;">
							<div class="capms-reason-list" role="radiogroup">
								<label class="capms-reason-item">
									<input type="radio" name="capms_reason" value="missing_features" />
									<span class="capms-radio-mark"></span>
									<span class="capms-reason-label"><?php esc_html_e( 'Missing features / format support I need', 'captain-media-shield' ); ?></span>
								</label>

								<label class="capms-reason-item">
									<input type="radio" name="capms_reason" value="found_better" />
									<span class="capms-radio-mark"></span>
									<span class="capms-reason-label"><?php esc_html_e( 'I found a better image/video optimizer', 'captain-media-shield' ); ?></span>
								</label>

								<label class="capms-reason-item">
									<input type="radio" name="capms_reason" value="could_not_work" />
									<span class="capms-radio-mark"></span>
									<span class="capms-reason-label"><?php esc_html_e( 'Optimization was failing or taking too long', 'captain-media-shield' ); ?></span>
								</label>

								<label class="capms-reason-item">
									<input type="radio" name="capms_reason" value="storage_backup" />
									<span class="capms-radio-mark"></span>
									<span class="capms-reason-label"><?php esc_html_e( 'Concerns about server disk storage or backups', 'captain-media-shield' ); ?></span>
								</label>

								<label class="capms-reason-item">
									<input type="radio" name="capms_reason" value="temporary_deactivation" />
									<span class="capms-radio-mark"></span>
									<span class="capms-reason-label"><?php esc_html_e( 'It’s a temporary deactivation', 'captain-media-shield' ); ?></span>
								</label>

								<label class="capms-reason-item">
									<input type="radio" name="capms_reason" value="other" />
									<span class="capms-radio-mark"></span>
									<span class="capms-reason-label"><?php esc_html_e( 'Other', 'captain-media-shield' ); ?></span>
								</label>
							</div>

							<div id="capms-reason-message-wrap" style="display:none;">
								<textarea
									id="capms-reason-message"
									class="capms-textarea"
									rows="2"
									placeholder="<?php esc_attr_e( 'Tell us a bit more (optional)', 'captain-media-shield' ); ?>"
								></textarea>
							</div>
						</div>
					</div>

					<!-- Footer Actions -->
					<div class="capms-modal-footer">
						<button type="button" class="capms-btn capms-btn-primary" id="capms-submit-btn">
							<span class="capms-btn-text"><?php esc_html_e( 'Submit & Deactivate', 'captain-media-shield' ); ?></span>
							<span class="capms-btn-spinner" style="display:none;"></span>
						</button>
						<button type="button" class="capms-btn capms-btn-link" id="capms-skip-btn">
							<?php esc_html_e( 'Skip & Deactivate', 'captain-media-shield' ); ?>
						</button>
					</div>

				</div>
			</div>
			<?php
		}
	}
}
