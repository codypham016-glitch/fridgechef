import Check from 'lucide-react-native/icons/check';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Camera from 'lucide-react-native/icons/camera';
import TimerIcon from 'lucide-react-native/icons/timer';
import type { ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Chef, type ChefMood } from '@/components/common/chef';
import { CheckMark } from '@/components/common/check-mark';
import { DateMark } from '@/components/inventory/date-mark';
import { FoodPicture } from '@/components/inventory/food-picture';
import { GiftBox, GiftPicture } from '@/components/games/gift-picture';
import { KitchenScene } from '@/components/games/kitchen-scene';
import { CATCHER, ChefWithBasket, GamePiece } from '@/components/games/pieces';
import { RescueStreakCard } from '@/components/rescue/rescue-streak';
import { gameColors } from '@/constants/game-art';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatClock } from '@/features/cooking/session';
import { FIELD, FLOOR_Y, RIM_Y, type Drop } from '@/features/games/fridge-catch';
import { giftName } from '@/features/games/gifts';
import { seasonOf } from '@/features/games/seasons';
import { fridgeMood } from '@/features/rescue/chef-says';
import { weekStart, type RescueStreak } from '@/features/rescue/streak';
import { AI_IS_ON, type ChapterId } from '@/features/tour/chapters';
import { useNow } from '@/hooks/use-now';
import type { IngredientCategory } from '@/services/inventory';
import { addDays } from '@/utils/dates';

import { Enter, Tapped, useAfter, usePassed, useTrack } from './clock';
import { MealPhotoFrame } from '@/components/recipes/meal-picture';
import { mealPhotos } from '@/constants/meal-photos';
import { ComingSoon, MiniButton, MiniScreen, STAGE } from './parts';

type Food = readonly [name: string, category: IngredientCategory];

/** The chef, with food landing around it. */
function ChefAndFood({ mood, quick = false }: { mood: ChefMood; quick?: boolean }) {
  const around: readonly (readonly [...Food, x: number, y: number])[] = [
    ['Tomato', 'vegetables', 14, 50],
    ['Lemon', 'fruits', 130, 14],
    ['Milk', 'dairy', 246, 50],
    ['Carrot', 'vegetables', 0, 190],
    ['Mushroom', 'vegetables', 262, 190],
    ['Avocado', 'fruits', 14, 330],
    ['Chicken', 'meat', 130, 376],
    ['Strawberry', 'fruits', 246, 330],
  ];
  return (
    <View style={styles.stage}>
      <Enter at={0} from="pop" style={styles.chef}>
        <Chef size={164} mood={mood} />
      </Enter>
      {around.map(([name, category, left, top], index) => (
        <Enter
          key={name}
          at={(quick ? 200 : 700) + index * (quick ? 70 : 160)}
          from="down"
          style={{ position: 'absolute', left, top }}
        >
          <FoodPicture name={name} category={category} size={78} mood="happy" />
        </Enter>
      ))}
    </View>
  );
}

const typed = 'Eggs, milk, spinach';
const keys = Array.from(typed, (_, index) => 600 + index * 75);

function AddFood() {
  const letters = usePassed(keys);
  const line = useTrack([4600, 5300, 6000, 6500], [0, 72, 0, 36]);
  const foods: readonly Food[] = [
    ['Eggs', 'eggs'],
    ['Milk', 'dairy'],
    ['Spinach', 'vegetables'],
  ];
  return (
    <MiniScreen room="kitchen" title="Add food" moods={[[6700, 'cheering']]}>
      <View style={styles.input}>
        <AppText variant="strong" numberOfLines={1} style={styles.fill}>
          {typed.slice(0, letters)}
        </AppText>
        <Tapped at={2700}>
          <MiniButton look="accent" label="Add" />
        </Tapped>
      </View>
      <View style={styles.tiles}>
        {foods.map(([name, category], index) => (
          <Enter key={name} at={2900 + index * 180} from="pop" style={styles.tile}>
            <FoodPicture name={name} category={category} size={52} />
            <AppText variant="label" color="ink">
              {name}
            </AppText>
          </Enter>
        ))}
      </View>
      <Enter at={4100} style={styles.camera}>
        <ScanBarcode size={64} color={colors.white} strokeWidth={1.25} />
        <Animated.View style={[styles.laser, { transform: [{ translateY: line }] }]} />
        <Enter at={6600} from="pop" style={styles.found}>
          <FoodPicture name="Pasta" category="pasta" size={44} />
          <View style={styles.fill}>
            <AppText variant="strong">Pasta</AppText>
            <AppText variant="label">500 g</AppText>
          </View>
          <CheckMark checked />
        </Enter>
      </Enter>
      <Enter at={7700} style={styles.photo}>
        <Camera size={20} color={colors.leaf} />
        <AppText variant="label" color="ink" style={styles.fill}>
          Or photograph the shelf
        </AppText>
        {!AI_IS_ON && <ComingSoon />}
      </Enter>
    </MiniScreen>
  );
}

