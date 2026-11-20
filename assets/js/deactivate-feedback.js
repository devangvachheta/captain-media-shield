/**
 * Captain Media Shield - Deactivation Feedback Modal Script
 */

( function ( $ ) {
	'use strict';

	$( document ).ready( function () {

		if ( typeof capmsDeactivate === 'undefined' ) {
			return;
		}

		var ajaxUrl        = capmsDeactivate.ajax_url;
		var nonce          = capmsDeactivate.nonce;
		var deactivateHref = '';
		var isSubmitting   = false;
		var AJAX_TIMEOUT   = 3500;
		var redirectTimer  = null;

		/* ── Intercept Deactivate Link ───────────────────── */
		$( document ).on(
			'click',
			'tr[data-slug="captain-media-shield"] .deactivate a, tr[data-plugin*="captain-media-shield.php"] .deactivate a',
			function ( e ) {
				e.preventDefault();
				deactivateHref = $( this ).attr( 'href' );
				openModal();
			}
		);

		function openModal() {
			isSubmitting = false;
			$( '#capms-submit-btn .capms-btn-spinner' ).hide();
			$( '#capms-submit-btn .capms-btn-text' ).show();
			$( '#capms-deactivate-overlay' ).fadeIn( 160 );
		}

		function closeModal() {
			$( '#capms-deactivate-overlay' ).fadeOut( 130 );
		}

		function doRedirect() {
			if ( redirectTimer ) {
				clearTimeout( redirectTimer );
				redirectTimer = null;
			}
			closeModal();
			if ( deactivateHref ) {
				window.location.href = deactivateHref;
			}
		}

		/* ── Close handlers ─────────────────────────────── */
		$( document ).on( 'click', '#capms-modal-close', function () {
			if ( ! isSubmitting ) {
				closeModal();
			}
		} );

		$( document ).on( 'click', '#capms-deactivate-overlay', function ( e ) {
			if ( ! isSubmitting && $( e.target ).is( '#capms-deactivate-overlay' ) ) {
				closeModal();
			}
		} );

		/* ── Thumbs Toggle ───────────────────────────────── */
		$( document ).on( 'click', '.capms-thumb-card', function () {
			if ( isSubmitting ) {
				return;
			}
			$( '.capms-thumb-card' ).removeClass( 'capms-thumb-active' );
			$( this ).addClass( 'capms-thumb-active' );

			var val = $( this ).data( 'val' );

			if ( val === 'notlike' ) {
				$( '#capms-like-view' ).slideUp( 140 );
				$( '#capms-reason-view' ).slideDown( 160 );
			} else {
				$( '#capms-reason-view' ).slideUp( 140 );
				$( '#capms-like-view' ).slideDown( 160 );
				$( 'input[name="capms_reason"]' ).prop( 'checked', false );
				$( '#capms-reason-message-wrap' ).hide();
				$( '#capms-reason-message' ).val( '' );
			}
		} );

		/* ── Reason Radio Selection ─────────────────────── */
		$( document ).on( 'change', 'input[name="capms_reason"]', function () {
			var reason = $( this ).val();
			var $wrap  = $( '#capms-reason-message-wrap' );
			var $msg   = $( '#capms-reason-message' );

			var placeholders = {
				found_better:           'Which plugin did you choose? (optional)',
				could_not_work:         'What went wrong with the optimization? (optional)',
				storage_backup:         'What storage issue did you encounter? (optional)',
				missing_features:       'Which feature did you miss? (optional)',
				other:                  'Please share what happened... (optional)',
				temporary_deactivation: 'Want to share anything else? (optional)'
			};

			$msg.attr( 'placeholder', placeholders[ reason ] || 'Want to share anything else? (optional)' );
			$wrap.slideDown( 140 );
		} );

		/* ── Submit & Deactivate ────────────────────────── */
		$( document ).on( 'click', '#capms-submit-btn', function ( e ) {
			e.preventDefault();
			if ( isSubmitting ) {
				return;
			}
			isSubmitting = true;

			$( '#capms-submit-btn, #capms-skip-btn' ).prop( 'disabled', true );
			$( '#capms-submit-btn .capms-btn-text' ).hide();
			$( '#capms-submit-btn .capms-btn-spinner' ).show();

			var activeThumb = $( '.capms-thumb-card.capms-thumb-active' ).data( 'val' ) || 'like';
			var issueType   = '';
			var message     = '';

			if ( activeThumb === 'like' ) {
				message = $.trim( $( '#capms-like-message' ).val() );
			} else {
				var reason = $( 'input[name="capms_reason"]:checked' ).val() || '';
				issueType  = reason;
				if ( reason === 'other' ) {
					message = $.trim( $( '#capms-reason-message' ).val() );
				} else {
					message = $.trim( $( '#capms-reason-message' ).val() ) || reason;
				}
			}

			// Safety Hard-Limit: Max 1.5 seconds
			redirectTimer = setTimeout( function () {
				doRedirect();
			}, 1500 );

			$.ajax( {
				url:      ajaxUrl,
				type:     'POST',
				timeout:  AJAX_TIMEOUT,
				data: {
					action:     'capms_deactive_feedback',
					nonce:      nonce,
					like_it:    activeThumb,
					issue_type: issueType,
					message:    message,
				}
			} ).always( function () {
				doRedirect();
			} );
		} );

		/* ── Skip & Deactivate ──────────────────────────── */
		$( document ).on( 'click', '#capms-skip-btn', function ( e ) {
			e.preventDefault();
			if ( isSubmitting ) {
				return;
			}
			isSubmitting = true;

			$( '#capms-submit-btn, #capms-skip-btn' ).prop( 'disabled', true );
			doRedirect();
		} );

	} );
} )( jQuery );
