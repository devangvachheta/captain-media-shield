<?php
/**
 * Front-end delivery of WebP/AVIF (.htaccess or <picture>) and WebM.
 *
 * @since      0.0.1
 *
 * @package    captain-media-shield
 * @subpackage captain-media-shield/includes/core
 */

/**
 * Exit if accessed directly.
 * */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'Capms_Delivery' ) ) {

	/**
	 * Capms_Delivery
	 *
	 * @since 0.0.1
	 */
	class Capms_Delivery {

		/**
		 * Marker used inside uploads/.htaccess.
		 *
		 * @var string
		 */
		const HTACCESS_MARKER = 'Captain Media Shield';

		/**
		 * Member Variable
		 *
		 * @var instance
		 */
		private static $instance;

		/**
		 * Uploads base URL / dir, resolved once per request.
		 *
		 * @var array|null
		 */
		private $uploads = null;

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
		 * Hooks.
		 *
		 * @since 0.0.1
		 */
		public function __construct() {
			add_action( 'capms_settings_updated', array( __CLASS__, 'sync_htaccess' ), 10, 0 );

			if ( ! is_admin() ) {
				add_action( 'wp_enqueue_scripts', array( $this, 'capms_frontend_css' ), 100 );
			}

			if ( ! is_admin() && 'picture' === Capms_Settings::get( 'delivery_method' ) ) {
				add_filter( 'the_content', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'post_thumbnail_html', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'widget_text', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'widget_block_content', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'wp_get_attachment_image', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'woocommerce_single_product_image_thumbnail_html', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'woocommerce_product_get_image', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'woocommerce_cart_item_thumbnail', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'get_custom_logo', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'get_header_image_tag', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'render_block', array( $this, 'capms_filter_html' ), 999 );
				add_filter( 'rest_prepare_post', array( $this, 'capms_filter_rest_post' ), 999, 3 );
				add_filter( 'rest_prepare_page', array( $this, 'capms_filter_rest_post' ), 999, 3 );
			}

			if ( ! is_admin() && ( Capms_Settings::get( 'webm_enabled' ) || Capms_Settings::get( 'video_poster' ) ) ) {
				add_filter( 'wp_video_shortcode', array( $this, 'capms_video_add_webm' ), 10, 2 );
				add_filter( 'render_block_core/video', array( $this, 'capms_video_block_add_webm' ), 10, 1 );
			}

			if ( ! is_admin() && Capms_Settings::get( 'gif_to_video' ) ) {
				add_filter( 'the_content', array( $this, 'capms_filter_gifs' ), 998 );
				add_filter( 'post_thumbnail_html', array( $this, 'capms_filter_gifs' ), 998 );
				add_filter( 'widget_text', array( $this, 'capms_filter_gifs' ), 998 );
				add_filter( 'widget_block_content', array( $this, 'capms_filter_gifs' ), 998 );
				add_filter( 'wp_get_attachment_image', array( $this, 'capms_filter_gifs' ), 998 );
			}
		}

		/**
		 * Front-end CSS for responsive Next-Gen pictures and converted GIF videos.
		 *
		 * @since 1.0.2
		 * @return void
		 */
		public function capms_frontend_css() {
			$css = ".capms-gif { max-width: 100%; height: auto; display: inline-block; vertical-align: middle; }\n.capms-picture { display: inline-block; max-width: 100%; }\n.capms-picture.alignleft { float: left; margin: 0.5em 1.5em 1em 0; }\n.capms-picture.alignright { float: right; margin: 0.5em 0 1em 1.5em; }\n.capms-picture.aligncenter { display: block; margin-left: auto; margin-right: auto; clear: both; }\n.capms-picture img { max-width: 100%; height: auto; }";
			wp_register_style( 'capms-frontend', false, array(), defined( 'CAPMS_VERSION' ) ? CAPMS_VERSION : '1.0.4' );
			wp_enqueue_style( 'capms-frontend' );
			wp_add_inline_style( 'capms-frontend', $css );
		}

		/**
		 * Write or remove our block in uploads/.htaccess to match settings.
		 *
		 * @since 0.0.1
		 * @return bool
		 */
		public static function sync_htaccess() {
			$enabled = 'htaccess' === Capms_Settings::get( 'delivery_method' ) && ( Capms_Settings::get( 'webp_enabled' ) || Capms_Settings::get( 'avif_enabled' ) );
			return $enabled ? self::write_htaccess_rules() : self::remove_htaccess_rules();
		}

		/**
		 * uploads/.htaccess path.
		 *
		 * @since 0.0.1
		 * @return string
		 */
		private static function htaccess_path() {
			$uploads = wp_get_upload_dir();
			return trailingslashit( $uploads['basedir'] ) . '.htaccess';
		}

		/**
		 * Serve photo.jpg.avif / photo.jpg.webp in place of photo.jpg when
		 * the browser advertises support and the file exists. AVIF wins
		 * when both exist. Vary: Accept keeps CDNs/proxies from caching
		 * the wrong variant for other browsers.
		 *
		 * @since 0.0.1
		 * @return bool
		 */
		public static function write_htaccess_rules() {
			require_once ABSPATH . 'wp-admin/includes/misc.php';

			$rules = array(
				'<IfModule mod_rewrite.c>',
				'RewriteEngine On',
			);

			if ( Capms_Settings::get( 'avif_enabled' ) ) {
				$rules = array_merge(
					$rules,
					array(
						'RewriteCond %{HTTP_ACCEPT} image/avif',
						'RewriteCond %{REQUEST_FILENAME} \.(jpe?g|png)$ [NC]',
						'RewriteCond %{REQUEST_FILENAME}.avif -f',
						'RewriteRule ^(.+)\.(jpe?g|png)$ $1.$2.avif [NC,T=image/avif,E=capms_nextgen:1,L]',
					)
				);
			}

			if ( Capms_Settings::get( 'webp_enabled' ) ) {
				$rules = array_merge(
					$rules,
					array(
						'RewriteCond %{HTTP_ACCEPT} image/webp',
						'RewriteCond %{REQUEST_FILENAME} \.(jpe?g|png)$ [NC]',
						'RewriteCond %{REQUEST_FILENAME}.webp -f',
						'RewriteRule ^(.+)\.(jpe?g|png)$ $1.$2.webp [NC,T=image/webp,E=capms_nextgen:1,L]',
					)
				);
			}

			$rules = array_merge(
				$rules,
				array(
					'</IfModule>',
					'<IfModule mod_headers.c>',
					'Header append Vary Accept env=REDIRECT_capms_nextgen',
					'<FilesMatch "\.(jpe?g|png|webp|avif)$">',
					'Header append Vary Accept',
					'</FilesMatch>',
					'</IfModule>',
					'<IfModule mod_mime.c>',
					'AddType image/webp .webp',
					'AddType image/avif .avif',
					'AddType video/webm .webm',
					'</IfModule>',
				)
			);

			return (bool) insert_with_markers( self::htaccess_path(), self::HTACCESS_MARKER, $rules );
		}

		/**
		 * Remove our block from uploads/.htaccess.
		 *
		 * @since 0.0.1
		 * @return bool
		 */
		public static function remove_htaccess_rules() {
			$path = self::htaccess_path();
			if ( ! file_exists( $path ) ) {
				return true;
			}
			require_once ABSPATH . 'wp-admin/includes/misc.php';
			return (bool) insert_with_markers( $path, self::HTACCESS_MARKER, array() );
		}

		/**
		 * Are our rules currently present in uploads/.htaccess?
		 *
		 * @since 0.0.1
		 * @return bool
		 */
		public static function htaccess_active() {
			$path = self::htaccess_path();
			if ( ! file_exists( $path ) ) {
				return false;
			}
			$content = (string) file_get_contents( $path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			return false !== strpos( $content, '# BEGIN ' . self::HTACCESS_MARKER ) && false !== strpos( $content, 'RewriteRule' );
		}

		/**
		 * Wrap every <img> pointing into uploads in a <picture> with
		 * AVIF/WebP <source>s for whichever variants exist on disk.
		 *
		 * @since 0.0.1
		 * @param string $html HTML.
		 * @return string
		 */
		public function capms_filter_html( $html ) {
			if ( ! is_string( $html ) || false === stripos( $html, '<img' ) || is_feed() ) {
				return $html;
			}

			// Leave <img> already inside a <picture> alone.
			$parts = preg_split( '#(<picture\b.*?</picture>)#is', $html, -1, PREG_SPLIT_DELIM_CAPTURE );
			foreach ( $parts as $i => $part ) {
				if ( 0 === stripos( $part, '<picture' ) ) {
					continue;
				}
				$parts[ $i ] = preg_replace_callback( '#<img\b[^>]*>#i', array( $this, 'build_picture' ), $part );
			}

			return implode( '', $parts );
		}

		/**
		 * Filter REST API responses to deliver Next-Gen pictures in rendered post/page content.
		 *
		 * @since 1.0.2
		 * @param WP_REST_Response $response Response object.
		 * @param WP_Post          $post     Post object.
		 * @param WP_REST_Request  $request  Request object.
		 * @return WP_REST_Response
		 */
		public function capms_filter_rest_post( $response, $post, $request ) {
			unset( $post );
			if ( $request instanceof WP_REST_Request && 'edit' === $request->get_param( 'context' ) ) {
				return $response;
			}
			if ( ! is_wp_error( $response ) && is_object( $response ) && method_exists( $response, 'get_data' ) && method_exists( $response, 'set_data' ) ) {
				$data = $response->get_data();
				if ( isset( $data['content']['rendered'] ) && is_string( $data['content']['rendered'] ) ) {
					$data['content']['rendered'] = $this->capms_filter_html( $data['content']['rendered'] );
					$response->set_data( $data );
				}
			}
			return $response;
		}

		/**
		 * Build the <picture> for one <img>.
		 *
		 * @since 0.0.1
		 * @param array $match Regex match.
		 * @return string
		 */
		private function build_picture( $match ) {
			$img = $match[0];

			if ( false !== strpos( $img, 'data-capms-skip' ) ) {
				return $img;
			}

			$src    = $this->get_attr( $img, 'src' );
			$srcset = $this->get_attr( $img, 'srcset' );
			$sizes  = $this->get_attr( $img, 'sizes' );

			if ( ! $src || ! preg_match( '#\.(jpe?g|png)(\?.*)?$#i', $src ) ) {
				return $img;
			}

			$sources = '';
			$formats = array();
			if ( Capms_Settings::get( 'avif_enabled' ) ) {
				$formats['avif'] = 'image/avif';
			}
			if ( Capms_Settings::get( 'webp_enabled' ) ) {
				$formats['webp'] = 'image/webp';
			}

			foreach ( $formats as $ext => $type ) {
				$set = $this->map_srcset( $srcset ? $srcset : $src, $ext );
				if ( '' === $set ) {
					continue;
				}
				$sources .= sprintf(
					'<source type="%1$s" srcset="%2$s"%3$s>',
					esc_attr( $type ),
					esc_attr( $set ),
					$sizes ? ' sizes="' . esc_attr( $sizes ) . '"' : ''
				);
			}

			if ( '' === $sources ) {
				return $img;
			}

			// Extract any alignment or float classes from the img to apply to the picture wrapper.
			$img_class       = $this->get_attr( $img, 'class' );
			$picture_classes = array( 'capms-picture' );
			if ( $img_class ) {
				$classes = preg_split( '/\s+/', trim( $img_class ) );
				foreach ( array( 'alignleft', 'alignright', 'aligncenter', 'alignnone' ) as $align_class ) {
					if ( in_array( $align_class, $classes, true ) ) {
						$picture_classes[] = $align_class;
					}
				}
			}
			$picture_class_attr = esc_attr( implode( ' ', array_unique( $picture_classes ) ) );

			return '<picture class="' . $picture_class_attr . '">' . $sources . $img . '</picture>';
		}

		/**
		 * Map each URL in a srcset to its Next Generation sibling. Candidates
		 * without a sibling on disk are dropped; if none have one, ''.
		 *
		 * @since 0.0.1
		 * @param string $srcset srcset (or single URL).
		 * @param string $ext    webp|avif.
		 * @return string
		 */
		private function map_srcset( $srcset, $ext ) {
			$candidates = array_filter( array_map( 'trim', explode( ',', $srcset ) ) );
			if ( empty( $candidates ) ) {
				return '';
			}

			$out = array();
			foreach ( $candidates as $candidate ) {
				$pieces     = preg_split( '/\s+/', $candidate, 2 );
				$url        = $pieces[0];
				$descriptor = isset( $pieces[1] ) ? ' ' . $pieces[1] : '';

				$path = $this->url_to_path( $url );
				if ( $path && is_file( $path . '.' . $ext ) ) {
					$out[] = strtok( $url, '?' ) . '.' . $ext . $descriptor;
				}
			}

			// Do not return a partial srcset if intermediate candidate sizes were skipped/deleted
			if ( count( $candidates ) > 1 && count( $out ) < count( $candidates ) ) {
				return '';
			}

			return implode( ', ', $out );
		}

		/**
		 * Convert an uploads URL to an absolute path (false otherwise).
		 *
		 * @since 0.0.1
		 * @param string $url URL.
		 * @return string|false
		 */
		private function url_to_path( $url ) {
			if ( null === $this->uploads ) {
				$this->uploads = wp_get_upload_dir();
			}

			$url     = strtok( html_entity_decode( $url ), '?' );
			$baseurl = set_url_scheme( $this->uploads['baseurl'] );
			$url     = set_url_scheme( $url );

			if ( 0 !== strpos( $url, $baseurl ) ) {
				return false;
			}

			$relative = rawurldecode( substr( $url, strlen( $baseurl ) ) );
			if ( false !== strpos( $relative, '..' ) ) {
				return false;
			}

			return untrailingslashit( $this->uploads['basedir'] ) . $relative;
		}

		/**
		 * Read one attribute value from a tag.
		 *
		 * @since 0.0.1
		 * @param string $tag  Tag HTML.
		 * @param string $attr Attribute.
		 * @return string
		 */
		private function get_attr( $tag, $attr ) {
			if ( preg_match( '#\s' . preg_quote( $attr, '#' ) . '\s*=\s*(["\'])(.*?)\1#is', $tag, $m ) ) {
				return $m[2];
			}
			return '';
		}

		/**
		 * Add the generated poster image to <video> tags that have none.
		 *
		 * @since 0.1.0
		 * @param string $html HTML.
		 * @return string
		 */
		private function inject_poster( $html ) {
			if ( ! Capms_Settings::get( 'video_poster' ) || ! is_string( $html ) || false === stripos( $html, '<video' ) ) {
				return $html;
			}

			return preg_replace_callback(
				'#<video\b[^>]*>#i',
				function ( $m ) use ( $html ) {
					$tag = $m[0];
					if ( preg_match( '#\sposter\s*=#i', $tag ) ) {
						return $tag;
					}

					$src = $this->get_attr( $tag, 'src' );
					if ( ! $src && preg_match( '#<source\b[^>]*src=(["\'])(.*?)\1#i', $html, $sm ) ) {
						$src = $sm[2];
					}
					if ( ! $src ) {
						return $tag;
					}

					$path = $this->url_to_path( $src );
					if ( ! $path || ! is_file( $path . '.poster.jpg' ) ) {
						return $tag;
					}

					return preg_replace( '#<video\b#i', '<video poster="' . esc_url( strtok( $src, '?' ) . '.poster.jpg' ) . '"', $tag, 1 );
				},
				$html
			);
		}

		/**
		 * Swap animated GIFs that have an MP4 / WebM companion for a muted,
		 * looping <video>. The original <img> stays inside as a fallback.
		 *
		 * @since 0.1.0
		 * @param string $html HTML.
		 * @return string
		 */
		public function capms_filter_gifs( $html ) {
			if ( ! is_string( $html ) || false === stripos( $html, '.gif' ) || false === stripos( $html, '<img' ) || is_feed() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ( function_exists( 'wp_is_json_request' ) && wp_is_json_request() ) ) {
				return $html;
			}

			// Leave <img> already inside a <video> / <picture> alone.
			$parts = preg_split( '#(<video\b.*?</video>|<picture\b.*?</picture>)#is', $html, -1, PREG_SPLIT_DELIM_CAPTURE );
			foreach ( $parts as $i => $part ) {
				if ( 0 === stripos( $part, '<video' ) || 0 === stripos( $part, '<picture' ) ) {
					continue;
				}
				$parts[ $i ] = preg_replace_callback( '#<img\b[^>]*>#i', array( $this, 'build_gif_video' ), $part );
			}

			return implode( '', $parts );
		}

		/**
		 * Build the <video> for one GIF <img>.
		 *
		 * @since 0.1.0
		 * @param array $match Regex match.
		 * @return string
		 */
		private function build_gif_video( $match ) {
			$img = $match[0];

			if ( false !== strpos( $img, 'data-capms-skip' ) ) {
				return $img;
			}

			$src = $this->get_attr( $img, 'src' );
			if ( ! $src || ! preg_match( '#\.gif(\?.*)?$#i', $src ) ) {
				return $img;
			}

			$path = $this->url_to_path( $src );
			if ( ! $path || ! is_file( $path . '.mp4' ) ) {
				return $img;
			}

			$base    = strtok( $src, '?' );
			$sources = '';
			if ( is_file( $path . '.webm' ) ) {
				$sources .= '<source src="' . esc_url( $base . '.webm' ) . '" type="video/webm" />';
			}
			$sources .= '<source src="' . esc_url( $base . '.mp4' ) . '" type="video/mp4" />';

			$class = trim( 'capms-gif ' . $this->get_attr( $img, 'class' ) );
			$attrs = ' class="' . esc_attr( $class ) . '" style="max-width:100%;height:auto;"';
			foreach ( array( 'width', 'height' ) as $dim ) {
				$value = $this->get_attr( $img, $dim );
				if ( '' !== $value ) {
					$attrs .= ' ' . $dim . '="' . esc_attr( $value ) . '"';
				}
			}
			$alt = $this->get_attr( $img, 'alt' );
			if ( '' !== $alt ) {
				$attrs .= ' role="img" aria-label="' . esc_attr( $alt ) . '"';
			}

			return '<video' . $attrs . ' autoplay loop muted playsinline preload="metadata">' . $sources . $img . '</video>';
		}

		/**
		 * Nginx rules for AVIF / WebP delivery (shown in the admin so
		 * people on Nginx get the same "same URL" delivery as .htaccess).
		 *
		 * @since 0.1.0
		 * @return string
		 */
		public static function get_nginx_snippet() {
			$avif = (bool) Capms_Settings::get( 'avif_enabled' );
			$webp = (bool) Capms_Settings::get( 'webp_enabled' );

			if ( ! $avif && ! $webp ) {
				return '# Turn on WebP and / or AVIF in Image Settings to get Nginx rules.';
			}

			$uploads = wp_get_upload_dir();
			$path    = '/' . trim( (string) wp_parse_url( $uploads['baseurl'], PHP_URL_PATH ), '/' );
			$regex   = preg_quote( $path, '#' );

			$lines   = array();
			$lines[] = '# Captain Media Shield - serve AVIF / WebP from the same image URL.';
			$lines[] = '';
			$lines[] = '# 1) Add the map block(s) inside the http { } context';
			$lines[] = '#    (for example in /etc/nginx/conf.d/captain-media-shield.conf).';
			$try     = array();
			if ( $avif ) {
				$lines[] = 'map $http_accept $capms_avif {';
				$lines[] = '    default          ".capms-none";';
				$lines[] = '    "~*image/avif"   ".avif";';
				$lines[] = '}';
				$try[]   = '$uri$capms_avif';
			}
			if ( $webp ) {
				$lines[] = 'map $http_accept $capms_webp {';
				$lines[] = '    default          ".capms-none";';
				$lines[] = '    "~*image/webp"   ".webp";';
				$lines[] = '}';
				$try[]   = '$uri$capms_webp';
			}
			$lines[] = '';
			$lines[] = '# 2) In your server { } block, declare Vary Accept so upstream caches separate formats:';
			$lines[] = 'add_header Vary Accept;';
			$lines[] = '';
			$lines[] = '# 3) Add this location block inside the same server { } block, then reload Nginx.';
			$lines[] = '#    Make sure your mime.types file contains image/avif (avif) and image/webp (webp).';
			$lines[] = 'location ~* ^' . $regex . '/.+\.(jpe?g|png)$ {';
			$lines[] = '    try_files ' . implode( ' ', $try ) . ' $uri =404;';
			$lines[] = '}';
			$lines[] = '';
			$lines[] = '# 4) Block direct web access to original backups on Nginx:';
			$lines[] = 'location ^~ ' . $path . '/' . CAPMS_BACKUP_DIR_NAME . ' {';
			$lines[] = '    deny all;';
			$lines[] = '    return 403;';
			$lines[] = '}';

			return implode( "\n", $lines );
		}

		/**
		 * [video] shortcode: offer the WebM copy first when it exists.
		 *
		 * @since 0.0.1
		 * @param string $output Shortcode HTML.
		 * @param array  $atts   Attributes.
		 * @return string
		 */
		public function capms_video_add_webm( $output, $atts ) {
			unset( $atts );
			return $this->inject_webm_sources( $this->inject_poster( $output ) );
		}

		/**
		 * core/video block: same as the shortcode.
		 *
		 * @since 0.0.1
		 * @param string $content Block HTML.
		 * @return string
		 */
		public function capms_video_block_add_webm( $content ) {
			return $this->inject_webm_sources( $this->inject_poster( $content ) );
		}

		/**
		 * Turn <video src="x.mp4"> / <source src="x.mp4"> into an extra
		 * <source type="video/webm" src="x.mp4.webm"> placed first.
		 *
		 * @since 0.0.1
		 * @param string $html HTML.
		 * @return string
		 */
		private function inject_webm_sources( $html ) {
			if ( ! Capms_Settings::get( 'webm_enabled' ) || ! is_string( $html ) || false === stripos( $html, '<video' ) || false !== stripos( $html, 'video/webm' ) ) {
				return $html;
			}

			return preg_replace_callback(
				'#(<video\b[^>]*>)#i',
				function ( $m ) use ( $html ) {
					$tag = $m[1];
					$src = $this->get_attr( $tag, 'src' );

					if ( ! $src && preg_match( '#<source\b[^>]*src=(["\'])(.*?)\1#i', $html, $sm ) ) {
						$src = $sm[2];
					}
					if ( ! $src ) {
						return $tag;
					}

					$path = $this->url_to_path( $src );
					if ( ! $path || ! is_file( $path . '.webm' ) ) {
						return $tag;
					}

					$webm = strtok( $src, '?' ) . '.webm';
					$out  = '<source type="video/webm" src="' . esc_url( $webm ) . '" />';

					// A src attribute on <video> wins over <source>, so move it
					// into a <source> after the WebM one.
					if ( $this->get_attr( $tag, 'src' ) ) {
						$tag  = preg_replace( '#\ssrc\s*=\s*(["\']).*?\1#i', '', $tag );
						$out .= '<source src="' . esc_url( $src ) . '" />';
					}

					return $tag . $out;
				},
				$html
			);
		}
	}

	Capms_Delivery::get_instance();
}
