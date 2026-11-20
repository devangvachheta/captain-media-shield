/**
 * Captain Media Shield - Rating Prompt Interactive Logic
 */

( function ( $ ) {
	'use strict';

	$( document ).ready( function () {
		var $card = $( '#capms-rating-card' );
		if ( ! $card.length || typeof capmsRatingData === 'undefined' ) {
			return;
		}

		var ajaxUrl         = capmsRatingData.ajax_url;
		var nonce           = capmsRatingData.nonce;
		var selectedRate    = 0;
		var ratingSubmitted = false;
		var i18n            = capmsRatingData.i18n || {};
		var sendingText     = i18n.sending || 'Sending…';
		var thankYouText    = i18n.thank_you || 'Thank you! ❤️';

		function closeCard() {
			$card.css( {
				transform: 'translateY(20px) scale(0.95)',
				opacity: '0',
				transition: 'all 0.22s ease',
			} );
			setTimeout( function () {
				$card.remove();
			}, 240 );
		}

		function sendRating( rating, feedback, callback ) {
			if ( ratingSubmitted ) {
				if ( typeof callback === 'function' ) {
					callback();
				}
				return;
			}
			ratingSubmitted = true;
			var consent = $( '#capms-consent-checkbox' ).is( ':checked' ) ? '1' : '0';
			var data = {
				action: 'capms_submit_rating',
				nonce: nonce,
				rating: rating,
				consent: consent,
			};
			if ( feedback ) {
				data.feedback = feedback;
			}
			$.post( ajaxUrl, data ).always( function () {
				if ( typeof callback === 'function' ) {
					callback();
				}
			} );
		}

		$card.on( 'click', '.capms-scale-btn', function () {
			selectedRate = parseInt( $( this ).data( 'rating' ), 10 ) || 0;
			if ( selectedRate < 1 || selectedRate > 5 ) {
				return;
			}

			// If high rating (4-5), submit rating immediately.
			// If low rating (1-3), wait for feedback step so it is sent only once with feedback.
			if ( selectedRate >= 4 ) {
				sendRating( selectedRate, '' );
			}

			$( '#capms-step-ask' ).slideUp( 160, function () {
				if ( selectedRate >= 4 ) {
					$( '#capms-step-high' ).fadeIn( 180 );
				} else {
					$( '#capms-step-low' ).fadeIn( 180 );
				}
			} );
		} );

		$card.on( 'click', '#capms-btn-submit-feedback', function () {
			var feedback = $( '#capms-feedback-text' ).val() || '';
			var $btn     = $( this );

			$btn.prop( 'disabled', true ).text( sendingText );

			sendRating( selectedRate, feedback, function () {
				$btn.text( thankYouText );
				setTimeout( closeCard, 1000 );
			} );
		} );

		$card.on( 'click', '#capms-btn-wporg', function () {
			setTimeout( closeCard, 800 );
		} );

		$card.on( 'click', '#capms-btn-high-done', function () {
			closeCard();
		} );

		$card.on( 'click', '#capms-btn-low-done', function () {
			if ( ! ratingSubmitted && selectedRate >= 1 && selectedRate <= 5 ) {
				sendRating( selectedRate, '' );
			}
			closeCard();
		} );

		$card.on( 'click', '#capms-rate-close', function () {
			if ( ! ratingSubmitted && selectedRate >= 1 && selectedRate <= 5 ) {
				sendRating( selectedRate, '' );
			}
			$.post( ajaxUrl, {
				action: 'capms_dismiss_rating',
				nonce: nonce,
				type: 'later',
			} );
			closeCard();
		} );

		$card.on( 'click', '#capms-action-later', function () {
			$.post( ajaxUrl, {
				action: 'capms_dismiss_rating',
				nonce: nonce,
				type: 'later',
			} );
			closeCard();
		} );

		$card.on( 'click', '#capms-action-never', function () {
			$.post( ajaxUrl, {
				action: 'capms_dismiss_rating',
				nonce: nonce,
				type: 'never',
			} );
			closeCard();
		} );
	} );
} )( jQuery );
