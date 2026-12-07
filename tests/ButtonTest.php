<?php

namespace NHRRob\TryOn\Tests;

use Illuminate\Support\Facades\Blade;
use NHRRob\TryOn\TryOnServiceProvider;
use Orchestra\Testbench\TestCase;

class ButtonTest extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [TryOnServiceProvider::class];
    }

    public function test_renders_the_button_dialog_and_settings(): void
    {
        $html = Blade::render('<x-try-on::button garment="/storage/kameez.png" name="Blue kameez" class="btn" />');

        $this->assertStringContainsString('data-garment="/storage/kameez.png"', $html);
        $this->assertStringContainsString('data-remove-background="true"', $html);
        $this->assertStringContainsString('data-threshold="235"', $html);
        $this->assertStringContainsString('data-file-name="blue-kameez.jpg"', $html);
        $this->assertStringContainsString('class="try-on-open btn"', $html);
        $this->assertStringContainsString('<dialog', $html);
        $this->assertStringContainsString('It is not uploaded', $html);
    }

    public function test_the_script_and_styles_come_once_for_many_buttons(): void
    {
        $html = Blade::render('<x-try-on::button garment="/a.png" /><x-try-on::button garment="/b.png" />');

        $this->assertSame(2, substr_count($html, '<dialog'));
        $this->assertSame(1, substr_count($html, '<script>'));
        $this->assertSame(1, substr_count($html, '<style>'));
        $this->assertStringContainsString('function cutOut', $html);
    }

    public function test_values_are_escaped(): void
    {
        $html = Blade::render('<x-try-on::button :garment="$g" :name="$n" />', ['g' => '/x.png?"><script>alert(1)</script>', 'n' => '<b>Kameez</b>']);

        $this->assertStringNotContainsString('<script>alert(1)', $html);
        $this->assertStringNotContainsString('<b>Kameez</b>', $html);
    }

    public function test_config_and_bangla(): void
    {
        config(['try-on.remove_background' => false]);
        $this->app->setLocale('bn');
        $html = Blade::render('<x-try-on::button garment="/a.png" />');

        $this->assertStringContainsString('data-remove-background="false"', $html);
        $this->assertStringContainsString('পরে দেখুন', $html);
    }

    public function test_every_text_has_bangla(): void
    {
        preg_match_all("/__\\('((?:[^'\\\\]|\\\\.)*)'\\)/", file_get_contents(__DIR__.'/../resources/views/components/button.blade.php'), $m);
        $bangla = json_decode(file_get_contents(__DIR__.'/../lang/bn.json'), true);

        $this->assertNotEmpty($m[1]);
        $this->assertSame([], array_values(array_diff(array_map('stripslashes', $m[1]), array_keys($bangla))));
    }
}