const SHELF_ROW = 68;
const SORT_AT = 1900;
const USED_AT = 4700;
/** Place in the list: as it was added, sorted by date, and after the first one is used up. */
const shelf: readonly { food: Food; days: number; amount: string; places: number[] }[] = [
  { food: ['Cheddar', 'dairy'], days: 14, amount: '250 g', places: [0, 3, 2] },
  { food: ['Milk', 'dairy'], days: 3, amount: '1 l', places: [1, 2, 1] },
  { food: ['Strawberries', 'fruits'], days: 0, amount: '250 g', places: [2, 0, 0] },
  { food: ['Spinach', 'vegetables'], days: 1, amount: '200 g', places: [3, 1, 0] },
];

function Kitchen() {
  return (
    <MiniScreen
      room="kitchen"
      title="Kitchen"
      moods={[
        [SORT_AT + 500, 'worried'],
        [USED_AT + 200, 'cheering'],
      ]}
      tool={
        <AppText variant="label" color="headerSoft">
          Refrigerator
        </AppText>
      }
    >
      <View style={styles.fill}>
        {shelf.map((row, index) => (
          <ShelfRow key={row.food[0]} row={row} index={index} />
        ))}
        <Enter at={USED_AT + 500} style={styles.note}>
          <Check size={18} color={colors.leaf} strokeWidth={2.6} />
          <AppText variant="label" color="leaf">
            Strawberries used up
          </AppText>
        </Enter>
      </View>
    </MiniScreen>
  );
}

function ShelfRow({ row, index }: { row: (typeof shelf)[number]; index: number }) {
  const { today } = useNow();
  const [name, category] = row.food;
  const used = name === 'Strawberries';
  const [before, sorted, after] = row.places.map((place) => place * SHELF_ROW) as [
    number,
    number,
    number,
  ];
  const y = useTrack(
    [SORT_AT, SORT_AT + 800, USED_AT + 300, USED_AT + 900],
    [before, sorted, sorted, after],
  );
  const line = (
    <View style={styles.row}>
      <FoodPicture name={name} category={category} size={44} />
      <View style={styles.fill}>
        <AppText variant="strong">{name}</AppText>
        <DateMark date={addDays(today, row.days)} today={today} />
      </View>
      {used ? (
        <Tapped at={USED_AT}>
          <MiniButton look="quiet" label="Used it up" />
        </Tapped>
      ) : (
        <AppText variant="label">{row.amount}</AppText>
      )}
    </View>
  );
  return (
    <Animated.View style={[styles.shelfRow, { transform: [{ translateY: y }] }]}>
      <Enter at={150 + index * 130} until={used ? USED_AT + 200 : undefined}>
        {line}
      </Enter>
    </Animated.View>
  );
}

const SAVED_AT = 3400;

