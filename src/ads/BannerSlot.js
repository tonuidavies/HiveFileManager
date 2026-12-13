import React, { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { AD_UNITS } from './AdManager';
import { useAdState } from './useAds';
import { useTheme } from '../theme';

/**
 * Anchored adaptive banner. Takes no space until an ad is loaded (no empty grey box).
 * collapsible: requests a Google "collapsible banner" (opens larger once, then the user collapses it
 * to the normal banner) for higher revenue. Used on Home only, so it isn't shown on every screen.
 */
const COLLAPSIBLE_REQUEST = { networkExtras: { collapsible: 'bottom' } };
const COLLAPSIBLE_GAP_MS = 3 * 60 * 1000; // don't re-expand every time the user returns to Home
let lastCollapsibleAt = 0;

function BannerSlot({ collapsible = false }) {
  const t = useTheme();
  const { ready, adFree } = useAdState();
  const [loaded, setLoaded] = useState(false);
  const [expand] = useState(() => {
    if (!collapsible || Date.now() - lastCollapsibleAt < COLLAPSIBLE_GAP_MS) return false;
    lastCollapsibleAt = Date.now();
    return true;
  });
  if (!ready || adFree) return null;
  return (
    <View style={[styles.wrap, loaded && { backgroundColor: t.card, borderTopColor: t.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
      <BannerAd
        unitId={AD_UNITS.BANNER}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={expand ? COLLAPSIBLE_REQUEST : undefined}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={() => setLoaded(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center' },
});

export default memo(BannerSlot);
