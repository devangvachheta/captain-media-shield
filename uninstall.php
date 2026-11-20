<?php
/**
 * Fired when the plugin is uninstalled.
 *
 * Removes the plugin's options, log table, transients and cron events.
 * If "Clear all data on uninstall" is enabled in settings, original safety
 * backups in uploads/captain-ms-backups/ are also purged. Live media library attachments are never touched.
 *
 * @since      0.0.1
 * @package captain-media-shield
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

global $wpdb;

// Read settings to check user's uninstall preferences.
$capms_settings     = get_option( 'capms_settings', array() );
$clear_on_uninstall = ! empty( $capms_settings['clear_on_uninstall'] );
$preserve_settings  = ! empty( $capms_settings['preserve_settings'] );

// If preserve is on, or clear on uninstall is off, keep all data safe and do not wipe database.
if ( $preserve_settings || ! $clear_on_uninstall ) {
	return;
}

if ( ! function_exists( 'capms_uninstall_site' ) ) {
	/**
	 * Remove everything this plugin stored for the current site.
	 *
	 * @return void
	 */
	function capms_uninstall_site() {
		global $wpdb;

		// 1. Drop the log table.
		$capms_table = esc_sql( $wpdb->prefix . 'capms_media' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.DirectDatabaseQuery.SchemaChange
		$wpdb->query( "DROP TABLE IF EXISTS {$capms_table}" );

		// 2. Options and transients.
		delete_option( 'capms_settings' );
		delete_option( 'capms_mcp_settings' );
		delete_option( 'capms_db_version' );
		delete_option( 'capms_last_cleanup' );
		delete_option( 'capms_rating_submitted' );
		delete_option( 'capms_rating_dismissed_never' );
		delete_option( 'capms_rating_dismissed_later' );
		delete_option( 'capms_rating_dismissed_version' );
		delete_option( 'capms_install_time' );
		delete_transient( 'capms_ffmpeg_path' );
		delete_transient( 'capms_nginx_deny_active' );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE '_transient_capms_ml_notice_%' OR option_name LIKE '_transient_timeout_capms_ml_notice_%' OR option_name LIKE '_transient_capms_proc_lock_%' OR option_name LIKE '_transient_timeout_capms_proc_lock_%'" );

		// 3. Post meta and user meta.
		delete_post_meta_by_key( '_capms_optimized' );
		delete_post_meta_by_key( '_capms_pending' );
		delete_post_meta_by_key( '_capms_hash' );
		delete_post_meta_by_key( '_capms_hash_sig' );
		delete_post_meta_by_key( '_capms_custom_quality' );
		delete_metadata( 'user', 0, 'capms_mcp_test_completed', '', true );
		delete_metadata( 'user', 0, 'capms_dismiss_nginx_backup_notice', '', true );

		// 4. Server rewrite rules cleanup from uploads/.htaccess.
		$uploads       = wp_get_upload_dir();
		$htaccess_file = isset( $uploads['basedir'] ) ? untrailingslashit( $uploads['basedir'] ) . '/.htaccess' : '';
		if ( $htaccess_file && file_exists( $htaccess_file ) ) {
			require_once ABSPATH . 'wp-admin/includes/misc.php';
			insert_with_markers( $htaccess_file, 'Captain Media Shield', array() );
		}

		// 5. Cron.
		wp_clear_scheduled_hook( 'capms_backup_cleanup_event' );
		wp_clear_scheduled_hook( 'capms_process_video_event' );
		wp_clear_scheduled_hook( 'capms_process_gif_event' );

		// 6. Delete backup directories and safety copies on disk (only when clear_on_uninstall is ON).
		$uploads = wp_get_upload_dir();
		$base    = isset( $uploads['basedir'] ) ? untrailingslashit( $uploads['basedir'] ) : '';
		if ( $base && is_dir( $base ) ) {
			$backup_dirs = array(
				$base . '/captain-ms-backups',
				$base . '/captain-backups',
			);
			foreach ( $backup_dirs as $dir ) {
				if ( is_dir( $dir ) ) {
					$it = new RecursiveIteratorIterator(
						new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ),
						RecursiveIteratorIterator::CHILD_FIRST
					);
					foreach ( $it as $item ) {
						if ( $item->isDir() ) {
							@rmdir( $item->getPathname() ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
						} else {
							@unlink( $item->getPathname() ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
						}
					}
					@rmdir( $dir ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
				}
			}
		}
	}
}

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $capms_blog_id ) {
		switch_to_blog( $capms_blog_id );
		capms_uninstall_site();
		restore_current_blog();
	}
} else {
	capms_uninstall_site();
}
