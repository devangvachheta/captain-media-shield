<?php
/**
 * Deactivation Feedback - WordPress AJAX Handler for Captain Media Shield
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/admin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Capms_Deactivate_Ajax' ) ) {

	/**
	 * Capms_Deactivate_Ajax
	 */
	class Capms_Deactivate_Ajax {

		/**
		 * Remote API base URL.
		 *
		 * @var string
		 */
		public $api_base = '';

		/**
		 * Singleton instance.
		 *
		 * @var Capms_Deactivate_Ajax
		 */
		private static $instance;

		/**
		 * Initiator.
		 *
		 * @return Capms_Deactivate_Ajax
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
			$this->api_base = defined( 'CAPMS_API_BASE' ) ? CAPMS_API_BASE : 'https://captain-data-4o8w.onrender.com/api/';
			add_action( 'wp_ajax_capms_deactive_feedback', array( $this, 'handle_feedback' ) );
		}

		/**
		 * Verify request.
		 */
		private function verify_request() {
			check_ajax_referer( 'capms_deactivate_nonce', 'nonce' );

			if ( ! current_user_can( 'activate_plugins' ) ) {
				wp_send_json_error( array( 'message' => 'Unauthorized' ), 403 );
			}
		}

		/**
		 * Handle AJAX feedback submission.
		 */
		public function handle_feedback() {
			$this->verify_request();

			global $wp_version;

			$like_it     = isset( $_POST['like_it'] ) ? sanitize_text_field( wp_unslash( $_POST['like_it'] ) ) : 'like';
			$message     = isset( $_POST['message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['message'] ) ) : '';
			$issue_type  = isset( $_POST['issue_type'] ) ? sanitize_text_field( wp_unslash( $_POST['issue_type'] ) ) : '';

			// If skipped or empty, do not send any remote feedback.
			if ( 'skip' === $like_it || ( empty( $message ) && empty( $issue_type ) ) ) {
				wp_send_json_success();
			}

			$payload = array(
				'wp_version'     => $wp_version,
				'php_version'    => PHP_VERSION,
				'like_it'        => $like_it,
				'message'        => $message,
				'issue_type'     => $issue_type,
				'plugin_name'    => 'captain-media-shield',
				'plugin_version' => defined( 'CAPMS_VERSION' ) ? CAPMS_VERSION : '1.0.4',
				'browser'        => $this->get_browser_name(),
				'date'           => gmdate( 'Y-m-d\TH:i:s\Z' ),
			);

			$endpoint = trailingslashit( $this->api_base ) . 'v1/capms/deactive';

			// Non-blocking fire-and-forget request
			wp_remote_post(
				$endpoint,
				array(
					'timeout'  => 3,
					'blocking' => false,
					'headers'  => array(
						'Content-Type' => 'application/json',
					),
					'body'     => wp_json_encode( $payload ),
				)
			);

			wp_send_json_success();
		}

		/**
		 * Detect clean browser name.
		 *
		 * @return string
		 */
		private function get_browser_name() {
			$agent = isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '';

			if ( empty( $agent ) ) {
				return 'Unknown';
			}

			if ( stripos( $agent, 'Edg' ) !== false ) {
				return 'Edge';
			} elseif ( stripos( $agent, 'Chrome' ) !== false ) {
				return 'Chrome';
			} elseif ( stripos( $agent, 'Safari' ) !== false ) {
				return 'Safari';
			} elseif ( stripos( $agent, 'Firefox' ) !== false ) {
				return 'Firefox';
			} elseif ( stripos( $agent, 'Opera' ) !== false || stripos( $agent, 'OPR' ) !== false ) {
				return 'Opera';
			}

			return 'Other';
		}
	}
}
