import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GradientHeader, Icon, IconButton, SectionTitle } from '../components/UI';
import { FileIcon } from '../components/FileItems';
import BannerSlot from '../ads/BannerSlot';
import RatingCard from '../components/RatingCard';
import AdFreeCard from '../components/AdFreeCard';
import SideMenu from '../components/SideMenu';
import { useAdState } from '../ads/useAds';
import { useAdFreeFlow } from '../ads/useAdFree';
import { useTheme } from '../theme';
import { useNav, useScreen } from '../navigation';
import { useStore } from '../state/store';
import { useUI } from '../components/Overlays';
import { useFileActions } from '../state/useFileActions';
import * as FS from '../native/HiveStorage';
import { useT } from '../i18n';
import { CATEGORIES, formatBytes, nameOf } from '../utils/files';

let cachedSummary = null; // instant render on next visit

const QUICK = [
  { label: 'Internal', labelKey: 'q_internal', icon: 'cellphone', path: '' },
  { label: 'Downloads', labelKey: 'q_downloads', icon: 'download', path: '/Download' },
  { label: 'Camera', labelKey: 'q_camera', icon: 'camera', path: '/DCIM/Camera' },
  { label: 'Screenshots', labelKey: 'q_screenshots', icon: 'cellphone-screenshot', path: '/Pictures/Screenshots' },
  { label: 'Documents', labelKey: 'q_documents', icon: 'file-document', path: '/Documents' },
  { label: 'WhatsApp', labelKey: null, icon: 'whatsapp', path: '/Android/media/com.whatsapp/WhatsApp/Media' }, // brand name, not translated
  { label: 'Music', labelKey: 'q_music', icon: 'music', path: '/Music' },
  { label: 'Movies', labelKey: 'q_movies', icon: 'movie-open', path: '/Movies' },
];

