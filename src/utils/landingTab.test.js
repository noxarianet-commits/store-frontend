import test from 'node:test';
import assert from 'node:assert/strict';

import {
    LANDING_TAB_IDS,
    normalizeLandingTab,
    getLandingTabFromSearch,
    buildLandingPath,
} from './landingTab.js';

test('normalizeLandingTab only accepts known category ids', () => {
    for (const id of LANDING_TAB_IDS) {
        assert.equal(normalizeLandingTab(id), id);
    }
    assert.equal(normalizeLandingTab('e-wallet'), 'e-wallet');
    assert.equal(normalizeLandingTab('unknown'), 'all');
    assert.equal(normalizeLandingTab(null), 'all');
    assert.equal(normalizeLandingTab(''), 'all');
});

test('getLandingTabFromSearch reads valid tab param and falls back to all', () => {
    assert.equal(getLandingTabFromSearch('?tab=e-wallet'), 'e-wallet');
    assert.equal(getLandingTabFromSearch('foo=1&tab=game'), 'game');
    assert.equal(getLandingTabFromSearch('?tab=not-a-tab'), 'all');
    assert.equal(getLandingTabFromSearch(''), 'all');
});

test('buildLandingPath keeps tab for deep links and omits default tab', () => {
    assert.equal(buildLandingPath('e-wallet'), '/?tab=e-wallet');
    assert.equal(buildLandingPath('layanan-jasa'), '/?tab=layanan-jasa');
    assert.equal(buildLandingPath('all'), '/');
    assert.equal(buildLandingPath('unknown'), '/');
});
