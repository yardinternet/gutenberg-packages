/**
 * WordPress dependencies
 */
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

/**
 * External dependencies
 */
import classnames from 'classnames';

/**
 * Internal dependencies
 */
import metadata from './block.json';

const { attributes } = metadata;

const deprecated = [
	// Since dropping the fixed id, which repeated on pages with more than one tabs block
	{
		// Deprecations don't inherit these, so the saved markup wouldn't match.
		apiVersion: 3,
		supports: {
			align: [ 'full', 'wide' ],
		},
		attributes,
		save: ( props ) => {
			const blockProps = useBlockProps.save( {
				className: 'yard-blocks-tabs',
			} );

			return (
				<div id="tab-container" { ...blockProps }>
					<ul className="nav nav-tabs" role="tablist">
						{ props.attributes.innerblocks.map( ( block ) => (
							<li
								key={ block.clientId }
								role="presentation"
								className="nav-item"
							>
								<button
									className={ classnames( 'nav-link', {
										active:
											block.attributes.id ===
											props.attributes.defaultTab,
									} ) }
									data-target={ `#tab-panel-${ block.attributes.id }` }
									role="tab"
									data-toggle="tab"
								>
									{ block.attributes.title }
								</button>
							</li>
						) ) }
					</ul>
					<div className="tab-content">
						<InnerBlocks.Content />
					</div>
				</div>
			);
		},
	},
	// Since adding blockProps
	{
		attributes,
		save: ( props ) => {
			return (
				<div id="tab-container">
					<ul className="nav nav-tabs" role="tablist">
						{ props.attributes.innerblocks.map( ( block ) => (
							<li
								key={ block.clientId }
								role="presentation"
								className="nav-item"
							>
								<button
									className={ classnames( 'nav-link', {
										active:
											block.attributes.id ===
											props.attributes.defaultTab,
									} ) }
									data-target={ `#tab-panel-${ block.attributes.id }` }
									role="tab"
									data-toggle="tab"
								>
									{ block.attributes.title }
								</button>
							</li>
						) ) }
					</ul>
					<div className="tab-content">
						<InnerBlocks.Content />
					</div>
				</div>
			);
		},
	},
	{
		attributes,
		save: ( props ) => {
			return (
				<div id="tab-container">
					<ul className="nav nav-tabs" role="tablist">
						{ props.attributes.innerblocks.map( ( block, i ) => (
							<li
								key={ block.clientId }
								role="presentation"
								className="nav-item"
							>
								<a // eslint-disable-line
									className={ classnames( 'nav-link', {
										active: i === 0,
									} ) }
									data-target={ `#tab-panel-${ block.attributes.id }` }
									rel="noopener noreferrer"
									role="tab"
									data-toggle="tab"
								>
									{ block.attributes.title }
								</a>
							</li>
						) ) }
					</ul>
					<div className="tab-content">
						<InnerBlocks.Content />
					</div>
				</div>
			);
		},
	},
];

export default deprecated;