export default function HomeScreen() {
  const t = useTheme();
  const tx = useT();
  const nav = useNav();
  const ui = useUI();
  const { focused } = useScreen();
  const { settings, refreshToken } = useStore();
  const actions = useFileActions();
  const { adFree, ready: adsReady } = useAdState();
  const [storage, setStorage] = useState(() => FS.storageInfo());
  const [summary, setSummary] = useState(cachedSummary);
  const [refreshing, setRefreshing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [quick, setQuick] = useState(QUICK.slice(0, 5));
  const lastLoad = useRef(0);

  const load = useCallback(async (force) => {
    if (!force && Date.now() - lastLoad.current < 4000) return;
    lastLoad.current = Date.now();
    setStorage(FS.storageInfo());
    try {
      const s = await FS.scanSummary(20);
      cachedSummary = s;
      setSummary(s);
    } catch {}
  }, []);

  // Refresh when coming back to Home; always refresh after files were changed
  const seenToken = useRef(refreshToken);
  useEffect(() => {
    if (!focused) return;
    const changed = seenToken.current !== refreshToken;
    seenToken.current = refreshToken;
    load(changed);
  }, [focused, refreshToken, load]);

  useEffect(() => {
    (async () => {
      const found = [];
      for (const q of QUICK) {
        try {
          await FS.listDir(FS.ROOT + q.path, false);
          found.push(q);
        } catch {}
      }
      setQuick(found);
    })();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  };

  const usedPct = storage.total ? Math.min(1, storage.used / storage.total) : 0;
  const cats = summary?.categories || {};
  const recent = summary?.recent || [];

  const askAdFree = useAdFreeFlow();

  const showFavorites = () => {
    if (!settings.favorites.length) {
      ui.toast(tx('no_favorites'));
      return;
    }
    ui.sheet({
      title: tx('favorites'),
      actions: settings.favorites.slice(0, 12).map((p) => ({
        label: nameOf(p) || tx('internal_storage'),
        icon: 'star',
        onPress: () => nav.push('browser', { path: p }),
      })),
    });
  };

  const adAvailable = adsReady && !adFree;
  const showRecent = recent.length > 0;

  // Each cluster shows its most-used items; "See all" opens the rest.
  const openCategory = (key) =>
    key === 'downloads' ? nav.push('browser', { path: FS.ROOT + '/Download' }) : nav.push('category', { category: key });
  const showAllCategories = () =>
    ui.sheet({
      title: tx('categories'),
      actions: CATEGORIES.map((c) => ({ label: tx(c.labelKey), icon: c.icon, onPress: () => openCategory(c.key) })),
    });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[t.brand]} progressBackgroundColor={t.card} />}
        showsVerticalScrollIndicator={false}
      >
        <GradientHeader
          compact
          title={tx('app_short')}
          left={<IconButton name="menu" color="#fff" onPress={() => setMenuOpen(true)} />}
          right={
            <View style={{ flexDirection: 'row' }}>
              <IconButton name="magnify" color="#fff" onPress={() => nav.push('search', {})} />
              <IconButton name="cog-outline" color="#fff" onPress={() => nav.push('settings', {})} />
            </View>
          }
        >
          <Pressable style={styles.storageCard} onPress={() => nav.push('browser', { path: FS.ROOT })}>
            <View style={styles.storageTop}>
              <View style={styles.storageIcon}>
                <Icon name="cellphone" size={18} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.storageTitle}>{tx('internal_storage')}</Text>
                <Text style={styles.storageSub}>
                  {tx('storage_used', { used: formatBytes(storage.used), total: formatBytes(storage.total) })}
                </Text>
              </View>
              <Text style={styles.storagePct}>{Math.round(usedPct * 100)}%</Text>
            </View>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${Math.max(3, usedPct * 100)}%` }]} />
            </View>
            <View style={styles.storageBottom}>
              <Text style={styles.storageFree}>{tx('storage_free', { size: formatBytes(storage.free) })}</Text>
              <Pressable style={styles.cleanPill} onPress={() => nav.push('cleaner', {})} hitSlop={6}>
                <Icon name="broom" size={14} color={t.brand} />
                <Text style={[styles.cleanText, { color: t.brand }]}>{tx('clean_up')}</Text>
              </Pressable>
            </View>
          </Pressable>
        </GradientHeader>

        {/* Categories (2 rows) */}
        <SectionTitle compact title={tx('categories')} action={tx('see_all')} onAction={showAllCategories} />
        <View style={[styles.grid, { backgroundColor: t.card, borderColor: t.border }]}>
          {CATEGORIES.slice(0, 4).map((c) => {
            const info = cats[c.key];
            return (
              <Pressable
                key={c.key}
                style={({ pressed }) => [styles.catTile, pressed && { opacity: 0.7 }]}
                onPress={() => openCategory(c.key)}
              >
                <View style={[styles.catIcon, { backgroundColor: c.color + '1F' }]}>
                  <Icon name={c.icon} size={24} color={c.color} />
                </View>
                <Text style={[styles.catLabel, { color: t.text }]} numberOfLines={1}>
                  {tx(c.labelKey)}
                </Text>
                <Text style={[styles.catMeta, { color: t.sub }]} numberOfLines={1}>
                  {info ? formatBytes(info.size, 0) : c.key === 'large' ? '50 MB+' : '…'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Duplicate finder */}
        <Pressable
          onPress={() => nav.push('duplicates', {})}
          style={({ pressed }) => [styles.dup, { backgroundColor: t.card, borderColor: t.border }, pressed && { opacity: 0.8 }]}
        >
          <View style={[styles.dupIcon, { backgroundColor: '#EC48991F' }]}>
            <Icon name="content-duplicate" size={24} color="#EC4899" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dupTitle, { color: t.text }]} numberOfLines={1}>
              {tx('dup_banner_title')}
            </Text>
            <Text style={[styles.dupSub, { color: t.sub }]} numberOfLines={2}>
              {tx('dup_banner_text')}
            </Text>
          </View>
          <Icon name="chevron-right" size={22} color={t.faint} />
        </Pressable>

        {/* Remove ads offer (2 short videos -> 20 min ad-free) */}
        <AdFreeCard style={styles.adFree} />

        {/* Recent files */}
        {showRecent ? (
          <>
            <SectionTitle compact title={tx('recent_files')} action={tx('see_all')} onAction={() => nav.push('category', { category: 'recent' })} />
            <FlatList
              horizontal
              data={recent}
              keyExtractor={(i) => i.path}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 12 }}
              initialNumToRender={5}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => actions.openItem(item, recent)}
                  onLongPress={() => actions.showMore(item, { showInFolder: true })}
                  style={[styles.recent, { backgroundColor: t.card, borderColor: t.border }]}
                >
                  <FileIcon item={item} size={72} rounded={12} />
                  <Text style={[styles.recentName, { color: t.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.recentMeta, { color: t.sub }]}>{formatBytes(item.size, 0)}</Text>
                </Pressable>
              )}
            />
          </>
        ) : null}

        {/* Rate us: stays until tapped */}
        <RatingCard style={styles.rating} />
      </ScrollView>
      {focused ? <BannerSlot collapsible /> : null}
      <SideMenu
        visible={menuOpen}
        onClose={closeMenu}
        title={tx('app_short')}
        sections={[
          {
            title: tx('tools'),
            items: [
              { label: tx('tool_cleaner'), icon: 'broom', color: '#10B981', onPress: () => nav.push('cleaner', {}) },
              { label: tx('tool_duplicates'), icon: 'content-duplicate', color: '#EC4899', onPress: () => nav.push('duplicates', {}) },
              { label: tx('tool_trash'), icon: 'trash-can-outline', color: '#64748B', onPress: () => nav.push('trash', {}) },
              { label: tx('favorites'), icon: 'star-outline', color: '#F5B83D', onPress: showFavorites },
              { label: tx('recent'), icon: 'clock-outline', onPress: () => nav.push('category', { category: 'recent' }) },
            ],
          },
          {
            title: tx('quick_access'),
            items: quick.map((q) => ({ label: q.labelKey ? tx(q.labelKey) : q.label, icon: q.icon, onPress: () => nav.push('browser', { path: FS.ROOT + q.path }) })),
          },
          {
            title: tx('categories'),
            items: CATEGORIES.slice(4).map((c) => ({ label: tx(c.labelKey), icon: c.icon, color: c.color, onPress: () => openCategory(c.key) })),
          },
          {
            title: tx('more'),
            items: [
              ...(adAvailable ? [{ label: tx('adfree_go'), icon: 'gift-outline', color: '#EC4899', onPress: askAdFree }] : []),
              { label: tx('settings'), icon: 'cog-outline', color: '#64748B', onPress: () => nav.push('settings', {}) },
            ],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  brandMark: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  storageCard: {
    marginHorizontal: 16,
    marginTop: 2,
    marginBottom: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  storageTop: { flexDirection: 'row', alignItems: 'center' },
  storageIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  storageTitle: { color: '#fff', fontSize: 14, fontWeight: '700' },
  storageSub: { color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 1 },
  storagePct: { color: '#fff', fontSize: 22, fontWeight: '800' },
  bar: { height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)', marginTop: 8, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: '#fff' },
  storageBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  storageFree: { color: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '600' },
  cleanPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16 },
  cleanText: { fontWeight: '700', fontSize: 12, marginLeft: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth },
  catTile: { width: '25%', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 2 },
  catIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  catLabel: { fontSize: 12, fontWeight: '600', marginTop: 5 },
  catMeta: { fontSize: 10, marginTop: 1 },
  chips: { paddingHorizontal: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, height: 36, borderRadius: 18, marginHorizontal: 4, borderWidth: StyleSheet.hairlineWidth },
  chipText: { marginLeft: 6, fontSize: 13, fontWeight: '600' },
  tools: { flexDirection: 'row', paddingHorizontal: 11 },
  tool: { flex: 1, margin: 5, flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 12, height: 60 },
  toolIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  toolText: { flex: 1, fontSize: 14, fontWeight: '700' },
  recent: { width: 96, padding: 8, borderRadius: 16, marginHorizontal: 4, borderWidth: StyleSheet.hairlineWidth },
  rating: { marginHorizontal: 16, marginTop: 20 },
  adFree: { marginHorizontal: 16, marginTop: 16 },
  dup: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 16, padding: 14, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth },
  dupIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  dupTitle: { fontSize: 15, fontWeight: '700' },
  dupSub: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  recentName: { fontSize: 11, fontWeight: '600', marginTop: 6 },
  recentMeta: { fontSize: 10, marginTop: 1 },
});
