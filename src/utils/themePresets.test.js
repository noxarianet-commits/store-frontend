import test from 'node:test';
import assert from 'node:assert/strict';

import {
    DEFAULT_THEME_ID,
    THEME_PRESETS,
    THEME_PRESET_IDS,
    THEME_GREETING_MAX_LENGTH,
    normalizeThemeId,
    normalizeThemeGreetingTexts,
    getThemePreset,
    resolveThemePreset,
} from './themePresets.js';

test('resolves valid theme ids including trims and case differences', () => {
    assert.equal(DEFAULT_THEME_ID, 'default');
    assert.equal(normalizeThemeId('islamic'), 'islamic');
    assert.equal(normalizeThemeId(' NATIONALIST '), 'nationalist');
    assert.equal(normalizeThemeId('tidak-ada'), 'default');
    assert.equal(normalizeThemeId(undefined), 'default');
    assert.equal(normalizeThemeId(null), 'default');
});

test('every preset has complete theme structure', () => {
    assert.ok(THEME_PRESETS.length >= 7);
    const ids = new Set(THEME_PRESET_IDS);
    assert.equal(ids.size, THEME_PRESETS.length);

    for (const preset of THEME_PRESETS) {
        assert.ok(preset.id);
        assert.ok(preset.label);
        assert.ok(preset.icon);
        assert.equal('previewGradient' in preset, false);
        assert.equal(typeof preset.background.backgroundColor, 'string');
        assert.ok(Array.isArray(preset.effects));
        assert.ok(preset.hero.badgeText);
        assert.ok(preset.hero.badgeBorderClass);
        assert.ok(preset.hero.titleGradientClass);
        assert.ok(preset.landing.loginButtonClass);
        assert.ok(preset.auth.panelClass);
        if (preset.id === 'default') {
            assert.equal(preset.label, 'Default');
            assert.deepEqual(preset.effects, []);
            assert.equal(preset.topStrip, null);
        } else {
            assert.ok(preset.effects.length > 0, `${preset.id} harus punya ornamen background`);
            assert.ok(preset.topStrip);
            assert.ok(preset.auth.badge);
        }
    }
});

test('getThemePreset returns matching preset and falls back to default', () => {
    assert.equal(getThemePreset('islamic').id, 'islamic');
    assert.equal(getThemePreset('nope').id, 'default');
    assert.equal(getThemePreset(undefined).id, 'default');
});

test('normalizeThemeGreetingTexts trims, drops invalid entries and limits length', () => {
    const longText = 'x'.repeat(THEME_GREETING_MAX_LENGTH + 10);
    const result = normalizeThemeGreetingTexts({
        newyear: '  Selamat Tahun Baru 2028  ',
        islamic: 'Marhaban Ya Ramadan',
        default: 'Tidak dipakai',
        unknown: 'Diabaikan',
        christmas: '   ',
        cyber: 123,
        imlek: longText,
    });

    assert.deepEqual(result, {
        newyear: 'Selamat Tahun Baru 2028',
        islamic: 'Marhaban Ya Ramadan',
        imlek: 'x'.repeat(THEME_GREETING_MAX_LENGTH),
    });

    assert.equal(normalizeThemeGreetingTexts(null).newyear, undefined);
    assert.equal(normalizeThemeGreetingTexts([]).newyear, undefined);
    assert.equal(normalizeThemeGreetingTexts('halo').newyear, undefined);
});

test('resolveThemePreset applies custom greeting to banner, hero badge and auth badge', () => {
    const base = getThemePreset('newyear');
    const resolved = resolveThemePreset('newyear', { newyear: '  Selamat Tahun Baru 2028  ' });

    assert.equal(resolved.topStrip.text, 'Selamat Tahun Baru 2028');
    assert.equal(resolved.hero.badgeText, 'Selamat Tahun Baru 2028');
    assert.equal(resolved.auth.badge.text, 'Selamat Tahun Baru 2028');
    // Objek preset dasar tidak dimutasi.
    assert.equal(base.topStrip.text.startsWith('Selamat Tahun Baru 2027'), true);

    const christmas = resolveThemePreset('christmas', { christmas: 'Selamat Natal 2026' });
    assert.equal(christmas.topStrip.text, 'Selamat Natal 2026');
    assert.equal(christmas.hero.badgeText, 'Selamat Natal 2026');
    assert.equal(christmas.auth.badge.text, 'Selamat Natal 2026');
});

test('resolveThemePreset ignores default theme and empty or unknown greetings', () => {
    const defaultResolved = resolveThemePreset('default', { default: 'Halo', newyear: 'Halo' });
    assert.equal(defaultResolved.topStrip, null);
    assert.equal(defaultResolved.hero.badgeText, 'Order Kilat 24/7');

    const fallback = resolveThemePreset('islamic', {});
    assert.equal(fallback, getThemePreset('islamic'));
    assert.equal(resolveThemePreset('islamic', { unknown: 'X' }).hero.badgeText, 'Order Kilat 24/7');
});