/** Home, with the app's own words for the chef and the streak. */
function Streak() {
  const { today } = useNow();
  const saved = useAfter(SAVED_AT + 300);
  const spinach = { name: 'Spinach', expiration_date: today };
  const soon = saved ? [] : [spinach];
  const { line } = fridgeMood({
    soon,
    past: [],
    rescuedToday: saved ? [spinach.name] : [],
    isEmpty: false,
    today,
  });
  const results = ['quiet', 'saved', 'saved', 'saved', saved ? 'saved' : 'open'] as const;
  const streak: RescueStreak = {
    weeks: saved ? 4 : 3,
    savedThisWeek: saved,
    today: saved ? [spinach.name] : [],
    recent: results.map((result, index) => ({
      start: addDays(weekStart(today), (index - 4) * 7),
      result,
    })),
  };
  const grow = useTrack([SAVED_AT + 300, SAVED_AT + 500, SAVED_AT + 800], [1, 1.05, 1]);
  return (
    <MiniScreen
      title="Home"
      moods={[
        [900, 'worried'],
        [SAVED_AT + 300, 'cheering'],
      ]}
    >
      <Enter at={900} from="pop" style={styles.says}>
        <AppText variant="strong">{line}</AppText>
      </Enter>
      <Enter at={300}>
        <Animated.View style={{ transform: [{ scale: grow }] }}>
          <RescueStreakCard streak={streak} soon={soon} past={[]} today={today} />
        </Animated.View>
      </Enter>
      <Enter at={600} until={SAVED_AT + 300} style={styles.row}>
        <FoodPicture name="Spinach" category="vegetables" size={44} />
        <View style={styles.fill}>
          <AppText variant="strong">Spinach</AppText>
          <DateMark date={today} today={today} />
        </View>
        <Tapped at={SAVED_AT}>
          <MiniButton look="quiet" label="Used it up" />
        </Tapped>
      </Enter>
    </MiniScreen>
  );
}

function Recipes() {
  const listed = useAfter(5600);
  const foods: readonly Food[] = [
    ['Spinach', 'vegetables'],
    ['Cheddar', 'dairy'],
    ['Butter', 'dairy'],
  ];
  return (
    <MiniScreen room="recipes" title="Recipes" moods={[[3000, 'cheering']]}>
      <Enter at={1900} style={styles.recipe}>
        <MealPhotoFrame photo={mealPhotos['spinach-omelette']!} height={118} />
        <View style={styles.recipeText}>
          <Enter at={2300}>
            <AppText variant="heading">Spinach and cheddar omelette</AppText>
            <AppText variant="label">11 min, easy</AppText>
          </Enter>
          <Enter at={3000} style={styles.line}>
            <Check size={18} strokeWidth={2.6} color={colors.leaf} />
            <AppText variant="strong" color="leaf">
              You have 3 of 4
            </AppText>
          </Enter>
          <Enter at={3700}>
            <AppText>To buy: Eggs</AppText>
          </Enter>
          <Enter at={4400}>
            <Tapped at={5600}>
              <MiniButton
                look={listed ? 'quiet' : 'primary'}
                label={listed ? 'Eggs are on your list' : 'Add 1 item to shopping list'}
              />
            </Tapped>
          </Enter>
        </View>
      </Enter>
      <View style={styles.recipeFoods}>
        {foods.map(([name, category], index) => (
          <Enter key={name} at={250 + index * 260} from="down">
            <FoodPicture name={name} category={category} size={48} />
          </Enter>
        ))}
      </View>
    </MiniScreen>
  );
}

const PLAN_AT = 3300;
const days: readonly { day: string; meal: string; slug: string; at: number }[] = [
  { day: 'Mon', meal: 'Spinach omelette', slug: 'spinach-omelette', at: 600 },
  { day: 'Tue', meal: 'Lemon salmon', slug: 'lemon-salmon', at: PLAN_AT + 300 },
  { day: 'Wed', meal: 'Tomato pasta', slug: 'tomato-pasta', at: 1500 },
  { day: 'Thu', meal: 'Fried rice', slug: 'fried-rice', at: PLAN_AT + 550 },
  { day: 'Fri', meal: 'Beef and broccoli', slug: 'beef-broccoli', at: PLAN_AT + 800 },
];

