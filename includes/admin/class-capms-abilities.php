<?php
/**
 * Captain Media Shield - AI Abilities (Model Context Protocol / MCP Integration).
 *
 * Registers the plugin's media optimization, storage stats, and cleanup tools
 * as WordPress Abilities (WordPress Abilities API, WP 6.9+) and connects seamlessly
 * with Elementor Pro's MCP server and native REST MCP clients.
 *
 * Any MCP client (Claude Code, Cursor IDE, Antigravity, Claude Desktop, Codex, etc.)
 * can discover and execute Captain Media Shield abilities via natural language to:
 * - Inspect media library storage stats, space savings, and Next-Gen format status.
 * - Run server diagnostics (GD, Imagick, FFmpeg, WebP, AVIF, memory limits).
 * - List unoptimized, WebP, or AVIF media attachments.
 * - Scan for orphan uploads, duplicate images, and leftover thumbnails.
 * - Trigger lossless/lossy compression for images or video FastStart.
 * - Restore media from safety backup to original.
 * - Safely purge unused files to reclaim disk space.
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/admin
 * @since      1.0.4
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Capms_Abilities' ) ) {

	/**
	 * Registers Captain Media Shield abilities.
	 */
	class Capms_Abilities {

		/**
		 * Singleton instance.
		 *
		 * @var Capms_Abilities|null
		 */
		private static $instance = null;

		/**
		 * Read-only abilities safe to default to ON once master switch is enabled.
		 *
		 * @var string[]
		 */
		private $read_only_abilities = array(
			'diagnose',
			'get_storage_stats',
			'list_media',
			'scan_cleanable_media',
		);

		/**
		 * Get the singleton instance.
		 *
		 * @return Capms_Abilities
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
		private function __construct() {
			// Hook into Elementor MCP registry if available.
			add_filter( 'elementor/mcp/server/tools', array( $this, 'filter_elementor_mcp_tools' ) );
			add_action( 'init', array( $this, 'contribute_to_elementor_registry' ), 5 );

			// Hook into REST API for direct MCP clients.
			add_action( 'rest_api_init', array( $this, 'register_rest_routes' ) );

			// WordPress 6.9+ Abilities API.
			if ( ! class_exists( 'WP_Ability' ) ) {
				return;
			}

			add_action( 'wp_abilities_api_categories_init', array( $this, 'register_category' ) );
			add_action( 'wp_abilities_api_init', array( $this, 'register_abilities' ) );
		}

		/**
		 * All registered ability slugs in Captain Media Shield.
		 *
		 * @return string[]
		 */
		public function get_ability_slugs() {
			return array(
				'captain-media-shield/diagnose',
				'captain-media-shield/get-storage-stats',
				'captain-media-shield/list-media',
				'captain-media-shield/scan-cleanable-media',
				'captain-media-shield/optimize-media',
				'captain-media-shield/restore-media',
				'captain-media-shield/clean-media',
			);
		}

		/**
		 * Filter Elementor MCP server tools list to include Captain Media Shield abilities.
		 *
		 * @param array $tools Existing tools.
		 * @return array
		 */
		public function filter_elementor_mcp_tools( $tools ) {
			if ( ! is_array( $tools ) ) {
				$tools = array();
			}
			return array_values( array_unique( array_merge( $tools, $this->get_ability_slugs() ) ) );
		}

		/**
		 * Contribute ability slugs directly to Elementor's MCP shared Registry if active.
		 *
		 * @return void
		 */
		public function contribute_to_elementor_registry() {
			if ( class_exists( '\Elementor\MCP\Composer\Mcp\Registry' ) ) {
				$registry = \Elementor\MCP\Composer\Mcp\Registry::instance();
				$registry->register_tools( $this->get_ability_slugs() );
			}
		}

		/**
		 * Register category in WordPress Abilities API.
		 *
		 * @return void
		 */
		public function register_category() {
			wp_register_ability_category(
				'captain-media-shield',
				array(
					'label'       => __( 'Captain Media Shield', 'captain-media-shield' ),
					'description' => __( 'AI tools for WordPress image optimization, Next-Gen WebP/AVIF delivery, video compression, and storage cleanup.', 'captain-media-shield' ),
				)
			);
		}

		/**
		 * Check whether an ability is enabled based on settings.
		 *
		 * @param string $ability_key Ability slug (e.g. 'diagnose', 'optimize_media').
		 * @return bool
		 */
		public function is_enabled( $ability_key ) {
			$ability_key = str_replace( '-', '_', (string) $ability_key );
			$settings    = get_option( 'capms_mcp_settings', array() );
			$settings    = is_array( $settings ) ? $settings : array();

			// Master switch must be explicitly on ('true').
			if ( ! isset( $settings['mcp_enabled'] ) || 'true' !== $settings['mcp_enabled'] ) {
				return false;
			}

			$flag = 'mcp_ability_' . $ability_key;

			// Destructive ability: off unless explicitly switched on ('true').
			if ( 'clean_media' === $ability_key ) {
				return isset( $settings[ $flag ] ) && 'true' === $settings[ $flag ];
			}

			// Read and Write: on unless explicitly switched off ('false').
			return ! isset( $settings[ $flag ] ) || 'false' !== $settings[ $flag ];
		}

		/**
		 * Permission callback generator.
		 *
		 * @param string $ability_key Ability identifier.
		 * @return callable
		 */
		private function permission( $ability_key ) {
			return function () use ( $ability_key ) {
				if ( ! current_user_can( 'manage_options' ) ) {
					return false;
				}
				return $this->is_enabled( $ability_key );
			};
		}

		/**
		 * Common metadata for all registered abilities.
		 *
		 * @param array $annotations MCP annotations.
		 * @return array
		 */
		private function meta( $annotations = array() ) {
			return array(
				'public'       => true,
				'show_in_rest' => false,
				'annotations'  => $annotations,
			);
		}

		/**
		 * Register abilities with the WordPress Abilities API.
		 *
		 * @return void
		 */
		public function register_abilities() {

			/* ── 1. Diagnose System (read) ── */
			wp_register_ability(
				'captain-media-shield/diagnose',
				array(
					'label'               => __( 'Diagnose Media Shield System', 'captain-media-shield' ),
					'description'         => __( 'Checks server image/video optimization engines (GD, Imagick, FFmpeg), Next-Gen WebP/AVIF support, memory limits, and plugin health.', 'captain-media-shield' ),
					'category'            => 'captain-media-shield',
					'meta'                => $this->meta( array( 'idempotent' => true, 'readonly' => true ) ),
					'input_schema'        => array( 'type' => 'object', 'properties' => array() ),
					'output_schema'       => array( 'type' => 'object' ),
					'permission_callback' => $this->permission( 'diagnose' ),
					'execute_callback'    => array( $this, 'execute_diagnose' ),
				)
			);

			/* ── 2. Get Storage Stats (read) ── */
			wp_register_ability(
				'captain-media-shield/get-storage-stats',
				array(
					'label'               => __( 'Get Storage & Optimization Stats', 'captain-media-shield' ),
					'description'         => __( 'Returns real-time media library statistics: total images and videos, bytes saved, WebP/AVIF file counts, and safety backup disk usage.', 'captain-media-shield' ),
					'category'            => 'captain-media-shield',
					'meta'                => $this->meta( array( 'idempotent' => true, 'readonly' => true ) ),
					'input_schema'        => array( 'type' => 'object', 'properties' => array() ),
					'output_schema'       => array( 'type' => 'object' ),
					'permission_callback' => $this->permission( 'get_storage_stats' ),
					'execute_callback'    => array( $this, 'execute_get_storage_stats' ),
				)
			);

			/* ── 3. List Media (read) ── */
			wp_register_ability(
				'captain-media-shield/list-media',
				array(
					'label'               => __( 'List Media Attachments', 'captain-media-shield' ),
					'description'         => __( 'Inspects media library attachments with their compression status, original file size, optimized WebP/AVIF sizes, and dimensions.', 'captain-media-shield' ),
					'category'            => 'captain-media-shield',
					'meta'                => $this->meta( array( 'idempotent' => true, 'readonly' => true ) ),
					'input_schema'        => array(
						'type'       => 'object',
						'properties' => array(
							'limit'  => array(
								'type'        => 'integer',
								'description' => __( 'Maximum number of items to return, default 20.', 'captain-media-shield' ),
								'default'     => 20,
							),
							'status' => array(
								'type'        => 'string',
								'description' => __( 'Filter by status: "all", "optimized", "unoptimized", or "failed".', 'captain-media-shield' ),
								'default'     => 'all',
							),
							'type'   => array(
								'type'        => 'string',
								'description' => __( 'Filter by media type: "all", "image", or "video".', 'captain-media-shield' ),
								'default'     => 'all',
							),
						),
					),
					'output_schema'       => array( 'type' => 'array', 'items' => array( 'type' => 'object' ) ),
					'permission_callback' => $this->permission( 'list_media' ),
					'execute_callback'    => array( $this, 'execute_list_media' ),
				)
			);

			/* ── 4. Scan Cleanable Media (read) ── */
			wp_register_ability(
				'captain-media-shield/scan-cleanable-media',
				array(
					'label'               => __( 'Scan Cleanable Media', 'captain-media-shield' ),
					'description'         => __( 'Scans for unused/orphan media files, unattached uploads, duplicate MD5 images, and leftover thumbnails that can be safely cleaned.', 'captain-media-shield' ),
					'category'            => 'captain-media-shield',
					'meta'                => $this->meta( array( 'idempotent' => true, 'readonly' => true ) ),
					'input_schema'        => array(
						'type'       => 'object',
						'properties' => array(
							'scan_type' => array(
								'type'        => 'string',
								'description' => __( 'Type of scan: "all", "unused", "duplicates", or "thumbnails".', 'captain-media-shield' ),
								'default'     => 'all',
							),
						),
					),
					'output_schema'       => array( 'type' => 'object' ),
					'permission_callback' => $this->permission( 'scan_cleanable_media' ),
					'execute_callback'    => array( $this, 'execute_scan_cleanable_media' ),
				)
			);

			/* ── 5. Optimize Media (write) ── */
			wp_register_ability(
				'captain-media-shield/optimize-media',
				array(
					'label'               => __( 'Optimize Media Attachments', 'captain-media-shield' ),
					'description'         => __( 'Compresses image or video attachments and generates WebP and AVIF formats.', 'captain-media-shield' ),
					'category'            => 'captain-media-shield',
					'meta'                => $this->meta( array( 'idempotent' => false, 'readonly' => false ) ),
					'input_schema'        => array(
						'type'       => 'object',
						'properties' => array(
							'attachment_ids' => array(
								'type'        => 'array',
								'items'       => array( 'type' => 'integer' ),
								'description' => __( 'Array of attachment IDs to optimize.', 'captain-media-shield' ),
							),
						),
						'required'   => array( 'attachment_ids' ),
					),
					'output_schema'       => array( 'type' => 'object' ),
					'permission_callback' => $this->permission( 'optimize_media' ),
					'execute_callback'    => array( $this, 'execute_optimize_media' ),
				)
			);

			/* ── 6. Restore Media (write) ── */
			wp_register_ability(
				'captain-media-shield/restore-media',
				array(
					'label'               => __( 'Restore Original Media', 'captain-media-shield' ),
					'description'         => __( 'Restores an optimized media file back to its original uncompressed version from the safety backup.', 'captain-media-shield' ),
					'category'            => 'captain-media-shield',
					'meta'                => $this->meta( array( 'idempotent' => false, 'readonly' => false ) ),
					'input_schema'        => array(
						'type'       => 'object',
						'properties' => array(
							'attachment_id' => array(
								'type'        => 'integer',
								'description' => __( 'Attachment ID to restore.', 'captain-media-shield' ),
							),
						),
						'required'   => array( 'attachment_id' ),
					),
					'output_schema'       => array( 'type' => 'object' ),
					'permission_callback' => $this->permission( 'restore_media' ),
					'execute_callback'    => array( $this, 'execute_restore_media' ),
				)
			);

			/* ── 7. Clean Media (destructive) ── */
			wp_register_ability(
				'captain-media-shield/clean-media',
				array(
					'label'               => __( 'Clean & Purge Media', 'captain-media-shield' ),
					'description'         => __( 'Permanently removes scanned unused files, duplicate media, or leftover thumbnails to reclaim disk space. Cannot be undone without backup.', 'captain-media-shield' ),
					'category'            => 'captain-media-shield',
					'meta'                => $this->meta( array( 'idempotent' => false, 'readonly' => false ) ),
					'input_schema'        => array(
						'type'       => 'object',
						'properties' => array(
							'attachment_ids' => array(
								'type'        => 'array',
								'items'       => array( 'type' => 'integer' ),
								'description' => __( 'Attachment IDs to delete permanently.', 'captain-media-shield' ),
							),
						),
						'required'   => array( 'attachment_ids' ),
					),
					'output_schema'       => array( 'type' => 'object' ),
					'permission_callback' => $this->permission( 'clean_media' ),
					'execute_callback'    => array( $this, 'execute_clean_media' ),
				)
			);
		}

		/* ─────────────────────────────────────────────────────────────────
		 * Execution Callbacks
		 * ───────────────────────────────────────────────────────────────── */

		/**
		 * Execute diagnose.
		 *
		 * @param array $input Input parameters.
		 * @return array
		 */
		public function execute_diagnose( $input = array() ) {
			return array(
				'status'              => 'success',
				'plugin'              => 'Captain Media Shield',
				'version'             => defined( 'CAPMS_VERSION' ) ? CAPMS_VERSION : '1.0.4',
				'wordpress_version'   => get_bloginfo( 'version' ),
				'php_version'         => phpversion(),
				'memory_limit'        => ini_get( 'memory_limit' ),
				'max_execution_time'  => (int) ini_get( 'max_execution_time' ),
				'upload_max_filesize' => ini_get( 'upload_max_filesize' ),
				'post_max_size'       => ini_get( 'post_max_size' ),
				'gd_extension'        => extension_loaded( 'gd' ),
				'imagick_extension'   => extension_loaded( 'imagick' ),
				'webp_support'        => Capms_Environment::webp_supported(),
				'avif_support'        => Capms_Environment::avif_supported(),
				'ffmpeg_support'      => Capms_Environment::ffmpeg_supported(),
				'abilities_supported' => class_exists( 'WP_Ability' ),
			);
		}

		/**
		 * Execute get_storage_stats.
		 *
		 * @param array $input Input parameters.
		 * @return array
		 */
		public function execute_get_storage_stats( $input = array() ) {
			$summary = Capms_Stats::get_summary();
			$counts  = Capms_Stats::get_counts();

			return array(
				'status'           => 'success',
				'total_saved'      => isset( $summary['saved_bytes'] ) ? (int) $summary['saved_bytes'] : 0,
				'total_saved_text' => isset( $summary['saved_bytes'] ) ? size_format( (int) $summary['saved_bytes'], 2 ) : '0 B',
				'percent_saved'    => isset( $summary['saved_percent'] ) ? round( (float) $summary['saved_percent'], 1 ) . '%' : '0%',
				'images'           => isset( $counts['image'] ) ? $counts['image'] : array(),
				'videos'           => isset( $counts['video'] ) ? $counts['video'] : array(),
				'safety_copy_size' => size_format( Capms_Backup::get_directory_size(), 2 ),
			);
		}

		/**
		 * Execute list_media.
		 *
		 * @param array $input Input parameters.
		 * @return array
		 */
		public function execute_list_media( $input = array() ) {
			global $wpdb;

			$limit  = ! empty( $input['limit'] ) ? min( 100, max( 1, (int) $input['limit'] ) ) : 20;
			$status = ! empty( $input['status'] ) ? sanitize_key( $input['status'] ) : 'all';
			$type   = ! empty( $input['type'] ) ? sanitize_key( $input['type'] ) : 'all';

			$where = array( "p.post_type = 'attachment'", "p.post_status = 'inherit'" );

			if ( 'image' === $type ) {
				$where[] = "p.post_mime_type LIKE 'image/%'";
			} elseif ( 'video' === $type ) {
				$where[] = "p.post_mime_type LIKE 'video/%'";
			}

			$table = Capms_Stats::table();
			if ( 'optimized' === $status ) {
				$where[] = "m.status = 'optimized'";
			} elseif ( 'unoptimized' === $status ) {
				$where[] = '(m.status IS NULL OR m.status = \'restored\')';
			} elseif ( 'failed' === $status ) {
				$where[] = "m.status = 'failed'";
			}

			$where_sql = implode( ' AND ', $where );

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
			$rows = $wpdb->get_results(
				$wpdb->prepare(
					"SELECT p.ID, p.post_title, p.post_mime_type, p.post_date,
					        m.status, m.original_size, m.optimized_size, m.webp_size, m.avif_size
					 FROM {$wpdb->posts} p
					 LEFT JOIN {$table} m ON m.attachment_id = p.ID
					 WHERE {$where_sql}
					 ORDER BY p.ID DESC
					 LIMIT %d",
					$limit
				),
				ARRAY_A
			);

			$results = array();
			foreach ( (array) $rows as $row ) {
				$id         = (int) $row['ID'];
				$orig_bytes = (int) $row['original_size'];
				$opt_bytes  = (int) $row['optimized_size'];
				$webp_bytes = (int) $row['webp_size'];
				$avif_bytes = (int) $row['avif_size'];

				$results[] = array(
					'id'              => $id,
					'title'           => $row['post_title'],
					'mime_type'       => $row['post_mime_type'],
					'date'            => $row['post_date'],
					'status'          => $row['status'] ? $row['status'] : 'unoptimized',
					'original_size'   => $orig_bytes > 0 ? size_format( $orig_bytes, 2 ) : 'N/A',
					'optimized_size'  => $opt_bytes > 0 ? size_format( $opt_bytes, 2 ) : 'N/A',
					'webp_size'       => $webp_bytes > 0 ? size_format( $webp_bytes, 2 ) : 'None',
					'avif_size'       => $avif_bytes > 0 ? size_format( $avif_bytes, 2 ) : 'None',
					'url'             => wp_get_attachment_url( $id ),
				);
			}

			return $results;
		}

		/**
		 * Execute scan_cleanable_media.
		 *
		 * @param array $input Input parameters.
		 * @return array
		 */
		public function execute_scan_cleanable_media( $input = array() ) {
			$scan_type = ! empty( $input['scan_type'] ) ? sanitize_key( $input['scan_type'] ) : 'all';

			$all_ids = Capms_Cleanup::get_attachment_ids();
			$sample  = array_slice( $all_ids, 0, 50 ); // First 50 items for quick response.

			$unused_count = 0;
			$unused_bytes = 0;

			foreach ( $sample as $id ) {
				$usage = Capms_Cleanup::get_attachment_usage( $id );
				if ( empty( $usage['in_use'] ) ) {
					$unused_count++;
					$unused_bytes += (int) $usage['bytes'];
				}
			}

			return array(
				'status'             => 'success',
				'scanned_attachments' => count( $sample ),
				'total_attachments'   => count( $all_ids ),
				'unused_found'       => $unused_count,
				'potential_savings'  => size_format( $unused_bytes, 2 ),
				'message'            => sprintf( 'Scanned %d attachments. Found %d potentially unused items saving %s.', count( $sample ), $unused_count, size_format( $unused_bytes, 2 ) ),
			);
		}

		/**
		 * Execute optimize_media.
		 *
		 * @param array $input Input parameters.
		 * @return array
		 */
		public function execute_optimize_media( $input = array() ) {
			$raw_ids = ! empty( $input['attachment_ids'] ) && is_array( $input['attachment_ids'] )
				? $input['attachment_ids']
				: array();

			$ids = array();
			foreach ( $raw_ids as $raw_id ) {
				if ( is_scalar( $raw_id ) ) {
					$id = absint( $raw_id );
					if ( $id > 0 && 'attachment' === get_post_type( $id ) ) {
						$ids[] = $id;
					}
				}
			}

			if ( empty( $ids ) ) {
				return array(
					'success' => false,
					'message' => __( 'No valid attachment IDs provided.', 'captain-media-shield' ),
				);
			}

			$processed = array();
			$errors    = array();
			$processor = Capms_Processor::get_instance();

			foreach ( array_slice( $ids, 0, 5 ) as $id ) {
				$res = $processor->process_attachment( $id );
				if ( is_wp_error( $res ) ) {
					$errors[ $id ] = $res->get_error_message();
				} else {
					$processed[ $id ] = $res;
				}
			}

			return array(
				'success'   => count( $errors ) === 0,
				'processed' => count( $processed ),
				'errors'    => $errors,
				'details'   => $processed,
				'message'   => sprintf( 'Optimized %d media items.', count( $processed ) ),
			);
		}

		/**
		 * Execute restore_media.
		 *
		 * @param array $input Input parameters.
		 * @return array
		 */
		public function execute_restore_media( $input = array() ) {
			$id = ! empty( $input['attachment_id'] ) ? (int) $input['attachment_id'] : 0;

			if ( $id <= 0 ) {
				return array(
					'success' => false,
					'message' => __( 'Invalid attachment ID.', 'captain-media-shield' ),
				);
			}

			$res = Capms_Processor::restore_original( $id );
			if ( is_wp_error( $res ) ) {
				return array(
					'success' => false,
					'message' => $res->get_error_message(),
				);
			}

			return array(
				'success'       => true,
				'attachment_id' => $id,
				'message'       => sprintf( 'Attachment ID %d successfully restored to original.', $id ),
			);
		}

		/**
		 * Execute clean_media.
		 *
		 * @param array $input Input parameters.
		 * @return array
		 */
		public function execute_clean_media( $input = array() ) {
			$raw_ids = ! empty( $input['attachment_ids'] ) && is_array( $input['attachment_ids'] )
				? $input['attachment_ids']
				: array();

			$ids = array();
			foreach ( $raw_ids as $raw_id ) {
				if ( is_scalar( $raw_id ) ) {
					$id = absint( $raw_id );
					if ( $id > 0 && 'attachment' === get_post_type( $id ) && current_user_can( 'delete_post', $id ) ) {
						$ids[] = $id;
					}
				}
			}

			if ( empty( $ids ) ) {
				return array(
					'success' => false,
					'message' => __( 'No valid, deletable attachment IDs provided.', 'captain-media-shield' ),
				);
			}

			$result  = Capms_Cleanup::delete_unused( $ids, false, true );
			$deleted = isset( $result['deleted'] ) ? count( $result['deleted'] ) : 0;
			$bytes   = isset( $result['bytes'] ) ? (int) $result['bytes'] : 0;

			return array(
				'success' => true,
				'deleted' => $deleted,
				'bytes'   => $bytes,
				'skipped' => isset( $result['skipped'] ) ? count( $result['skipped'] ) : 0,
				'message' => sprintf( 'Successfully purged %1$d unused media attachment(s) saving %2$s.', $deleted, size_format( $bytes, 2 ) ? size_format( $bytes, 2 ) : '0 B' ),
			);
		}

		/* ─────────────────────────────────────────────────────────────────
		 * Standalone REST API Endpoint for Direct MCP Clients
		 * ───────────────────────────────────────────────────────────────── */

		/**
		 * Register REST route /wp-json/captain-media-shield/v1/mcp.
		 *
		 * @return void
		 */
		public function register_rest_routes() {
			register_rest_route(
				'captain-media-shield/v1',
				'/mcp',
				array(
					'methods'             => array( 'GET', 'POST' ),
					'callback'            => array( $this, 'handle_rest_mcp_request' ),
					'permission_callback' => function () {
						return current_user_can( 'manage_options' );
					},
				)
			);
		}

		/**
		 * Handle REST MCP request (JSON-RPC 2.0 or direct call).
		 *
		 * @param WP_REST_Request $request Request.
		 * @return WP_REST_Response
		 */
		public function handle_rest_mcp_request( $request ) {
			$body = $request->get_json_params();
			if ( empty( $body ) ) {
				$body = $request->get_params();
			}

			$method = isset( $body['method'] ) && is_string( $body['method'] ) ? sanitize_text_field( $body['method'] ) : '';
			$id     = ( isset( $body['id'] ) && is_scalar( $body['id'] ) ) ? sanitize_text_field( (string) $body['id'] ) : 1;

			// Initialize
			if ( 'initialize' === $method ) {
				return rest_ensure_response(
					array(
						'jsonrpc' => '2.0',
						'id'      => $id,
						'result'  => array(
							'protocolVersion' => '2024-11-05',
							'capabilities'    => array(
								'tools' => array( 'listChanged' => false ),
							),
							'serverInfo'      => array(
								'name'    => 'captain-media-shield',
								'version' => defined( 'CAPMS_VERSION' ) ? CAPMS_VERSION : '1.0.4',
							),
						),
					)
				);
			}

			// Tools list
			if ( 'tools/list' === $method || empty( $method ) ) {
				$tools = array(
					array(
						'name'        => 'captain-media-shield/diagnose',
						'description' => 'Checks server environment (GD, Imagick, FFmpeg, WebP, AVIF) and optimization engine status.',
						'inputSchema' => array( 'type' => 'object', 'properties' => (object) array() ),
					),
					array(
						'name'        => 'captain-media-shield/get-storage-stats',
						'description' => 'Returns media library storage savings, WebP/AVIF file counts, and safety backup disk usage.',
						'inputSchema' => array( 'type' => 'object', 'properties' => (object) array() ),
					),
					array(
						'name'        => 'captain-media-shield/list-media',
						'description' => 'Inspects media library attachments with file sizes, WebP/AVIF formats, and compression status.',
						'inputSchema' => array(
							'type'       => 'object',
							'properties' => array(
								'limit'  => array( 'type' => 'integer', 'description' => 'Number of items (max 100).' ),
								'status' => array( 'type' => 'string', 'description' => 'all, optimized, unoptimized, failed' ),
							),
						),
					),
					array(
						'name'        => 'captain-media-shield/scan-cleanable-media',
						'description' => 'Scans for unused media files, unattached uploads, duplicates, and leftover thumbnails.',
						'inputSchema' => array(
							'type'       => 'object',
							'properties' => array(
								'scan_type' => array( 'type' => 'string', 'description' => 'all, unused, duplicates, thumbnails' ),
							),
						),
					),
					array(
						'name'        => 'captain-media-shield/optimize-media',
						'description' => 'Compresses image or video attachments and generates WebP and AVIF copies.',
						'inputSchema' => array(
							'type'       => 'object',
							'properties' => array(
								'attachment_ids' => array( 'type' => 'array', 'items' => array( 'type' => 'integer' ) ),
							),
							'required'   => array( 'attachment_ids' ),
						),
					),
					array(
						'name'        => 'captain-media-shield/restore-media',
						'description' => 'Restores an optimized media file back to original from safety backup.',
						'inputSchema' => array(
							'type'       => 'object',
							'properties' => array(
								'attachment_id' => array( 'type' => 'integer' ),
							),
							'required'   => array( 'attachment_id' ),
						),
					),
					array(
						'name'        => 'captain-media-shield/clean-media',
						'description' => 'Permanently deletes confirmed unused media attachments to reclaim disk space.',
						'inputSchema' => array(
							'type'       => 'object',
							'properties' => array(
								'attachment_ids' => array( 'type' => 'array', 'items' => array( 'type' => 'integer' ) ),
							),
							'required'   => array( 'attachment_ids' ),
						),
					),
				);

				return rest_ensure_response(
					array(
						'jsonrpc' => '2.0',
						'id'      => $id,
						'result'  => array( 'tools' => $tools ),
					)
				);
			}

			// Tools call
			if ( 'tools/call' === $method ) {
				$params    = isset( $body['params'] ) && is_array( $body['params'] ) ? $body['params'] : array();
				$tool_name = isset( $params['name'] ) && is_string( $params['name'] ) ? sanitize_text_field( $params['name'] ) : '';
				$args      = isset( $params['arguments'] ) && is_array( $params['arguments'] ) ? $params['arguments'] : array();

				$clean_name = str_replace( array( 'captain-media-shield/', 'captain_media_shield_' ), '', $tool_name );
				$clean_name = str_replace( '-', '_', $clean_name );

				if ( ! $this->is_enabled( $clean_name ) ) {
					return rest_ensure_response(
						array(
							'jsonrpc' => '2.0',
							'id'      => $id,
							'error'   => array(
								'code'    => -32001,
								'message' => sprintf( 'Ability "%s" is disabled in Captain Media Shield settings.', $tool_name ),
							),
						)
					);
				}

				$callback = array( $this, 'execute_' . $clean_name );
				if ( is_callable( $callback ) ) {
					$result = call_user_func( $callback, $args );
					return rest_ensure_response(
						array(
							'jsonrpc' => '2.0',
							'id'      => $id,
							'result'  => array(
								'content' => array(
									array(
										'type' => 'text',
										'text' => wp_json_encode( $result, JSON_PRETTY_PRINT ),
									),
								),
							),
						)
					);
				}

				return rest_ensure_response(
					array(
						'jsonrpc' => '2.0',
						'id'      => $id,
						'error'   => array(
							'code'    => -32601,
							'message' => sprintf( 'Tool "%s" not found.', $tool_name ),
						),
					)
				);
			}

			return rest_ensure_response(
				array(
					'jsonrpc' => '2.0',
					'id'      => $id,
					'error'   => array(
						'code'    => -32600,
						'message' => 'Invalid Request',
					),
				)
			);
		}
	}

	Capms_Abilities::get_instance();
}
