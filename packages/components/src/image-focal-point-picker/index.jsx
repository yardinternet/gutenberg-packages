/**
 * WordPress dependencies
 */
import { FocalPointPicker } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * External dependencies
 */
import { useMedia } from '@yardinternet/gutenberg-hooks';

export const ImageFocalPointPicker = ( {
	id,
	size = 'full',
	value,
	onChange,
	label = __( 'Kies het focuspunt van de afbeelding' ),
} ) => {
	const { media } = useMedia( id );
	const url =
		media?.media_details?.sizes?.[ size ]?.source_url ?? media?.source_url;

	if ( ! url ) {
		return null;
	}

	return (
		<FocalPointPicker
			label={ label }
			url={ url }
			value={ value ?? { x: 0.5, y: 0.5 } }
			onChange={ onChange }
			onDrag={ onChange }
		/>
	);
};
