# Store listings and forms

Drafts to copy into App Store Connect and Play Console. Each answer follows from the code as of version
1.0.0, and has to change with it. Policies change too: read the linked pages again when you submit. They were
last compared with the app on December 25, 2026.

## Listing

**Name:** in `constants/brand.json`, chosen by the product owner on December 26, 2026, knowing that other pantry and
recipe apps on the App Store use the same word:
[1](https://apps.apple.com/app/id6759448752), [2](https://apps.apple.com/ca/app/pantrio/id6744987550),
[3](https://apps.apple.com/us/app/id6762813456). The bare name may be refused at upload, so have a longer title
ready, up to 30 characters. Apple asks for a unique name (2.3.7) and rejects copycats (4.1), and Google rejects
titles that can be mistaken for another app
([impersonation](https://support.google.com/googleplay/android-developer/answer/9888374?hl=en)). No trademark
search was done. Settle it before the first upload: `com.fridgechef.app` can't change after it.
**Subtitle** (Apple, 30 characters): Cook what you have
**Short description** (Google, 80 characters): Track your food, cook what needs using, and shop only for what is missing.
**Category:** Food & Drink
**Keywords** (Apple, 100 characters): pantry,fridge,recipes,leftovers,meal planner,shopping list,expiry,food waste,ingredients,cooking
**Price:** Free. No purchases, no ads.
**Links:** website `/`, privacy `/privacy`, support `/support`, account deletion `/delete-account`

**Description:**

> Know what is in your kitchen, and use it.
>
> Pantrio keeps track of the food you have and when it should be used. Add it by typing, by scanning a
> barcode, or from a photo of your shelf.
>
> - See what to use first
> - Get recipe ideas from your own food, with what you have and what is missing
> - Plan breakfast, lunch and dinner for the week
> - Put everything the week lacks on one shopping list, sorted by aisle
> - Cook step by step, with timers that keep running
> - Read your kitchen and cross off your list without a connection
>
> Tell Pantrio about allergies and diets, and it leaves out recipes that name those foods. The check
> goes by ingredient names. Always read the labels.
>
> Pantrio is not a medical device and does not diagnose, treat, cure, or prevent any medical condition.
> Nutrition values are estimates. Ask a doctor or dietitian before you change your diet for your health.
>
> Recipes, plans and photo reading are written by AI and can be wrong. They are optional: nothing is sent
> to the AI service until you allow it, and everything else works without it.
>
> Free, without ads.

**Screenshots:** `/mnt/project-files/store/` in the project has drafts from the web version, in sizes both
stores take. Replace them with pictures from the real iPhone, iPad and Android apps before submitting,
because the stores want to see the app itself. Make new drafts with `e2e/shots.mjs`:

| For                    | Command                                      | Pixels    |
| ---------------------- | -------------------------------------------- | --------- |
| iPhone, large display  | `node e2e/shots.mjs iphone 440 956 3`        | 1320×2868 |
| iPhone, medium display | `node e2e/shots.mjs iphone-medium 402 874 3` | 1206×2622 |
| iPad, 13 inch          | `node e2e/shots.mjs ipad 1032 1376 2`        | 2064×2752 |
| Android phone          | `node e2e/shots.mjs android 360 640 3`       | 1080×1920 |

Google also needs a 1024×500 feature graphic and a 512×512 icon.

## Notes for the reviewer

> Pantrio needs an account, because it keeps the same kitchen on all of someone's devices. Please use: [create a test account on production with some food, recipes
> and a planned week, and put its email and password here].
>
> AI features (Recipes > Find recipes) ask for permission first and name the provider, Anthropic. Every AI
> answer has a "Report" button. Account deletion: Profile > Delete account.
> The camera is used for barcodes and food photos. Notifications are local and off until turned on.

## Age

Say that the app is for people of 13 and older, and not aimed at children. The terms say the same.

**Apple** ([questionnaire](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/)):
answer No or None to everything, and look hard at these:

- _Health or Wellness Topics:_ **yes.** The app shows estimated nutrition, general food
  goals and a diary of food, water, exercise and weight.
- _Medical or Treatment Information:_ none. The app has no conditions, treatment, goal weight or advice on how much to eat, and
  sends people with a condition to their doctor or dietitian. Keep it that way, or look at this again.
- _User-Generated Content, Messaging and Chat:_ no. People never see each other's content.
- _Alcohol:_ recipes can call for wine or beer. "Infrequent" is the honest answer.
- _Unrestricted Web Access, Advertising, Social Media:_ no.
- _Shared Location, Dating and Relationships:_ no. Apple asks these two since
  [November 2026](https://developer.apple.com/news/?id=yxkh08us).

**Google** (IARC questionnaire): category "Utility, Productivity, Communication or Other". No violence,
sexual content, gambling, purchases, location sharing or contact between users.

**Google target audience:** choose 13–15, 16–17 and 18 and over. The chef and the food faces are cartoons, and
Google can reject a listing for older people whose pictures look
[made for children](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en-GB). Lead
the screenshots with the kitchen, recipes and week, and never write "for kids".

**Google health declaration:** every app fills in this
[form](https://support.google.com/googleplay/android-developer/answer/14738291?hl=en). Choose "Nutrition and
Weight Management", which includes planning meals. Nothing under Medical. The disclaimer in the description
above belongs to it, so keep it.

## Apple privacy labels

Nothing is used for tracking, and there is no advertising or analytics SDK. Everything is linked to the
person, and used for App Functionality only, unless it says otherwise.

| Data type                         | What it is here                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| Name, Email Address               | The account                                                                               |
| Health                            | Allergies, diets, food goals, and a diary of food, water, exercise and weight. Declare it |
| Photos or Videos                  | Photos of food, and photos sent to be read                                                |
| Other User Content                | Food, recipes, plans, lists, questions to the AI, reports                                 |
| User ID                           | The account number                                                                        |
| Product Interaction               | How often AI features are used, for limits                                                |
| Crash Data, Other Diagnostic Data | Error reports                                                                             |

## Google Data safety

[Google's explanation](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). A
service that works for you, such as Supabase or Anthropic, does not count as "sharing", as long as their
contract says so. Check their data processing terms.

- Collects or shares user data: **yes**. Encrypted in transit: **yes**. Can ask for deletion: **yes**, with
  the `/delete-account` address.
- Shared: **no**. Barcode numbers go to Open Food Facts without anything about the person.

| Data type                    | Required or optional | Purpose                                                                       |
| ---------------------------- | -------------------- | ----------------------------------------------------------------------------- |
| Email address, user ID       | Required             | Account management, app functionality                                         |
| Name                         | Optional             | Account management, app functionality                                         |
| Health info                  | Optional             | App functionality: allergies, diets, food goals, food diary, weight, exercise |
| Photos                       | Optional             | App functionality                                                             |
| Other user-generated content | Optional             | App functionality                                                             |
| App interactions             | Optional             | App functionality: AI limits                                                  |
| Crash logs, diagnostics      | Required             | App functionality: fixing faults                                              |

Voice: only browsers can dictate, and the browser does it. The phone apps have no microphone access.

**Permissions to explain in Play Console:** exact alarms, for cooking timers people start themselves. If
Google objects, remove `SCHEDULE_EXACT_ALARM` from `app.config.ts`. Timers then can be a few minutes late.

## Packages that see data

Checked in `package.json` on December 24, 2026. None of them is an advertising, analytics or crash service.

| Package                            | What leaves the device                                                                                                                                                                                                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@supabase/supabase-js`            | Everything listed above, to your own Supabase project                                                                                                                                                                                                                                           |
| `expo-updates`                     | Checks for updates at Expo: app version, platform and a random install number                                                                                                                                                                                                                   |
| `expo-notifications`               | Nothing. Remote notifications are off                                                                                                                                                                                                                                                           |
| `expo-camera`, `expo-image-picker` | Nothing by themselves. On Android the scanner is Google's ML Kit, which sends Google technical data: see [its disclosure](https://developers.google.com/ml-kit/android-data-disclosure). The privacy policy says so. Add "Device or other IDs" and "Diagnostics" to the Data safety form for it |

`expo-updates` asks Expo's servers, so name Expo in the privacy policy when you turn updates on. Until
`EAS_PROJECT_ID` is set, they are off.

Expo and React Native bring their own iOS privacy manifests (`PrivacyInfo.xcprivacy`). After the first
production build, look for emails from Apple about missing "required reason" APIs.

## Rules worth reading again

Compared on December 25, 2026 with the [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
of October 16, 2026, and with Google's policies up to its
[October 2026 announcement](https://support.google.com/googleplay/android-developer/answer/18100766?hl=en).

**In place**

- Apple 5.1.1(v): deletion inside the app: Profile > Delete account. Google wants it
  [on the web too](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en): `/delete-account`.
- Apple 5.1.1(x): a name is optional.
- Apple 5.1.2(i): permission before personal data goes to a third-party AI. The server checks it too.
- Google, [AI-generated content](https://support.google.com/googleplay/android-developer/answer/14094294?hl=en):
  recipes and cooking answers can be reported in the app.
- Android 16 (API 36), which Google requires of new apps, is what Expo 58 targets. Photos come from the system's
  picker, so no photo permission is needed. Code shrinking (R8), required from February 15, 2027, is on.

**Before the first upload**

- Settle the name, see Listing.
- `EXPO_PUBLIC_LEGAL_NAME` and `EXPO_PUBLIC_SUPPORT_EMAIL`. Apple 1.5 and both privacy rules need a real contact.
- The Claude key. Recipes come only from AI, and Apple rejects an app whose main feature doesn't answer (2.1).
  Set `AI_IS_ON` too, so that nothing in the app says "Coming soon".
- Google sign-in stays on the website until Sign in with Apple, or an equal choice, is beside it (Apple 4.8).
- Declare trader status in both stores.
- Google, new personal accounts: a closed test with
  [12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
  before production. It is the longest wait of the release.
- Apple 2.5.19: nothing hidden or switched off. Describe every feature in the review notes, a game included.

**With a date**

- Age signals. Since June 2026 in Texas, and from January 1, 2027 in California, laws expect apps from the stores
  to ask the store for someone's age range: Apple's Declared Age Range API and Google's Play Age Signals.
  Pantrio doesn't yet. Ask the lawyer who reads the terms what applies, and build it before the first release.
- [Restore Credentials](https://support.google.com/googleplay/android-developer/answer/17492799): from April 2027
  Google wants people to stay signed in when they move to a new Android phone. Pantrio doesn't do this yet.
- Apple requires the iOS 27 SDK from April 2027. Expect to upgrade Expo for it.

**If a leaderboard or game comes in**

- Nicknames from fixed word lists are not user-generated content. Names people type are, and need a filter,
  reporting, blocking and moderation in both stores.
- Say in the privacy policy and the privacy forms that other players see the nickname and score, answer Apple's
  question about contests again, and delete scores with the account.
- No prizes of real value without official rules (Apple 5.3).