function Week() {
  const listed = useAfter(6300);
  return (
    <MiniScreen
      room="recipes"
      title="My week"
      moods={[[PLAN_AT + 1100, 'cheering']]}
      tool={
        <Tapped at={PLAN_AT}>
          <MiniButton look="accent" label="Plan for me" />
        </Tapped>
      }
    >
      <View style={styles.days}>
        {days.map(({ day, meal, slug, at }) => (
          <View key={day} style={styles.day}>
            <AppText variant="label" style={styles.dayName}>
              {day}
            </AppText>
            <View style={styles.slot}>
              <Enter at={at} from="down" style={styles.meal}>
                <View style={styles.mealPhoto}>
                  <MealPhotoFrame photo={mealPhotos[slug]!} height={36} />
                </View>
                <AppText variant="strong" numberOfLines={1} style={styles.fill}>
                  {meal}
                </AppText>
              </Enter>
            </View>
          </View>
        ))}
      </View>
      <Enter at={5000} style={styles.under}>
        <Tapped at={6300}>
          <MiniButton
            look={listed ? 'quiet' : 'primary'}
            label={listed ? '4 items are on your list' : 'Add 4 items to shopping list'}
          />
        </Tapped>
      </Enter>
    </MiniScreen>
  );
}

const aisles: readonly { aisle: string; items: readonly { food: Food; at: number }[] }[] = [
  {
    aisle: 'Produce',
    items: [
      { food: ['Lemon', 'fruits'], at: 2000 },
      { food: ['Bananas', 'fruits'], at: 2700 },
    ],
  },
  { aisle: 'Pantry', items: [{ food: ['Pasta', 'pasta'], at: 3400 }] },
  { aisle: 'Dairy', items: [{ food: ['Eggs', 'eggs'], at: 4100 }] },
];

function Shopping() {
  const away = useAfter(5900);
  return (
    <MiniScreen room="shopping" title="Shopping" moods={[[5900, 'cheering']]}>
      {aisles.map(({ aisle, items }, index) => (
        <Enter key={aisle} at={200 + index * 250}>
          <AppText variant="label" style={styles.aisle}>
            {aisle}
          </AppText>
          <View style={styles.card}>
            {items.map(({ food, at }) => (
              <Bought key={food[0]} food={food} at={at} />
            ))}
          </View>
        </Enter>
      ))}
      <Enter at={4600} style={styles.under}>
        <Tapped at={5900}>
          <MiniButton
            look={away ? 'quiet' : 'primary'}
            label={away ? 'All 4 are in your kitchen' : 'Put away 4 items'}
          />
        </Tapped>
      </Enter>
    </MiniScreen>
  );
}

function Bought({ food: [name, category], at }: { food: Food; at: number }) {
  const bought = useAfter(at);
  return (
    <View style={styles.item}>
      <FoodPicture name={name} category={category} size={32} />
      <AppText
        variant="strong"
        color={bought ? 'inkSoft' : 'ink'}
        style={[styles.fill, bought && styles.crossedOff]}
      >
        {name}
      </AppText>
      <Tapped at={at}>
        <CheckMark checked={bought} />
      </Tapped>
    </View>
  );
}

const TIMER_AT = 2200;
const NEXT_AT = 5400;
const seconds = Array.from({ length: 6 }, (_, index) => TIMER_AT + (index + 1) * 1000);

function Cooking() {
  const next = useAfter(NEXT_AT);
  const started = useAfter(TIMER_AT);
  const time = formatClock((60 - usePassed(seconds)) * 1000);
  const step = next ? 2 : 1;
  return (
    <MiniScreen
      title={`Step ${step + 1} of 4`}
      tool={
        <View style={styles.steps}>
          {[0, 1, 2, 3].map((index) => (
            <View
              key={index}
              style={[
                styles.step,
                index < step && { backgroundColor: colors.headerSoft },
                index === step && { backgroundColor: colors.onHeader },
              ]}
            />
          ))}
        </View>
      }
    >
      <View style={styles.fill}>
        <Enter at={100} until={NEXT_AT + 50} style={styles.instruction}>
          <AppText style={styles.big}>Melt the butter and wilt the spinach.</AppText>
          <View style={styles.chips}>
            <MiniButton look="quiet" label="2 oz spinach" />
            <MiniButton look="quiet" label="1 tbsp butter" />
          </View>
          <Tapped at={TIMER_AT}>
            <View style={styles.timer}>
              <TimerIcon size={24} color={colors.leaf} />
              <AppText style={started ? styles.time : styles.timeIdle}>
                {started ? time : 'Start timer, 1 min'}
              </AppText>
            </View>
          </Tapped>
        </Enter>
        <Enter at={NEXT_AT + 200} style={styles.instruction}>
          <AppText style={styles.big}>
            Pour in the eggs and pull the edges toward the middle.
          </AppText>
          <View style={styles.chips}>
            <MiniButton look="quiet" label="3 eggs" />
          </View>
          <View style={styles.chips}>
            <MiniButton
              look="quiet"
              label={`Step 2: ${time}`}
              icon={<TimerIcon size={18} color={colors.leaf} />}
            />
          </View>
        </Enter>
      </View>
      <View style={styles.foot}>
        <MiniButton look="quiet" label="Ask a question" />
        <Tapped at={NEXT_AT} style={styles.fill}>
          <MiniButton label="Next step" />
        </Tapped>
      </View>
    </MiniScreen>
  );
}

