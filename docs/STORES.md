# Store listings and forms

Drafts to copy into App Store Connect and Play Console. Each answer follows from the code as of version
1.0.0, and has to change with it. Policies change too: read the linked pages again when you submit.

## Listing

**Name:** FridgeChef (check in both stores that nobody else has it)
**Subtitle** (Apple, 30 characters): Cook what you have
**Short description** (Google, 80 characters): Track your food, cook what needs using, and shop only for what is missing.
**Category:** Food & Drink
**Keywords** (Apple, 100 characters): pantry,fridge,recipes,leftovers,meal planner,shopping list,expiry,food waste,ingredients,cooking
**Price:** Free. No purchases, no ads.
**Links:** website `/`, privacy `/privacy`, support `/support`, account deletion `/delete-account`

**Description:**

> Know what is in your kitchen, and use it.
>
> FridgeChef keeps track of the food you have and when it should be used. Add it by typing, by scanning a
> barcode, or from a photo of your shelf.
>
> - See what to use first
> - Get recipe ideas from your own food, with what you have and what is missing
> - Plan breakfast, lunch and dinner for the week
> - Put everything the week lacks on one shopping list, sorted by aisle
> - Cook step by step, with timers that keep running
> - Read your kitchen and cross off your list without a connection
>
> Tell FridgeChef about allergies and diets, and it leaves out recipes that name those foods. The check
> goes by ingredient names. Always read the labels.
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

> FridgeChef needs an account. Please use: [create a test account on production with some food, recipes
> and a planned week, and put its email and password here].
>
> AI features (Recipes > Find recipes) ask for permission first and name the provider, Anthropic. Every AI
> answer has a "Report" button. Account deletion: Profile > Delete account.
> The camera is used for barcodes and food photos. Notifications are local and off until turned on.

## Age

Say that the app is for people of 13 and older, and not aimed at children. The terms say the same.

**Apple** ([questionnaire](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/)):
answer No or None to everything, and look hard at these:

- _Health or Wellness Topics:_ **yes.** The app shows estimated nutrition and general food
  goals.
- _Medical or Treatment Information:_ none. The app has no conditions, treatment, calorie or weight goals, and
  sends people with a condition to their doctor or dietitian. Keep it that way, or look at this again.
- _User-Generated Content, Messaging and Chat:_ no. People never see each other's content.
- _Alcohol:_ recipes can call for wine or beer. "Infrequent" is the honest answer.
- _Unrestricted Web Access, Advertising, Shared Location, Dating:_ no.

**Google** (IARC questionnaire): category "Utility, Productivity, Communication or Other". No violence,
sexual content, gambling, purchases, location sharing or contact between users.

## Apple privacy labels

Nothing is used for tracking, and there is no advertising or analytics SDK. Everything is linked to the
person, and used for App Functionality only, unless it says otherwise.

| Data type                         | What it is here                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| Name, Email Address               | The account                                                                          |
| Health                            | Allergies, diets and food goals, which can follow from health. Declare it to be safe |
| Photos or Videos                  | Photos of food, and photos sent to be read                                           |
| Other User Content                | Food, recipes, plans, lists, questions to the AI, reports                            |
| User ID                           | The account number                                                                   |
| Product Interaction               | How often AI features are used, for limits                                           |
| Crash Data, Other Diagnostic Data | Error reports                                                                        |

## Google Data safety

[Google's explanation](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). A
service that works for you, such as Supabase or Anthropic, does not count as "sharing", as long as their
contract says so. Check their data processing terms.

- Collects or shares user data: **yes**. Encrypted in transit: **yes**. Can ask for deletion: **yes**, with
  the `/delete-account` address.
- Shared: **no**. Barcode numbers go to Open Food Facts without anything about the person.

| Data type                    | Required or optional | Purpose                                         |
| ---------------------------- | -------------------- | ----------------------------------------------- |
| Name, email address, user ID | Required             | Account management, app functionality           |
| Health info                  | Optional             | App functionality: allergies, diets, food goals |
| Photos                       | Optional             | App functionality                               |
| Other user-generated content | Optional             | App functionality                               |
| App interactions             | Optional             | App functionality: AI limits                    |
| Crash logs, diagnostics      | Required             | App functionality: fixing faults                |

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

- Apple 5.1.1(v): deletion inside the app. **Done**: Profile > Delete account.
- Apple 5.1.2(i): permission before personal data goes to a third-party AI. **Done**, and checked by the server.
- Google, [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en):
  also on the web. **Done**: `/delete-account`.
- Google, AI-generated content: a way to report it in the app. **Done** on recipes and cooking answers.
- Google, new personal accounts: a closed test with
  [12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
  before production. Plan for this: it is the longest wait of the release.
