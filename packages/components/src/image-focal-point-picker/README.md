# Image Focal Point Picker

The focal point picker of the `Image` component, to place in a panel of your own block. It looks up the image by its ID and renders nothing until the image is known.

## Usage

Leave `onChangeFocalPoint` off the `Image` component, so it does not add its own "Afbeelding focuspunt" panel, and keep passing `focalPoint` so the image keeps its `object-position`. Then place the picker in your own panel, with the same `size` as the `Image` component so it shows the same image file:

```js
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import { Image, ImageFocalPointPicker } from '@yardinternet/gutenberg-components';

function BlockEdit( props ) {
	const { attributes, setAttributes } = props;
	const { imageId, focalPoint } = attributes;

	function handleImageSelect( image ) {
		setAttributes( { imageId: image.id } );
	}

	function handleFocalPointChange( value ) {
		setAttributes( { focalPoint: value } );
	}

	return (
		<>
			<Image
				id={ imageId }
				size="large"
				onSelect={ handleImageSelect }
				focalPoint={ focalPoint }
			/>
			<InspectorControls>
				<PanelBody title="Afbeelding">
					<ImageFocalPointPicker
						id={ imageId }
						size="large"
						value={ focalPoint }
						onChange={ handleFocalPointChange }
					/>
				</PanelBody>
			</InspectorControls>
		</>
	);
}
```

## Props

| Name       | Type       | Default                                   | Description                                                                 |
| ---------- | ---------- | ----------------------------------------- | --------------------------------------------------------------------------- |
| `id`       | `number`   | `undefined`                               | Image ID                                                                    |
| `size`     | `string`   | `full`                                    | Name of the image size shown in the picker; falls back to the full image    |
| `value`    | `object`   | `{x:0.5,y:0.5}`                           | Focal point object                                                          |
| `onChange` | `Function` | `undefined`                               | Callback that gets called with the new focal point, also while dragging     |
| `label`    | `string`   | `Kies het focuspunt van de afbeelding`    | Label of the picker                                                         |
