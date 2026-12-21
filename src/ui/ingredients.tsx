import * as Haptics from 'expo-haptics';
import { Check, X } from 'lucide-react-native';
import { Dimensions, Platform, Pressable, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import type { Ingredient } from '@/lib/data';

import { Txt } from './kit';
import { c, motion, shadow } from './theme';

/** Cheap local estimate of how many ideas the selection can make, shown as an estimate (never a promise). Kept deliberately low (3 to 6) so it does not overshoot the handful of dishes the results screen returns. 0 below 3 items. */
export function estimateDishes(n: number) {
  return n < 3 ? 0 : Math.min(6, Math.max(3, Math.round(n / 2)));
}

const EMOJI: [string, string][] = [
  ['tomato', '🍅'], ['cherry', '🍒'], ['onion', '🧅'], ['shallot', '🧅'], ['garlic', '🧄'], ['potato', '🥔'], ['sweet potato', '🍠'], ['carrot', '🥕'],
  ['pepper', '🫑'], ['chili', '🌶️'], ['chilli', '🌶️'], ['jalape', '🌶️'], ['cucumber', '🥒'], ['zucchini', '🥒'], ['courgette', '🥒'], ['eggplant', '🍆'], ['aubergine', '🍆'],
  ['broccoli', '🥦'], ['cauliflower', '🥦'], ['lettuce', '🥬'], ['spinach', '🥬'], ['kale', '🥬'], ['salad', '🥗'], ['rocket', '🥬'], ['arugula', '🥬'], ['cabbage', '🥬'],
  ['corn', '🌽'], ['mushroom', '🍄'], ['avocado', '🥑'], ['olive', '🫒'], ['pea', '🫛'], ['bean', '🫘'], ['chickpea', '🫘'], ['lentil', '🫘'], ['ginger', '🫚'],
  ['basil', '🌿'], ['parsley', '🌿'], ['thyme', '🌿'], ['rosemary', '🌿'], ['mint', '🌿'], ['coriander', '🌿'], ['cilantro', '🌿'], ['dill', '🌿'], ['herb', '🌿'], ['sage', '🌿'],
  ['lemon', '🍋'], ['lime', '🍋‍🟩'], ['orange', '🍊'], ['apple', '🍎'], ['pear', '🍐'], ['banana', '🍌'], ['strawberr', '🍓'], ['berr', '🫐'], ['grape', '🍇'], ['peach', '🍑'],
  ['mango', '🥭'], ['pineapple', '🍍'], ['melon', '🍈'], ['watermelon', '🍉'], ['coconut', '🥥'], ['kiwi', '🥝'], ['fig', '🫒'],
  ['egg', '🥚'], ['milk', '🥛'], ['butter', '🧈'], ['cheese', '🧀'], ['mozzarella', '🧀'], ['parmesan', '🧀'], ['feta', '🧀'], ['halloumi', '🧀'], ['cream', '🥛'], ['yogurt', '🥛'], ['yoghurt', '🥛'],
  ['chicken', '🍗'], ['turkey', '🍗'], ['duck', '🍗'], ['beef', '🥩'], ['steak', '🥩'], ['pork', '🥩'], ['lamb', '🥩'], ['bacon', '🥓'], ['ham', '🍖'], ['sausage', '🌭'], ['salami', '🍖'],
  ['salmon', '🐟'], ['tuna', '🐟'], ['fish', '🐟'], ['cod', '🐟'], ['shrimp', '🍤'], ['prawn', '🍤'], ['crab', '🦀'], ['lobster', '🦞'], ['mussel', '🦪'], ['squid', '🦑'],
  ['bread', '🍞'], ['baguette', '🥖'], ['toast', '🍞'], ['pasta', '🍝'], ['spaghetti', '🍝'], ['noodle', '🍜'], ['rice', '🍚'], ['flour', '🌾'], ['oat', '🌾'], ['tortilla', '🫓'], ['pita', '🫓'],
  ['tofu', '🧆'], ['hummus', '🧆'], ['nut', '🥜'], ['almond', '🥜'], ['peanut', '🥜'], ['walnut', '🌰'], ['honey', '🍯'], ['jam', '🍓'], ['chocolate', '🍫'], ['sugar', '🍬'],
  ['oil', '🫒'], ['vinegar', '🍶'], ['sauce', '🥫'], ['ketchup', '🥫'], ['mustard', '🥫'], ['mayo', '🥫'], ['soy', '🥫'], ['stock', '🥫'], ['broth', '🥫'], ['can', '🥫'], ['paste', '🥫'],
  ['salt', '🧂'], ['spice', '🧂'], ['cumin', '🧂'], ['paprika', '🧂'], ['wine', '🍷'], ['beer', '🍺'], ['water', '💧'], ['juice', '🧃'], ['coffee', '☕'], ['tea', '🍵'], ['jar', '🫙'], ['pickle', '🫙'],
];
const FALLBACK = { fresh: '🥬', fridge: '🧊', added: '🍽️' } as const;

/** Apple-emoji glyph for an ingredient name: longest keyword wins, singular or plural, else a group fallback. */
export function emojiFor(name: string, group: Ingredient['group']) {
  const n = name.toLowerCase();
  let best = ''; let glyph: string = FALLBACK[group];
  for (const [k, e] of EMOJI) if (k.length > best.length && n.includes(k)) { best = k; glyph = e; }
  return glyph;
}

const TINT = { fresh: c.herbTint, fridge: c.blush, added: c.sand } as const;
const gap = 12;
/** Tile width for a 3-column grid inside the 560pt column with 24pt page padding, capped at 112. */
export const tileWidth = Math.min(112, Math.floor((Math.min(Dimensions.get('window').width, 560) - 48 - gap * 2) / 3));
export const tileGap = gap;

type TileProps = { ing: Ingredient; selected: boolean; onPress: () => void; index?: number; badge?: 'check' | 'x'; label: string };
/** Rounded ingredient tile: big emoji on a soft tint, name below. Selected = raspberry ring + badge. */
export function IngredientTile({ ing, selected, onPress, index = 0, badge = 'check', label }: TileProps) {
  const reduced = useReducedMotion();
  const sc = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  const removed = badge === 'x' && !selected;
  const spring = (v: number) => { if (!reduced) sc.set(withSpring(v, motion.spring)); };
  return (
    // The entrance and the press scale live on separate views so the two animations never fight over `transform`.
    <Animated.View entering={reduced ? undefined : FadeInDown.delay(Math.min(index, 14) * 45).duration(motion.base)} style={{ width: tileWidth }}>
    <Animated.View style={[a, shadow.card, { width: tileWidth, borderRadius: 22, backgroundColor: c.surface }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={badge === 'x' ? undefined : { selected }}
        onPress={() => { if (Platform.OS === 'ios') Haptics.selectionAsync(); onPress(); }} onPressIn={() => spring(0.94)} onPressOut={() => spring(1)}
        style={{ borderRadius: 22, borderWidth: 3, borderColor: selected ? c.raspberry : 'transparent', overflow: 'hidden', minHeight: 44 }}>
        <View style={{ backgroundColor: TINT[ing.group], height: tileWidth * 0.62, alignItems: 'center', justifyContent: 'center', opacity: removed ? 0.4 : 1 }}>
          <Txt allowFontScaling={false} style={{ fontSize: 40, lineHeight: 50 }}>{emojiFor(ing.name, ing.group)}</Txt>
        </View>
        <View style={{ paddingHorizontal: 6, paddingVertical: 8, minHeight: 44, justifyContent: 'center' }}>
          <Txt v="labelM" center numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8} style={removed ? { textDecorationLine: 'line-through' } : undefined}>{ing.name}</Txt>
        </View>
        {selected ? (
          <View style={{ position: 'absolute', top: 6, end: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: c.raspberryFill, alignItems: 'center', justifyContent: 'center' }}>
            {badge === 'x' ? <X size={14} color={c.white} strokeWidth={2.5} /> : <Check size={14} color={c.white} strokeWidth={3} />}
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
    </Animated.View>
  );
}
