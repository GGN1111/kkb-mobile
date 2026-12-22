# KKB

Split a Philippine restaurant bill fairly, including shared dishes, VAT, service charge, and Senior/PWD discounts. *Kanya-kanyang bayad, walang away.*

| Home | Food | Summary | Shareable card |
| --- | --- | --- | --- |
| ![Home screen](docs/screenshots/home.jpg) | ![Dishes and who shared them](docs/screenshots/food.jpg) | ![Total for each person](docs/screenshots/summary.jpg) | ![Receipt card to share](docs/screenshots/share-card.jpg) |

## What it does

- Gives each dish a picture based on its name, and each trip's card its own food scene.
- Suggests people from past food trips, so a regular group is one tap to add.
- Splits each dish among the people who shared it, equally or by portion.
- Handles prices with VAT included, VAT added on top, or no VAT, and service charge computed in different ways.
- Applies the VAT exemption and 20% discount only to a Senior or PWD diner's own share.
- Compares the result with the total printed on the receipt.
- Shares an image with everyone's total and an optional payment QR.
- Keeps past and unfinished food trips on the phone, to open, share, edit, or delete. There is no account or server.

Amounts are estimates. Restaurants can compute discounts and service charge differently.

## How it is built

Expo, React Native, TypeScript, Expo Router, Zustand, and Jest. Money is calculated in whole centavos, and leftover centavos are assigned so that the shares always add up to the bill.

[docs/PLAN.md](docs/PLAN.md) has the calculation rules, their sources, and the decisions behind them. The app itself is finished except for installable builds.

## Develop

Requires Node 22.13+, 24.3+, or 26+ (not 25).

```sh
npm install
npm start        # dev server
npm run check    # type check, lint, and tests
```
