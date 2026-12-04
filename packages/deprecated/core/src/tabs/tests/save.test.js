/**
 * WordPress dependencies
 */
import {
	createBlock,
	getBlockDefaultClassName,
	hasBlockSupport,
	parse,
	registerBlockType,
	serialize,
	unregisterBlockType,
} from '@wordpress/blocks';
import { addFilter, removeFilter } from '@wordpress/hooks';

/**
 * Internal dependencies
 */
import * as tabs from '..';
import * as tab from '../tab';

// @wordpress/block-editor doesn't load in jest; these are the exact save helpers it exports.
jest.mock( '@wordpress/block-editor', () => {
	const {
		__unstableGetBlockProps,
		__unstableGetInnerBlocksProps,
	} = require( '@wordpress/blocks' );
	const useBlockProps = () => ( {} );
	useBlockProps.save = __unstableGetBlockProps;
	const InnerBlocks = () => null;
	InnerBlocks.Content = () => __unstableGetInnerBlocksProps().children;
	return { useBlockProps, InnerBlocks };
} );

jest.mock( '@yardinternet/gutenberg-editor-components', () =>
	require( '../../../../editor-components/src/api-version-3' )
);

const createTabs = ( tabId ) => {
	const tabBlock = createBlock( tab.name, {
		id: tabId,
		title: 'Titel',
		defaultTab: tabId,
	} );

	return createBlock(
		tabs.name,
		{ defaultTab: tabId, innerblocks: [ tabBlock ] },
		[ tabBlock ]
	);
};

// Markup saved by the tabs block before the fixed container id was dropped.
const savedWithFixedId = ( { align, className } ) =>
	[
		`<!-- wp:yard-blocks/tabs {"defaultTab":"tab-a","innerblocks":[{"clientId":"a883de73-80b6-4248-bccc-7100495c9e25","name":"yard-blocks/tabs-tab","isValid":true,"attributes":{"id":"tab-a","title":"Titel","defaultTab":"tab-a"},"innerBlocks":[]}]${ align }} -->`,
		`<div id="tab-container" class="${ className }"><ul class="nav nav-tabs" role="tablist"><li role="presentation" class="nav-item"><button class="nav-link active" data-target="#tab-panel-tab-a" role="tab" data-toggle="tab">Titel</button></li></ul><div class="tab-content"><!-- wp:yard-blocks/tabs-tab {"id":"tab-a","title":"Titel","defaultTab":"tab-a"} -->`,
		'<div role="tabpanel" class="wp-block-yard-blocks-tabs-tab active show tab-pane fade" id="tab-panel-tab-a"></div>',
		'<!-- /wp:yard-blocks/tabs-tab --></div></div>',
		'<!-- /wp:yard-blocks/tabs -->',
	].join( '\n' );

describe( 'tabs save', () => {
	beforeAll( () => {
		// Stand-in for the generated-class-name save hook of block-editor.
		addFilter(
			'blocks.getSaveContent.extraProps',
			'test/generated-class-name',
			( props, blockType ) => ( {
				...props,
				className: [
					getBlockDefaultClassName( blockType.name ),
					props.className,
				]
					.filter( Boolean )
					.join( ' ' ),
			} )
		);
		// Stand-in for the align hooks of block-editor, which also run on deprecations.
		addFilter( 'blocks.registerBlockType', 'test/align', ( settings ) =>
			hasBlockSupport( settings, 'align' )
				? {
						...settings,
						attributes: {
							...settings.attributes,
							align: { type: 'string' },
						},
					}
				: settings
		);
		addFilter(
			'blocks.getSaveContent.extraProps',
			'test/align',
			( props, blockType, attributes ) =>
				hasBlockSupport( blockType, 'align' ) && attributes.align
					? {
							...props,
							className: [
								`align${ attributes.align }`,
								props.className,
							]
								.filter( Boolean )
								.join( ' ' ),
						}
					: props
		);
		registerBlockType( tabs.name, {
			category: 'layout',
			...tabs.settings,
		} );
		registerBlockType( tab.name, { category: 'layout', ...tab.settings } );
	} );

	afterAll( () => {
		unregisterBlockType( tab.name );
		unregisterBlockType( tabs.name );
		removeFilter(
			'blocks.getSaveContent.extraProps',
			'test/generated-class-name'
		);
		removeFilter( 'blocks.getSaveContent.extraProps', 'test/align' );
		removeFilter( 'blocks.registerBlockType', 'test/align' );
	} );

	test( 'two tabs blocks on one page do not share an id', () => {
		const html = serialize( [
			createTabs( 'tab-a' ),
			createTabs( 'tab-b' ),
		] );
		const ids = [ ...html.matchAll( / id="([^"]+)"/g ) ].map(
			( [ , id ] ) => id
		);

		expect( ids ).toEqual( [ 'tab-panel-tab-a', 'tab-panel-tab-b' ] );
	} );

	test.each( [
		[
			'default',
			{
				align: '',
				className: 'wp-block-yard-blocks-tabs yard-blocks-tabs',
			},
		],
		[
			'full width',
			{
				align: ',"align":"full"',
				className:
					'alignfull wp-block-yard-blocks-tabs yard-blocks-tabs',
			},
		],
	] )(
		'%s tabs saved with the fixed container id stay valid',
		( _label, saved ) => {
			const [ block ] = parse( savedWithFixedId( saved ) );

			expect( block.name ).toBe( tabs.name );
			expect( block.isValid ).toBe( true );
			expect( block.innerBlocks[ 0 ].isValid ).toBe( true );
			expect( serialize( block ) ).toContain(
				`<div class="${ saved.className }"><ul class="nav nav-tabs" role="tablist">`
			);
			// The block editor logs each block it migrates through a deprecation.
			expect( console ).toHaveInformed();
		}
	);
} );
