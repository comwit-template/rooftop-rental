---
name: open-rooftop
description: Turn the sample rooftop site into the owner's own booking site. Fits the name, wordmark, colors, copy, hourly prices, people, items to lend, sky photos, sunset location, rain and safety rules, contact details, tab titles and share image to the rooftop, connects database and storage, copies the space, prices, booking questions, details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their rooftop details, asks to fit the site to their rooftop or another hourly space, connect a database or storage ("DB 연동해줘"), receive real bookings, edit prices, sunset times or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the rooftop

The tables, migrations and admin already exist; only the database and storage are
not connected. What guests see now is a sample from `src/lib/sample-rooftop`, and
booking requests stay in their own browser. This skill makes that sample the owner's
rooftop, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with rooftop details, or "우리 루프탑에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:rooftop` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-rooftop/items.ts`. Note what is filled in, what is blank and what still
   says 선다운, SUNDOWN, 견본, 사전 문의, 예약 전에 문의 or 현장에서 확인. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name for the wordmark, weekday and weekend hourly price, shortest and
   longest booking, people included and the most allowed by the building, what happens when it
   rains (who decides, by when, indoor room or refund), when speakers go off, which fire is
   allowed, railing height, wind, exits and extinguishers, opening hours and closed days, time to
   leave before and after each booking, refund terms, map link, owner and business number, a logo
   and photos if they have any, bookings already taken elsewhere, and the admin email and password
   (step 9). Do not ask again for what was given. If the owner says to decide or leaves something
   open, keep the sample there and list it at the end. **Safety, capacity and rain rules are never
   yours to decide**: leave the place to fill in. Keep working on what is already known.
3. **Fit the site to the rooftop.** Change every place in the table below. Set latitude and
   longitude from the address (look the address up on a map, or ask the owner to long-press the
   roof in a map app) and tell the owner today's computed sunset so they can compare. Then open
   the home, `/space`, `/sunset`, `/price`, `/guide`, `/reserve` and `/location` at 1440px and
   390px, and check one total by hand. `grep -rniE "선다운|sundown" src public docs/brand` must find
   only the browser storage key.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the rooftop.** Run `pnpm seed:rooftop`. It uploads the photos and registers the
   space, prices, booking questions and rooftop details. The sample bookings are made
   up, so they are not copied: every open time starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken times.** Block every booking already taken elsewhere, repairs and
   site visits in 관리자 → 시간 막기. **Do not switch to live while a time already promised
   elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the timetable and the calendar with
   what you checked in step 3 (or the sample). Send one booking request, confirm it in
   관리자 → 예약, cancel it and delete it. Check that the total
   matches the owner's price list, that a closed day offers no times, that nothing past midnight
   can be picked, and that the next free start leaves the preparation and cleaning time. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the rooftop

Use only what the owner gave. Never invent size, capacity, railing height, past gatherings or
reviews; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Wordmark, Korean name, first-screen text, contact, address, business number | `rooftop` in `src/lib/sample-rooftop/items.ts`. The wordmark shows in lowercase above the horizon and fits about twelve letters |
| Sunset | `location.latitude`, `location.longitude`. Everything follows: the big time, the calendar, the recommended hours |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Price, weekend price, people, shortest and longest booking, hours | `spaces` in `items.ts`. `extraPrice` is once per extra person. The recommended evening is three hours, kept inside `minMinutes` and `maxMinutes`. A second roof or room is another entry |
| Preparation and cleaning, start interval, length unit, notice, months ahead | `booking` in `rooftop`. Multiples of 10 minutes. `before + after` is the gap between two bookings |
| Opening hours, closed days | `hours`. 24:00 at the latest. `12-25` repeats every year, `2027-02-08` is that day only. Ask for 설날 and 추석: they move each year. An evening is recommended only when the hours cover the sunset, about 17:15 in December and 19:55 in June |
| Rain, sound, fire, safety | `rules`, `safety`, `specs`. Only what the owner confirmed |
| Items to lend | `gear`. `per: 'use'` once, `per: 'hour'` for every hour. An empty list hides it. No alcohol |
| Sky photos | `skies`: name, months, a 16:9 and a 9:16 photo of the same view. Put the colour behind the big time of each file in `tones.json` (average of the middle half, 25 to 50 percent from the top). One photo is enough. If the horizon sits at another height, change `.sky-area` in `src/app/globals.css` |
| The three moments, gatherings, indoor room, stairs, night photo | `evening`, `scenes`, `places`, `night`. Remove the indoor room from `places` and `included` if there is none |
| Refund terms, price note, what is included | `refunds`, `priceNote`, `included` |
| What guests are asked | `questions` in the same file |
| Another hourly space (party room, studio) | `grep -rn "옥상\|올라\|루프탑" src/services src/app src/lib/sample-rooftop`. Prices and gaps work as they are |
| Colors | The `:root` block under "사이트 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more |
| Fonts | The `@fontsource-variable` packages imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-numeral`, `--font-serif` |
| Photos | `public/rooftop/`, with a 640px copy named `-s`. Keep each place's ratio: sky 16:9 and 9:16 (`-m`), space and gatherings 3:2, moments 4:5, items 1:1. Without photos, keep the sample ones that still fit and give the owner the list of what to replace |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:rooftop` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "루프탑 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: spaces, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or time is missing | Check in this order: the rooftop's hours and closed days, the space's hours, 시간 막기, the shortest booking plus the gap before and after, then the notice time. |
| "그 사이 요금이 바뀌었어요" | The guest opened the page before a price changed. Reloading shows the new total. |
| The sunset is off by more than a few minutes | Latitude and longitude are swapped or belong to another place. A hill or building in the west also hides the sun earlier than the computed time. |
| No evening is recommended on open days | The opening hours do not cover the sunset, or the shortest booking is longer than the open hours. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, measurements and prices the owner did not give.
- The live site looks like the one just checked, except that every time not blocked is open.
  Give the full admin address and say where things are: 예약 to confirm requests, 시간 막기 for
  repairs and bookings taken by phone, 공간과 요금 for prices and people, 루프탑 정보 for
  the sunset location, sky photos, rain and safety rules, hours, closed days, items and every text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  guest with how to pay. There is no online payment.
- Bookings taken by phone or on another service are not synced. Block those times right away.
- Names and phone numbers are kept until the owner deletes them. The consent text promises
  one year, so delete old bookings with 개인정보까지 완전히 지우기.
- Bookings cannot cross midnight. Say so if the owner rents until late.
- The rain, fire, capacity, size, railing, wind, exit, extinguisher and VAT details marked for inquiry or on-site checks must be filled in before
  taking bookings. List them by name.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-rooftop` to change a live site. Use the admin.
- Do not delete `src/lib/sample-rooftop` or `public/rooftop`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  it is what stops double booking.