const MEALS = 5;
const groups: readonly { food: Food; label: string; meals: number }[] = [
  { food: ['Carrots', 'vegetables'], label: 'Vegetables and fruit', meals: 4 },
  { food: ['Bread', 'bread'], label: 'Grains', meals: 2 },
  { food: ['Salmon', 'seafood'], label: 'Fish and seafood', meals: 1 },
  { food: ['Milk', 'dairy'], label: 'Dairy and eggs', meals: 2 },
];

function Insights() {
  return (
    <MiniScreen room="me" title="Nutrition insights">
      <View style={styles.groups}>
        {groups.map((group, index) => (
          <Group key={group.label} group={group} at={300 + index * 450} />
        ))}
      </View>
      <Enter at={3200} style={[styles.card, styles.idea]}>
        <AppText variant="strong">For more variety</AppText>
        <AppText>No beans, nuts or seeds yet. Chickpeas would add some.</AppText>
      </Enter>
    </MiniScreen>
  );
}

function Group({ group, at }: { group: (typeof groups)[number]; at: number }) {
  const share = group.meals / MEALS;
  // Slides in from the left inside the track, because a stretched bar loses its round end.
  const x = useTrack([at + 200, at + 1100], [-100, (share - 1) * 100]);
  return (
    <Enter at={at} style={styles.group}>
      <FoodPicture name={group.food[0]} category={group.food[1]} size={36} />
      <View style={styles.fill}>
        <View style={styles.between}>
          <AppText variant="label" color="ink">
            {group.label}
          </AppText>
          <AppText variant="label">
            {group.meals} of {MEALS}
          </AppText>
        </View>
        <View style={styles.track}>
          <Animated.View
            style={[
              styles.bar,
              {
                transform: [
                  {
                    translateX: x.interpolate({
                      inputRange: [-100, 0],
                      outputRange: ['-100%', '0%'],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </View>
    </Enter>
  );
}

/** The field of the game is drawn as wide as the screen, and only its lower part shows. */
const FIELD_SCALE = STAGE.width / FIELD.width;
const GAME_CHEF = 96 * FIELD_SCALE;
const PIECE = 52;
const FALL_MS = 900;
const OPEN_AT = 6300;
type Fall = { piece: Pick<Drop, 'kind' | 'food'>; x: number; lands: number; points?: number };

/** Fridge Catch: a few catches, one mold dodged, then the gift of the day. */
function Game() {
  const { today } = useNow();
  const season = seasonOf(today);
  const falls: readonly Fall[] = [
    { piece: { kind: 'fresh', food: season.foods[0]! }, x: 110, lands: 1500, points: 10 },
    { piece: { kind: 'fresh', food: season.foods[7]! }, x: 250, lands: 2500, points: 10 },
    { piece: { kind: 'moldy', food: 'moldy cheese' }, x: 90, lands: 3300 },
    { piece: { kind: 'treat', food: season.treats[0]! }, x: 190, lands: 4200, points: 30 },
  ];
  const catches = falls.filter((fall) => fall.points !== undefined);
  const caught = usePassed(catches.map(({ lands }) => lands));
  const calm = usePassed(catches.map(({ lands }) => lands + 600));
  const score = catches.slice(0, caught).reduce((sum, { points = 0 }) => sum + points, 0);
  const opened = useAfter(OPEN_AT);
  const chefX = useTrack(
    [700, 1400, 1700, 2400, 3400, 4100, 4500, 5100],
    [180, 110, 110, 250, 250, 190, 190, 262].map((x) => x * FIELD_SCALE - GAME_CHEF / 2),
  );
  return (
    <MiniScreen
      title="Fridge Catch"
      chefInside
      tool={
        <AppText variant="heading" color="onHeader">
          {score}
        </AppText>
      }
    >
      <View style={styles.game}>
        <View style={styles.field}>
          <KitchenScene
            width={STAGE.width}
            season={season.id}
            decorations={opened ? ['tree'] : []}
          />
          {falls.map((fall) => (
            <Falling key={fall.lands} {...fall} />
          ))}
          <Animated.View style={[styles.gameChef, { transform: [{ translateX: chefX }] }]}>
            <ChefWithBasket
              size={GAME_CHEF}
              mood={caught > calm || opened ? 'cheering' : 'happy'}
              outfit={season.outfit}
            />
          </Animated.View>
          {catches.map(({ x, lands, points }) => (
            <Enter
              key={lands}
              at={lands}
              until={lands + 500}
              style={[styles.points, { left: x * FIELD_SCALE - 30 }]}
            >
              <MiniButton look="quiet" label={`+${points}`} />
            </Enter>
          ))}
        </View>
        <Enter at={5000} from="down" style={styles.gift}>
          {opened ? <GiftPicture id="tree" size={60} /> : <GiftBox size={60} />}
          <View style={styles.fill}>
            <AppText variant="strong">{opened ? giftName('tree') : "Today's gift"}</AppText>
            {opened ? (
              <AppText variant="label">It&apos;s in your chef&apos;s kitchen now.</AppText>
            ) : (
              <Tapped at={OPEN_AT} style={styles.openGift}>
                <MiniButton look="accent" label="Open gift" />
              </Tapped>
            )}
          </View>
        </Enter>
      </View>
    </MiniScreen>
  );
}

/** Falls into the basket, or past it to the floor. */
function Falling({ piece, x, lands, points }: Fall) {
  const isCaught = points !== undefined;
  const end = isCaught ? lands : lands + 220;
  const y = useTrack(
    [lands - FALL_MS, end],
    [200, isCaught ? RIM_Y : FLOOR_Y].map((at) => at * FIELD_SCALE - PIECE / 2),
    Easing.in(Easing.quad),
  );
  const shown = useTrack([lands - FALL_MS - 1, lands - FALL_MS, end, end + 60], [0, 1, 1, 0]);
  return (
    <Animated.View
      style={[
        styles.falling,
        { left: x * FIELD_SCALE - PIECE / 2, opacity: shown, transform: [{ translateY: y }] },
      ]}
    >
      <GamePiece piece={piece} size={PIECE} />
    </Animated.View>
  );
}

function Yours() {
  const rows: readonly (readonly [string, ReactNode])[] = [
    ['Allergies', 'Peanuts'],
    ['Diet', 'Vegetarian'],
    ['Food goals', 'More fiber'],
    ['AI features', 'Off until you say yes'],
  ];
  return (
    <MiniScreen room="me" title="Your preferences">
      <View style={styles.card}>
        {rows.map(([label, value], index) => (
          <Enter key={label} at={250 + index * 200} style={styles.setting}>
            <AppText variant="strong">{label}</AppText>
            <Enter at={1500 + index * 700} from="pop">
              <MiniButton look="quiet" label={String(value)} />
            </Enter>
          </Enter>
        ))}
      </View>
      <Enter at={4700} style={[styles.card, styles.phone]}>
        <View style={styles.fill}>
          <AppText variant="strong">Phone app</AppText>
          <AppText variant="label">With reminders for food to use up</AppText>
        </View>
        <ComingSoon />
      </Enter>
    </MiniScreen>
  );
}

export const pictures: Record<ChapterId, () => ReactNode> = {
  hello: () => <ChefAndFood mood="happy" />,
  add: AddFood,
  kitchen: Kitchen,
  streak: Streak,
  recipes: Recipes,
  week: Week,
  shopping: Shopping,
  cooking: Cooking,
  insights: Insights,
  game: Game,
  yours: Yours,
  end: () => <ChefAndFood quick mood="cheering" />,
};

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  card: { borderRadius: radius.card, backgroundColor: colors.raised, overflow: 'hidden' },
  under: { marginTop: spacing.md },

  stage: { width: STAGE.width, height: STAGE.height },
  chef: { position: 'absolute', left: 88, top: 134 },

  input: {
    height: 48,
    paddingLeft: spacing.md,
    paddingRight: 6,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tiles: { marginTop: spacing.md, height: 86, flexDirection: 'row', gap: spacing.sm },
  tile: {
    flex: 1,
    paddingTop: spacing.sm,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
    alignItems: 'center',
    gap: 2,
  },
  camera: {
    marginTop: spacing.md,
    height: 92,
    borderRadius: radius.card,
    backgroundColor: colors.night,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  laser: {
    position: 'absolute',
    top: 9,
    width: 120,
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
  },
  found: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    top: 14,
    padding: spacing.sm + 2,
    borderRadius: radius.control,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  photo: { marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },

  shelfRow: { position: 'absolute', top: 0, left: 0, right: 0 },
  row: {
    height: SHELF_ROW - spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  note: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: SHELF_ROW * 3 + spacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },

  says: {
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.forestTint,
  },

  recipe: { borderRadius: radius.card, backgroundColor: colors.raised, overflow: 'hidden' },
  recipeText: { padding: spacing.md, paddingTop: spacing.lg, gap: spacing.sm },
  recipeFoods: {
    position: 'absolute',
    top: 88,
    right: spacing.xl,
    flexDirection: 'row',
    gap: spacing.xs,
  },

  mealPhoto: { width: 36, borderRadius: radius.pill, overflow: 'hidden' },
  days: { gap: 6 },
  day: { flexDirection: 'row', alignItems: 'center' },
  dayName: { width: 40 },
  slot: {
    flex: 1,
    height: 46,
    borderRadius: radius.control,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.edge,
  },
  meal: {
    position: 'absolute',
    top: -1,
    left: -1,
    right: -1,
    bottom: -1,
    paddingHorizontal: 6,
    borderRadius: radius.control,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  aisle: { marginBottom: 2 },
  item: {
    height: 46,
    paddingLeft: spacing.sm,
    paddingRight: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  crossedOff: { textDecorationLine: 'line-through' },

  steps: { flexDirection: 'row', gap: 4 },
  step: {
    width: 28,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.headerLift,
  },
  instruction: { position: 'absolute', top: 0, left: 0, right: 0, gap: spacing.lg },
  big: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 28, letterSpacing: -0.3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  timer: {
    height: 56,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  time: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, fontVariant: ['tabular-nums'] },
  timeIdle: { fontFamily: fonts.semibold },
  foot: { flexDirection: 'row', gap: spacing.sm },

  groups: { gap: spacing.md },
  group: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  track: {
    marginTop: spacing.xs,
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.neutral,
  },
  bar: { width: '100%', height: '100%', borderRadius: radius.pill, backgroundColor: colors.leaf },
  idea: { marginTop: spacing.lg, padding: spacing.md, gap: 2 },

  game: {
    // The scene fills the sheet up to its edges.
    flex: 1,
    margin: -spacing.lg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    overflow: 'hidden',
    backgroundColor: gameColors.wall,
  },
  field: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  gameChef: {
    position: 'absolute',
    left: 0,
    top: (FIELD.height - 16) * FIELD_SCALE - (GAME_CHEF * CATCHER.height) / CATCHER.width,
  },
  falling: { position: 'absolute', top: 0 },
  points: { position: 'absolute', top: (RIM_Y - 80) * FIELD_SCALE, width: 60 },
  gift: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    minHeight: 92,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  openGift: { alignSelf: 'flex-start', marginTop: spacing.xs },

  setting: {
    minHeight: 50,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  phone: {
    marginTop: spacing.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
