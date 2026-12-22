# KKB: Group Split-Bill Calculator

Phase 0 plan, 2026-12-22. This is the reference for all later phases.

## 1. Product

**Problem.** Splitting a restaurant bill in the Philippines gets messy with shared dishes, service charge, VAT, and Senior/PWD discounts.

**User.** The one person at the table holding the receipt and the phone. Everyone else only sees the shared card.

**Success.** They can enter a typical bill at the table, the total matches the paper receipt, and everyone can see why they owe what they owe.

### MVP

- One active bill, saved automatically and restored after the app closes
- Past food trips, finished or not, kept on the phone (added in Phase 7)
- One-tap adding of people from past trips, with their latest Senior/PWD setting (added in Phase 7)
- People, each marked Regular, Senior, or PWD
- Items with quantity and price, assigned to one, several, or all people
- Unequal shares (for example, one person had 2 of 3 rice orders)
- VAT, service charge, and discount math with a per-person breakdown
- Check against the total printed on the receipt
- Shareable receipt card with an optional payment QR

### Not in the MVP

Accounts, cloud sync, link sharing, receipt scanning (OCR), payment tracking, and promo codes. The app works fully offline and never asks for Senior/PWD ID numbers.

## 2. Decisions

| Area | Choice | Reason |
|---|---|---|
| Framework | Expo SDK 58, RN 0.88, TypeScript strict | Current stable release |
| Navigation | Expo Router | File-based, included in the template |
| Styling | **StyleSheet + a small theme file** | NativeWind 4.2.7 documents support only up to SDK 57; v5 is a release candidate marked not for production |
| State | Zustand with `persist` | Small, and testable outside React |
| Storage | AsyncStorage | Ample for one small bill |
| Export | react-native-view-shot + expo-sharing | As proposed |
| QR image | expo-image-picker, copied to app storage | The picker's original file may be temporary |
| Tests | Jest with jest-expo | As proposed |
| Backend | None until after the MVP | Nothing in the MVP needs one |
| Builds | EAS Build | iOS builds without a Mac |

Install Expo-related packages with `npx expo install`, so versions match the SDK.

## 3. Calculation rules

### What the sources support

