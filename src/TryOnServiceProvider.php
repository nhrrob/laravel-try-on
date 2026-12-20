<?php

namespace NHRRob\TryOn;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

/**
 * Registers the <x-try-on::button> component, its texts and its config.
 * Nothing is sent to the server: the try-on happens in the shopper's browser.
 */
class TryOnServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/try-on.php', 'try-on');
    }

    public function boot(): void
    {
        $this->loadViewsFrom(__DIR__.'/../resources/views', 'try-on');
        $this->loadJsonTranslationsFrom(__DIR__.'/../lang');
        Blade::anonymousComponentPath(__DIR__.'/../resources/views/components', 'try-on');

        if ($this->app->runningInConsole()) {
            $this->publishes([__DIR__.'/../config/try-on.php' => config_path('try-on.php')], 'try-on-config');
            $this->publishes([__DIR__.'/../resources/views' => resource_path('views/vendor/try-on')], 'try-on-views');
        }
    }

    /** The script and styles, put on the page once by the first button. */
    public static function asset(string $file): string
    {
        return (string) file_get_contents(__DIR__.'/../resources/'.$file);
    }
}
