{{--
    A "Try it on" button and its dialog. The shopper picks or takes a photo,
    the garment is laid over it, and they move, resize and turn it. Everything
    happens in the browser: the photo is never uploaded.

    <x-try-on::button :garment="$url" name="Blue kameez" />

    garment: the garment photo's URL, on this site (a photo from another site
             can't be saved as a picture, a browser rule). Best on a plain
             white background, or a PNG with a transparent one.
--}}
@props(['garment', 'name' => '', 'label' => null])
<div class="try-on" data-try-on
     data-garment="{{ $garment }}"
     data-remove-background="{{ config('try-on.remove_background') ? 'true' : 'false' }}"
     data-threshold="{{ (int) config('try-on.background_threshold') }}"
     data-max-size="{{ (int) config('try-on.max_photo_size') }}"
     data-file-name="{{ \Illuminate\Support\Str::slug($name ?: 'try-on') }}.jpg">
    <button type="button" data-try-on-open {{ $attributes->merge(['class' => 'try-on-open']) }}>{{ $label ?? __('Try it on') }}</button>

    <dialog class="try-on-dialog" aria-label="{{ __('Try it on') }}">
        <div class="try-on-head">
            <strong>{{ __('Try it on') }}{{ $name ? ': '.$name : '' }}</strong>
            <button type="button" data-try-on-close class="try-on-x" aria-label="{{ __('Close') }}">&times;</button>
        </div>

        <div data-try-on-start class="try-on-start">
            <p>{{ __('Take or choose a photo of yourself, standing, facing the camera. Then move and resize the garment to fit.') }}</p>
            <label class="try-on-pick">
                <input type="file" accept="image/*" data-try-on-file class="try-on-sr">
                <span>{{ __('Choose a photo') }}</span>
            </label>
            <p class="try-on-note">{{ __('Your photo stays on your device. It is not uploaded or saved anywhere.') }}</p>
        </div>

        <div data-try-on-stage hidden class="try-on-stage">
            <canvas data-try-on-canvas class="try-on-canvas" aria-label="{{ __('Your photo with the garment') }}"></canvas>
            <p class="try-on-note">{{ __('Drag the garment to move it. Pinch with two fingers, or use the sliders, to resize and turn it.') }}</p>
            <label class="try-on-range">{{ __('Size') }} <input type="range" data-try-on-size min="10" max="200" value="50"></label>
            <label class="try-on-range">{{ __('Turn') }} <input type="range" data-try-on-turn min="-45" max="45" value="0"></label>
            <div class="try-on-actions">
                <label class="try-on-pick try-on-secondary">
                    <input type="file" accept="image/*" data-try-on-file class="try-on-sr">
                    <span>{{ __('Another photo') }}</span>
                </label>
                <a data-try-on-save class="try-on-pick" href="#" download>{{ __('Save picture') }}</a>
            </div>
            <p data-try-on-error hidden class="try-on-error" role="alert">{{ __('This photo could not be opened. Try another one.') }}</p>
        </div>
    </dialog>
</div>
@once
    <style>{!! \NHRRob\TryOn\TryOnServiceProvider::asset('css/try-on.css') !!}</style>
    <script>{!! \NHRRob\TryOn\TryOnServiceProvider::asset('js/try-on.js') !!}</script>
@endonce
