# Laravel Try On

Let shoppers try a garment on their own photo, in any Laravel shop. Free and
private: it runs in the shopper's browser, so the photo never leaves their
phone, and there is no service to pay for.

The shopper taps **Try it on**, takes or chooses a photo of themselves, and
the garment is laid over it. They drag it into place, pinch (or use the
sliders) to resize and turn it, and can save the picture.

It is an overlay, not AI: the garment keeps its shape. It looks best with a
garment photographed flat or on a hanger, on a plain white background, or cut
out as a PNG with a transparent background.

## Install

```bash
composer require nhrrob/laravel-try-on
```

Laravel finds the service provider by itself.

## Use

Put the button where the product is shown:

```blade
<x-try-on::button :garment="asset('storage/'.$product->try_on_image)" :name="$product->name" class="btn" />
```

| Attribute | |
| --- | --- |
| `garment` | The garment photo's URL. It must be on your own site: a browser can't save a picture made with a photo from another site. |
| `name` | Shown in the dialog's title and used for the saved file's name. |
| `label` | The button's text (default: *Try it on*). |
| anything else | Goes on the button, e.g. `class`. |

The script and styles are put on the page once, by the first button, with no
build step. Restyle with your own CSS: the classes start with `try-on-`, and
`--try-on-accent` sets the buttons' colour.

## Settings

```bash
php artisan vendor:publish --tag=try-on-config
```

| Key | Default | |
| --- | --- | --- |
| `remove_background` | `true` | Makes near-white pixels around the garment see-through. Turn off for cut-out PNGs. |
| `background_threshold` | `235` | How light (0–255) a pixel must be to count as background. Lower it if a grey background shows. |
| `max_photo_size` | `1600` | The shopper's photo is scaled down to this many pixels on its long side. |

## Languages

English, and Bangla in `lang/bn.json`. Add a language by copying that file to
`lang/vendor/...`, or override any text in your app's own `lang/{locale}.json`.
To change the layout, publish the view: `php artisan vendor:publish --tag=try-on-views`.

## Privacy

The photo is read in the browser and drawn on a canvas. It is never sent to
your server or anywhere else, and it is forgotten when the dialog closes. The
saved picture goes only to the shopper's own device.

## Later

An optional AI try-on (a realistic result from a provider such as FASHN,
called with the shop's own key) may come as a driver. It would cost the shop
per try and send the photo to the provider, so it will stay opt-in.

## Tests

```bash
composer test
composer lint
```

## Licence

MIT. See [LICENSE](LICENSE).