- **VAT comes off first, then 20%.** For a VAT-inclusive price: `price / 1.12 * 0.80`. [Respicio commentary](https://www.respicio.ph/commentaries/senior-citizen-discounts-in-the-philippines-rules-and-sample-computation)
- **Shared meals:** the discount covers only the Senior/PWD diner's portion. Dividing by headcount is common practice when individual consumption can't be identified. [Respicio commentary](https://www.respicio.ph/commentaries/how-to-compute-pwd-discounts-on-meals-and-groceries-in-the-philippines)
- **No stacking** the statutory discount with a promo. [Respicio commentary](https://www.respicio.ph/commentaries/proper-computation-of-senior-citizen-discounts-and-vat-exemptions-in-philippine-restaurants)
- **Service charge is disputed.** One article computes it [after the discount](https://www.respicio.ph/commentaries/is-the-10-service-charge-mandatory-for-hotels-and-resorts-in-the-philippines); another says most places compute it [before](https://www.respicio.ph/commentaries/proper-computation-of-senior-citizen-discounts-and-vat-exemptions-in-philippine-restaurants).

> These are commentary, not law. The primary BIR and DOJ texts could not be opened during planning. Check them, and a few real receipts, before public release. The app should call its result an estimate.

### Bill settings

Because restaurants differ, the disputed parts are settings, not constants.

| Setting | Options | Default |
|---|---|---|
| Menu prices | VAT included / VAT added on top / non-VAT | VAT included |
| Service charge rate | Any percent, including 0 | 10% |
| Service charge base | Before VAT / menu price | Before VAT |
| Service charge for Senior/PWD | After discount / before discount / exempt | After discount |
| Item qualifies for discount | Yes / no, per item | Yes |

### Algorithm

All money is integer centavos. Rates are integer basis points (12% = 1200). Round half up, only at the steps marked **R**.

1. **Allocate each item.** Split `quantity * unitPrice` by share weights. Round down, then give leftover centavos to the largest remainders, with ties going to earlier people in the list. Shares always sum to the item price.
2. **Total each person's items**, keeping discount-eligible (`E`) and non-eligible (`N`) amounts separate. For regular diners everything is `N`.
3. **Find the pre-VAT amount** of `E` and `N` separately.
   - VAT included: `net = R(amount * 10000 / 11200)`
   - VAT on top, or non-VAT: `net = amount`
4. **Find the food cost.**
   - `N`: VAT included or non-VAT: `amount`. VAT on top: `amount + R(amount * 0.12)`
   - `E`: `discount = R(net * 0.20)`, `cost = net - discount`
5. **Add service charge**, `R(base * rate)`, on one combined base per person.
   - `N` portion: `net` or the menu amount, depending on the base setting
   - `E` portion, before discount: same as `N`
   - `E` portion, after discount: `net - discount`, whichever base is set
   - Senior/PWD exempt: no service charge for that person
6. **Person total** = food cost + service charge. **Bill total** = sum of person totals, so the card always adds up.

VAT inside the service charge itself is not modeled. The receipt check will expose any restaurant where that matters.

### Receipt check

The user can enter the total printed on the receipt. The app shows the difference.

- **₱1.00 or less:** treated as rounding. The user can assign it to one person as a visible adjustment line.
- **More than ₱1.00:** a warning that suggests checking the items and service charge settings. It is never silently spread across people.

### Worked examples (first test fixtures)

Default settings: VAT included, 10% service charge before VAT, after discount.

**A. ₱4,480.00 shared by 4, one PWD**

| Person | Item share | Before VAT | Discount | Service charge | Total |
|---|---:|---:|---:|---:|---:|
| 3 regular, each | 1,120.00 | 1,000.00 | 0.00 | 100.00 | 1,220.00 |
| PWD | 1,120.00 | 1,000.00 | 200.00 | 80.00 | 880.00 |
| **Bill** | **4,480.00** | | | | **4,540.00** |

**B. ₱1,000.00 shared by 3, third person is a Senior (tests rounding)**

| Person | Item share | Before VAT | Discount | Service charge | Total |
|---|---:|---:|---:|---:|---:|
| Regular 1 | 333.34 | 297.63 | 0.00 | 29.76 | 363.10 |
| Regular 2 | 333.33 | 297.62 | 0.00 | 29.76 | 363.09 |
| Senior | 333.33 | 297.62 | 59.52 | 23.81 | 261.91 |
| **Bill** | **1,000.00** | | | | **988.10** |

## 4. Data model

```ts
type Centavos = number;    // always an integer
type BasisPoints = number; // 1200 = 12%

type DinerType = 'regular' | 'senior' | 'pwd'; // single choice, so discounts can't stack

interface Person { id: string; name: string; type: DinerType }

interface Item {
  id: string;
  name: string;
  unitPrice: Centavos;
  quantity: number;               // positive integer
  discountEligible: boolean;
  shares: Record<string, number>; // personId -> positive integer weight
}

interface BillSettings {
  vatMode: 'included' | 'added' | 'nonVat';
  serviceChargeRate: BasisPoints;
  serviceChargeBase: 'beforeVat' | 'menuPrice';
  discountedServiceCharge: 'afterDiscount' | 'beforeDiscount' | 'exempt';
}

interface Bill {
  id: string;
  restaurant: string;
  createdAt: string;
  people: Person[];
  items: Item[];
  settings: BillSettings;
  receiptTotal?: Centavos;
  adjustment?: { personId: string; amount: Centavos }; // may be negative
}

interface PaymentProfile { displayName: string; qrFileName?: string } // kept across bills
```

- Totals are **computed, never stored**, so they can't go stale.
- Removing a person removes their shares. An item left with no one becomes **unassigned**, which blocks sharing.
- Editing the bill clears any adjustment.
- Past trips are stored as `{ bill, isDone }`, newest first. **Done** or starting another bill moves the active bill there. Opening an unfinished trip, or editing a finished one, makes it the active bill again.
- Saved data has a version number so later releases can migrate it.

## 5. Screens

```
Home ──> People ──> Items ──> Charges ──> Summary ──> Receipt card ──> Share
                      └─ Item editor (modal)
Home ──> Past food trip ──> Share, edit, or delete
Home ──> Payment QR
```

| Route | Purpose |
|---|---|
| `/` | Resume or start a bill; past food trips; payment QR |
| `/bill/people` | Add names or people from past trips, set Regular/Senior/PWD |
| `/bill/items` | Item list, running subtotal, unassigned warning |
| `/bill/item/[id]` | Name, price, quantity, who shared it |
| `/bill/charges` | VAT mode, service charge, receipt total |
| `/bill/summary` | Bill total with everyone's portion, and per-person totals that expand to show the math |
| `/bill/receipt` | Card preview, share button, and Done |
| `/trip/[id]` | A finished trip's card, to share again, edit, or delete |
| `/payment` | Display name and QR image |

UX rules: one-handed use, large touch targets, numeric keypad for prices, an "Everyone" shortcut when assigning, confirmation before deleting, and never color alone to convey meaning. Vibration and motion only support what is on screen, and motion stops when the phone is set to reduce it.

## 6. Code structure

```
src/
  app/          routes only, thin
  components/   shared UI
  features/     bill, receipt, payment
  lib/calc/     pure TypeScript, no React or Expo imports
  lib/money.ts  parse and format pesos
  store/        Zustand stores and persistence
  theme.ts
```

`lib/calc` exposes one main function, `computeBill(bill)`, returning per-person breakdowns, the bill total, and any problems found. Screens never do money math.

## 7. Phases

| Phase | Delivers | Done when |
|---|---|---|
| **0. Planning** | This document | Decisions approved |
| **1. Setup** | Expo app, TypeScript strict, lint, Jest, git, theme, empty routes | Runs on a phone; tests, lint, and type check pass |
| **2. Calculation engine** | `money.ts`, `lib/calc`, tests | Examples A and B pass, every settings option is covered, and randomized bills always add up |
| **3. State** | Stores, persistence, migration version | An unfinished bill survives a force-close |
| **4. Bill entry** | People, items, item editor, charges | A real receipt can be entered from start to finish |
| **5. Summary and check** | Breakdown, receipt check, adjustment | Results match several real receipts, or the difference is explained |
| **6. Receipt card** | Card, QR, share sheet | Shared image is readable in Messenger and Viber, and the QR scans from it |
| **7. Polish and ship** | Accessibility, empty and error states, icon, EAS builds, README | Installable Android build; tested on iOS if a device is available |
| **8. Optional** | Accounts, cloud sync, link sharing | Planned separately |

The engine comes before any UI because it carries the most risk and is the easiest part to test alone.

## 8. Risks

| Risk | Response |
|---|---|
| Restaurant computes differently | Settings plus the receipt check |
| Legal rules misread | Verify primary sources before release; label results as estimates |
| Node 25 is the global default, but RN 0.88 needs 22.13+, 24.3+, or 26+ | Use the Node 26.7.0 already in nvm for this project (`.nvmrc`) |
| Expo Go in app stores may not match SDK 58 | Check at Phase 1; use a development build if needed |
| Long bills make a tall, unreadable card | Test with 15 people; fall back to a compact layout |
| QR unreadable after chat apps compress it | Minimum QR size and margin; scan test in Phase 6 |
| Space in the `kkb mobile` folder name can break native tools | Use EAS cloud builds; rename to `kkb-mobile` if local builds are needed |
| iOS device installs need a paid Apple Developer account | Android first |

## 9. Needed from you

1. A supported Node version (done: 26.7.0 through nvm)
2. Three to five real receipts, ideally with a Senior/PWD discount (before Phase 5). Cover names and ID numbers.
3. A phone to test on, Android or iPhone (Phase 1)
