import { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { SvgXml } from 'react-native-svg';
import { avatarFilename, avatarSvg, categories, characters, defaultLook, randomLook, wardrobe } from './src/wardrobe';
import type { Category, Character, Look } from './src/wardrobe';
import { exportNative, exportWeb } from './src/exportAvatar';

const ink = '#302039';
const muted = '#674e68';
const paper = '#fff9f1';
const pink = '#a32050';
const line = '#e4cee0';
const tabs: Record<Category, string> = { outfit: 'Outfits', accessory: 'Extras', backdrop: 'Backdrops' };

function Studio() {
  const { width } = useWindowDimensions();
  const wide = width >= 880;
  const [character, setCharacter] = useState<Character>('Pucca');
  const [category, setCategory] = useState<Category>('outfit');
  const [looks, setLooks] = useState<Record<Character, Look>>({ Pucca: defaultLook, Garu: defaultLook });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const svg = useRef<Svg>(null);
  const look = looks[character];
  const xml = avatarSvg(character, look);
  const option = wardrobe[category][look[category]];

  function update(next: (current: Look) => Look) {
    setNotice('');
    setLooks((previous) => ({ ...previous, [character]: next(previous[character]) }));
  }

  async function save() {
    setBusy(true);
    setNotice('');
    try {
      const filename = avatarFilename(character);
      if (Platform.OS === 'web') await exportWeb(xml, filename);
      else await exportNative(svg.current, filename);
      setNotice(Platform.OS === 'web' ? 'PNG download started.' : 'Share sheet closed.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Export failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.page}>
          <View style={s.header}>
            <View style={s.brandIcon}><Text accessible={false} style={s.brandHeart}>♥</Text></View>
            <Text style={s.brand}>PUCCA <Text style={s.brandAccent}>/</Text> PLAYROOM</Text>
            <Text style={s.headerLabel}>FAN EDITION</Text>
          </View>
          <View style={[s.intro, wide && s.introWide]}>
            <View>
              <Text style={s.kicker}>THE LITTLE DRESS-UP STUDIO</Text>
              <Text accessibilityRole="header" style={[s.title, wide && s.titleWide]}>Make it <Text style={s.titleAccent}>yours.</Text></Text>
            </View>
            <Text style={s.description}>Dress up Pucca or Garu, find your favorite look, and take it with you as a PNG avatar.</Text>
          </View>
          <View style={[s.layout, wide && s.layoutWide]}>
            <View style={[s.panel, s.previewPanel, wide && s.previewWide]}>
              <View style={s.panelHead}>
                <Text accessibilityRole="header" style={s.panelTitle}>Avatar preview</Text>
                <Text style={s.badge}>512 × 512</Text>
              </View>
              <View style={[s.stage, wardrobe.backdrop[look.backdrop].name === 'Transparent' && s.transparent]} accessible accessibilityRole="image" accessibilityLabel={`${character} wearing ${wardrobe.outfit[look.outfit].name}; accessory: ${wardrobe.accessory[look.accessory].name}; backdrop: ${wardrobe.backdrop[look.backdrop].name}`}>
                <SvgXml xml={xml} override={{ width: '100%', height: '100%', ref: svg, accessible: false, 'aria-hidden': true }} />
              </View>
              <View style={s.previewFoot}>
                <View style={s.previewText}><Text style={s.characterName}>{character}</Text><Text style={s.small}>Your current look</Text></View>
                <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy, busy }} disabled={busy} onPress={save} style={({ pressed }) => [s.save, (pressed || busy) && s.pressed]}>
                  <Text style={s.saveText}>{busy ? 'Preparing…' : Platform.OS === 'web' ? 'Download PNG' : 'Share PNG'}</Text>
                </Pressable>
              </View>
              {!!notice && <Text role="alert" accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
            </View>
            <View style={[s.panel, s.wardrobePanel]}>
              <View style={s.panelHead}>
                <Text accessibilityRole="header" style={s.panelTitle}>The wardrobe</Text>
                <Text style={s.badge}>STYLE LAB</Text>
              </View>
              <Text style={s.label}>01 / CHOOSE A CHARACTER</Text>
              <View style={s.row}>
                {characters.map((name) => (
                  <Pressable key={name} disabled={busy} accessibilityRole="button" accessibilityState={{ selected: name === character, disabled: busy }} onPress={() => { setCharacter(name); setNotice(''); }} style={[s.characterButton, name === character && s.active]}>
                    <Text style={s.characterIcon}>{name === 'Pucca' ? '♥' : '✦'}</Text><Text style={s.controlText}>{name}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={s.label}>02 / BUILD THE LOOK</Text>
              <View style={s.row}>
                {categories.map((key) => (
                  <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: key === category }} onPress={() => setCategory(key)} style={[s.tab, key === category && s.active]}><Text style={s.controlText}>{tabs[key]}</Text></Pressable>
                ))}
              </View>
              <View style={s.options}>
                {wardrobe[category].map((item, index) => (
                  <Pressable key={item.name} disabled={busy} accessibilityRole="button" accessibilityState={{ selected: index === look[category], disabled: busy }} onPress={() => update((current) => ({ ...current, [category]: index }))} style={[s.item, index === look[category] && s.active]}>
                    <View style={[s.swatch, { backgroundColor: item.color }]}>{index === look[category] && <Text style={s.tick}>✓</Text>}</View>
                    <Text style={s.itemName}>{item.name}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={s.detail}>{option.detail}</Text>
              <View style={s.actions}>
                <Pressable disabled={busy} accessibilityRole="button" onPress={() => update(randomLook)} style={({ pressed }) => [s.secondary, pressed && s.active]}><Text style={s.controlText}>✦  Surprise me</Text></Pressable>
                <Pressable disabled={busy} accessibilityRole="button" onPress={() => update(() => defaultLook)} style={({ pressed }) => [s.secondary, pressed && s.active]}><Text style={s.controlText}>Reset look</Text></Pressable>
              </View>
            </View>
          </View>
          <Text style={s.footer}>PUCCA PLAYROOM  /  Unofficial fan project. Not affiliated with the character rights holders.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Studio /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8edf1' },
  scroll: { alignItems: 'center', paddingHorizontal: 16 },
  page: { width: '100%', maxWidth: 1120, paddingTop: 18, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: line },
  brandIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: pink, alignItems: 'center', justifyContent: 'center' },
  brandHeart: { color: 'white', fontSize: 18 },
  brand: { fontSize: 13, color: ink, fontWeight: '900', letterSpacing: 1.3 },
  brandAccent: { color: pink },
  headerLabel: { color: muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.3, marginLeft: 'auto' },
  intro: { marginTop: 22, marginBottom: 18, gap: 8 },
  introWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 30, marginBottom: 22 },
  kicker: { fontSize: 11, fontWeight: '900', color: pink, letterSpacing: 2 },
  title: { color: ink, fontSize: 43, fontWeight: '900', letterSpacing: -2.5 },
  titleWide: { fontSize: 62, lineHeight: 72 },
  titleAccent: { color: pink },
  description: { color: muted, fontSize: 15, lineHeight: 22, maxWidth: 330, paddingBottom: 4 },
  layout: { gap: 14 },
  layoutWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 20 },
  panel: { padding: 15, gap: 13, borderWidth: 1, borderColor: line, backgroundColor: paper, borderRadius: 22 },
  previewPanel: { alignSelf: 'center', width: '100%', maxWidth: 550 },
  previewWide: { flex: 1, alignSelf: 'flex-start' },
  wardrobePanel: { flex: 1 },
  panelHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  panelTitle: { color: ink, fontWeight: '900', fontSize: 20, flexShrink: 1 },
  badge: { color: '#69304f', fontWeight: '800', fontSize: 10, letterSpacing: 1, backgroundColor: '#f5e4ed', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12 },
  stage: { aspectRatio: 1, width: '100%', maxWidth: 442, alignSelf: 'center', borderRadius: 16, overflow: 'hidden', backgroundColor: '#f5bdc9' },
  transparent: { backgroundColor: '#eee4ea' },
  previewFoot: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  previewText: { paddingLeft: 3 },
  characterName: { color: ink, fontSize: 21, fontWeight: '900' },
  small: { color: muted, fontSize: 12 },
  save: { justifyContent: 'center', minHeight: 48, paddingHorizontal: 16, backgroundColor: pink, borderRadius: 12 },
  saveText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  pressed: { opacity: .75 },
  notice: { color: pink, fontSize: 13, fontWeight: '700' },
  label: { color: muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.35, marginTop: 4 },
  row: { flexDirection: 'row', gap: 7 },
  characterButton: { flex: 1, minHeight: 50, gap: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: line, borderRadius: 12, backgroundColor: '#fffdfa' },
  characterIcon: { color: pink, fontSize: 17 },
  active: { borderColor: pink, backgroundColor: '#fae0eb' },
  controlText: { fontSize: 13, fontWeight: '800', color: ink, textAlign: 'center' },
  tab: { flex: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: 2, borderWidth: 1, borderColor: line, borderRadius: 11 },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 7 },
  item: { width: '32%', minHeight: 75, justifyContent: 'center', alignItems: 'center', padding: 5, gap: 5, borderWidth: 1, borderColor: line, borderRadius: 11, backgroundColor: '#fffdfa' },
  swatch: { width: 28, height: 28, borderRadius: 9, borderWidth: 1, borderColor: '#553449', justifyContent: 'center', alignItems: 'center' },
  tick: { color: '#fff', backgroundColor: ink, fontWeight: '900', fontSize: 12, paddingHorizontal: 3, borderRadius: 5 },
  itemName: { color: ink, textAlign: 'center', fontSize: 11, fontWeight: '800' },
  detail: { color: muted, fontSize: 13 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, borderTopWidth: 1, borderTopColor: line, paddingTop: 11 },
  secondary: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 10, borderWidth: 1, borderColor: line },
  footer: { color: muted, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 18 },
});
