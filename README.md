![Bloom Studio: three hand-arranged bouquets beside the game's name](assets/banner.jpg)

# Bloom Studio

A relaxing flower arranging game for iPhone and Android. Choose your stems, compose a bouquet with your fingers, wrap it, tie it, tuck in a card, and photograph the result like a product shot from a boutique florist.

There are no timers, scores or levels. You arrange until it looks right.

## Screenshots

Every image below was captured from the running game by [`scripts/capture.py`](scripts/capture.py), except the last pair, which come from the iPhone and Android apps on their simulators.

| Main screen | Flower selection | Arranging |
| :---: | :---: | :---: |
| <img src="Screenshots/01-home.jpg" width="250" alt="Main screen with a finished bouquet and the New bouquet button"> | <img src="Screenshots/02-flower-selection.jpg" width="250" alt="A peony being dragged from the flower tray into the bouquet"> | <img src="Screenshots/03-arranging.jpg" width="250" alt="A selected ivory rose with its turn and resize handle and the layering tools"> |

| Wrapping | Ribbon and pearls | Greeting card |
| :---: | :---: | :---: |
| <img src="Screenshots/04-wrapping.jpg" width="250" alt="The bouquet wrapped in sage fabric, with the wrapping choices below"> | <img src="Screenshots/05-ribbon.jpg" width="250" alt="A dusty pink double bow with a string of pearls"> | <img src="Screenshots/06-greeting-card.jpg" width="250" alt="The greeting card editor with a live preview of the handwritten message"> |

| Every flower | Heart shape | Hat box |
| :---: | :---: | :---: |
| <img src="Screenshots/08-all-flowers.jpg" width="250" alt="The flower book, a grid of every flower in the game"> | <img src="Screenshots/09-heart-shape.jpg" width="250" alt="Roses, ranunculus and peonies laid out as a heart in heart-shaped velvet"> | <img src="Screenshots/10-hat-box.jpg" width="250" alt="Flowers filling a blush hat box tied with a burgundy bow"> |

| Final bouquet |
| :---: |
| <img src="Screenshots/07-final-bouquet.jpg" width="320" alt="The finished bouquet photographed on a plinth against a rose clay wall"> |

| In the iPhone app | In the Android app |
| :---: | :---: |
| <img src="Screenshots/11-iphone-app.jpg" width="250" alt="The main screen in the iPhone app on an iOS simulator"> | <img src="Screenshots/12-android-app.jpg" width="250" alt="The arranging screen in the Android app on an emulator"> |

## How it plays

1. **Choose flowers.** 26 flowers, most in two forms and each in two to five colours, from roses, peonies and tulips to ranunculus, anemones, protea, cherry blossom and jasmine.
2. **Arrange.** Pull a flower up from the tray, or tap it and the studio finds it a place. Every stem bends towards the ribbon by itself.
3. **Add greenery and extras.** 12 kinds of greenery, plus butterflies, hearts, pearls, crowns, feathers and strawberries.
4. **Try a shape.** One tap lays your flowers out as a round, heart, crescent, wreath, star, peak or fan. Every flower stays editable.
5. **Wrap.** Kraft, transparent, fabric, patterned, tissue, velvet, foil and lace, each cut as a cone, round, heart or fan. Or use a hat box, basket, glass vase or ceramic vase, or leave it hand-tied.
6. **Finish.** Ribbons and bows in twelve satins, five charms, ten backdrops, three presentations and a personal card.
7. **Photograph and keep.** Name the bouquet, save it to the gallery, or export a 1080 × 1350 image.

### Controls

| To do this | On iPhone | With a keyboard |
| --- | --- | --- |
| Add a flower | Drag it up, or tap it | Enter on a flower in the tray |
| Move | Drag the flower | Arrow keys |
| Turn and resize | Drag the round handle, or pinch and twist | `[` `]` and `+` `-` |
| Change layer | Back, Front | |
| Recolour | Select it, then tap a colour | |
| Flip, copy, remove | Toolbar under the bouquet | Delete removes |
| Undo, redo | Arrows at the top | Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z |

### Details

- Flowers spring open as they land, neighbours stir, and a few petals fall.
- Soft notes are generated live and can be muted from the main screen.
- Work in progress is kept, so you can close the game and continue later.
- Card messages can be written in Latin or Arabic script, each with its own handwriting style.
- Motion is switched off when Reduce Motion is on.

## Technology

One game, three homes. The game itself is written in JavaScript. The iPhone app (Swift) and the Android app (Kotlin) are small native shells that bundle it, so it runs full screen and offline, saves images to the photo library and adds haptic taps. The same files also run in a browser. The apps are not on the App Store or Google Play.

- **Swift, SwiftUI and WebKit** for the iPhone app (iOS 16.4 or later), with a custom URL scheme that serves the bundled game

- **HTML, CSS and JavaScript modules**, with no framework, no build step and no runtime dependencies
- **Canvas 2D** for all artwork. There are no flower images in this repository: each bloom is painted petal by petal in code, with its own veins, shading and shadow
- **Pointer Events** for dragging, pinching and twisting
- **Web Audio** for sound
- **Local storage** for the gallery and draft, which stay on the device
- **Kotlin, AndroidX and WebView** for the Android app (Android 10 or later), with bundled files served by `WebViewAssetLoader`
- **GitHub Actions** to build both apps and run them on an iPhone simulator and an Android emulator
- **Web app manifest and service worker** for Home Screen installation and offline play
- **Playwright** (development only) to play the game from start to finish and capture the images above

## Run the iPhone app

You need a Mac with Xcode 15 or later.

1. Clone this repository and open `ios/BloomStudio.xcodeproj`.
2. Choose an iPhone simulator and press **Run**.
3. To use your own iPhone, select the BloomStudio target, open **Signing & Capabilities**, choose your Apple ID as the team, connect the phone and press **Run**.

## Run the Android app

Open the `android` folder in Android Studio and press **Run**, or build it from a terminal with JDK 17 and the Android SDK:

```bash
cd android
./gradlew installDebug
```

Each run of the [Android app workflow](https://github.com/engAshwaqAlmunmms/Bloom_Studio/actions/workflows/android.yml) also keeps an installable `app-debug.apk` under **Artifacts**.

## Run it in a browser

You need a local web server, because browsers do not load JavaScript modules from `file://`.

```bash
git clone https://github.com/engAshwaqAlmunmms/Bloom_Studio.git
cd Bloom_Studio
python3 -m http.server 8000
```

Open <http://localhost:8000>.

### In Safari on an iPhone

1. Connect the iPhone to the same Wi-Fi as your computer.
2. In Safari, open `http://<your computer's IP address>:8000`.
3. Tap Share, then **Add to Home Screen**, to play it full screen.

Offline play works on `localhost`, or when the game is served over HTTPS, for example from GitHub Pages.

### Test it and refresh the screenshots

```bash
pip install playwright
playwright install chromium
python3 scripts/capture.py
```

The script plays a whole session with touch input, stops if a step fails, and rewrites the screenshots, web icons and banner.

## Project structure

```text
Bloom_Studio/
├── ios/                    iPhone app (Xcode project)
│   ├── BloomStudio/        Swift sources, icon and colours
│   └── BloomStudio.xcodeproj
├── android/                Android app (Gradle project)
│   └── app/src/main/       Kotlin sources, icon and colours
├── .github/workflows/      Builds and runs both apps
├── index.html              Screens and dialogs
├── manifest.webmanifest    Home Screen installation
├── sw.js                   Offline cache
├── css/
│   └── styles.css          Palette, type and layout
├── js/
│   ├── app.js              Screens, tray, undo history, photo and gallery
│   ├── stage.js            Canvas loop, gestures, springs and selection
│   ├── bouquet.js          Wrapping, ribbon, card, scenes and compositing
│   ├── flowers.js          Flower and greenery artwork and colours
│   ├── garden.js           More flowers, greenery and decorative extras
│   ├── vessels.js          Hat box, basket and vases
│   ├── shapes.js           One-tap bouquet shapes
│   ├── phone.js            Bridge to the iPhone and Android apps
│   ├── lean.js             How stems tilt
│   ├── paint.js            Petal brush, colour and lighting helpers
│   ├── house.js            The studio's own arrangements
│   ├── sound.js            Generated notes
│   └── store.js            Draft, gallery and preferences
├── assets/
│   ├── banner.jpg
│   ├── fonts/              Bundled typefaces and their licence
│   └── icons/
├── Screenshots/            Captured from the running game
└── scripts/
    ├── capture.py          Playthrough test and image capture
    └── android-check.sh    Touch test for the Android app
```

## Credits

Typefaces: Bodoni Moda, Instrument Sans, La Belle Aurore and Aref Ruqaa, used under the [SIL Open Font License](assets/fonts/OFL.txt).
