/**
 * WordPress dependencies
 */
import {
	Dropdown,
	Popover,
	SearchControl,
	ToolbarButton,
	ToolbarGroup,
} from '@wordpress/components';
import { BlockControls } from '@wordpress/block-editor';
import { useDispatch } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { applyFilters } from '@wordpress/hooks';
import { store as noticesStore } from '@wordpress/notices';

/**
 * Internal dependencies
 */
import DeleteIcon from './components/delete-icon.jsx';
import IconResults from './components/icon-results.jsx';
import { getFontAwesomeIcons } from './utils/api';
import { convertResponseToClassnames } from './utils/helpers';
import './editor.css';

export const IconPickerControl = ( {
	onChange,
	icon,
	displayIconPreview = true,
	displayAsPopover = true,
	displayDeleteIcon = false,
	handleRemove,
} ) => {
	const [ isOpen, setOpen ] = useState( false );
	const [ searchInput, setSearchInput ] = useState( '' );
	const [ searchResults, setSearchResults ] = useState( [] );
	const [ popoverAnchor, setPopoverAnchor ] = useState();

	const { createNotice } = useDispatch( noticesStore );

	const allowedFamilyStyles = applyFilters(
		'yard.fontawesome-family-styles',
		[
			{ family: 'classic', style: 'solid' },
			{ family: 'classic', style: 'regular' },
			{ family: 'classic', style: 'light' },
			{ family: 'classic', style: 'thin' },
			{ family: 'classic', style: 'brands' },
			{ family: 'duotone', style: 'solid' },
			{ family: 'sharp', style: 'solid' },
			{ family: 'sharp', style: 'regular' },
			{ family: 'sharp', style: 'light' },
			{ family: 'sharp', style: 'thin' },
		]
	);

	const searchFontAwesomeIcons = async ( searchValue ) => {
		try {
			const response = await getFontAwesomeIcons( searchValue );
			if ( ! response ) {
				return;
			}

			const icons = response?.data?.searchPaginated?.icons;
			if ( response.errors || ! icons ) {
				throw new Error( 'Font Awesome search failed' );
			}

			const result = icons.reduce( ( iconResults, iconData ) => {
				convertResponseToClassnames(
					iconData,
					allowedFamilyStyles
				).forEach( ( value ) => {
					iconResults.push( value );
				} );

				return iconResults;
			}, [] );

			setSearchResults( result );
			setOpen( true );
		} catch ( err ) {
			setSearchResults( [] );
			setOpen( false );
			return showErrorNotice();
		}
	};

	const showErrorNotice = () => {
		createNotice(
			'error',
			__(
				'Momenteel kunnen er geen iconen worden opgehaald, probeer het later nog een keer.'
			),
			{
				isDismissible: true,
				type: 'snackbar',
				id: 'icon-picker-control-error',
			}
		);
	};

	const handleIconClick = ( clickedIcon ) => {
		onChange( clickedIcon );
		setSearchInput( () => '' );
		setOpen( () => false );
	};

	return (
		<>
			{ displayIconPreview && icon && (
				<i className={ icon + ' icon-picker-control-preview-icon' }></i>
			) }

			<SearchControl
				placeholder={ __( 'Zoek een icoon' ) }
				value={ searchInput }
				help={ __( 'Gebruik Engelse termen om een icoon te zoeken.' ) }
				onChange={ ( searchValue ) => {
					setSearchInput( searchValue );
					searchFontAwesomeIcons( searchValue );
				} }
				ref={ setPopoverAnchor }
				__nextHasNoMarginBottom
			/>

			{ displayAsPopover && searchInput && isOpen && (
				<Popover
					anchor={ popoverAnchor }
					title={ __( 'Kies een icoon' ) }
					onClose={ () => setOpen( false ) }
					focusOnMount={ false }
				>
					<IconResults
						searchResults={ searchResults }
						handleIconClick={ handleIconClick }
					/>
				</Popover>
			) }

			{ ! displayAsPopover && searchInput && (
				<IconResults
					searchResults={ searchResults }
					handleIconClick={ handleIconClick }
				/>
			) }

			{ displayDeleteIcon && icon && (
				<DeleteIcon handleRemove={ handleRemove } />
			) }
		</>
	);
};

export const IconPickerControlInspector = ( {
	icon,
	onChange,
	displayDeleteIcon = false,
	handleRemove,
} ) => {
	return (
		<IconPickerControl
			icon={ icon }
			onChange={ onChange }
			displayIconPreview={ true }
			displayAsPopover={ true }
			displayDeleteIcon={ displayDeleteIcon }
			handleRemove={ handleRemove }
		/>
	);
};

export const IconPickerControlToolbar = ( { icon, onChange } ) => {
	return (
		<BlockControls>
			<Dropdown
				contentClassName="icon-picker-control-popover"
				renderToggle={ ( { isOpen, onToggle } ) => (
					<ToolbarGroup>
						<ToolbarButton
							onClick={ onToggle }
							aria-expanded={ isOpen }
						>
							{ __( 'Kies icoon' ) }
						</ToolbarButton>
					</ToolbarGroup>
				) }
				renderContent={ () => (
					<IconPickerControl
						icon={ icon }
						onChange={ onChange }
						displayIconPreview={ false }
						displayAsPopover={ false }
					/>
				) }
			/>
		</BlockControls>
	);
};
