# Notification Badge

[![GNOME Shell 47–51](https://img.shields.io/badge/GNOME%20Shell-47–51-4A86CF)](metadata.json)
[![License: GPL-2.0-or-later](https://img.shields.io/badge/License-GPL--2.0--or--later-blue)](LICENSE)

A GNOME Shell extension that shows the **number of open notifications** as a
colored badge next to the clock. The **theme is selectable in the settings** and
applies **live** – no logout required.

Eine GNOME-Shell-Erweiterung, die die **Anzahl offener Benachrichtigungen** als
farbiges Badge neben der Uhr anzeigt. Das **Theme ist in den Einstellungen
wählbar** und wird **sofort** übernommen – ohne Neuanmelden.

![Badge neben der Uhr / Badge next to the clock](docs/screenshot.png)

The settings UI follows your system language (German or English).
Die Einstellungen folgen der Systemsprache (Deutsch oder Englisch).

**[→ Deutsch](#deutsch)** · **[→ English](#english)**

---

## Deutsch

### Funktionen

- Zähler der offenen Benachrichtigungen direkt neben der Uhr
- Echte Ziffer: einstellig = Kreis, mehrstellig = Kapsel, ab 100 = `99+`
- Themes per Dropdown: Rot, Blau, Grün, Orange, Lila, Dunkel, Hell,
  **Umrandet** (nur Rand) und **Nur Zahl** (ohne Kreis)
- **Umrandet** und **Benutzerdefiniert** nutzen eigene Farben
  (Hintergrund- und Textfarbe über Farbwähler)
- Theme-/Farbwechsel wirkt **sofort** (Inline-Styling, kein Shell-Neustart)
- Zweisprachige Oberfläche (Deutsch/Englisch, je nach Systemsprache)

### Kompatibilität

GNOME Shell 47–51 (siehe `metadata.json`). Getestet unter Ubuntu / GNOME 50 / Wayland.

### Installation aus dem Quellcode

```bash
git clone https://github.com/jfrintrop/notification-badge.git
cd notification-badge
make link      # Symlink in den Erweiterungsordner (oder: make install für eine Kopie)
```

Danach unter **Wayland einmal ab- und wieder anmelden** (GNOME lädt neue
Erweiterungen erst bei der nächsten Anmeldung). Anschließend:

```bash
make enable
make prefs     # Einstellungen öffnen, Theme/Farben wählen
```

### Einstellungen

- **Badge-Theme:** festes Preset oder „Umrandet" / „Nur Zahl" / „Benutzerdefiniert".
- **Hintergrundfarbe / Textfarbe:** wirken bei „Benutzerdefiniert" und „Umrandet"
  (bei „Umrandet" ist die Hintergrundfarbe die **Randfarbe**). Beim Ändern einer
  Farbe wird – außer bei „Umrandet" – automatisch auf „Benutzerdefiniert"
  umgeschaltet.

### Bauen / Paketieren

```bash
make pack      # erzeugt notification-badge@jfrintrop.github.io.shell-extension.zip
```

Das ZIP lässt sich auf [extensions.gnome.org](https://extensions.gnome.org)
hochladen oder lokal mit `gnome-extensions install …shell-extension.zip`
installieren. Vor einer EGO-Einreichung die `version` in `metadata.json` hochzählen.

### Lizenz

GPL-2.0-or-later – siehe [LICENSE](LICENSE).

---

## English

### Features

- Counter of open notifications right next to the clock
- Real digit: single-digit = circle, multi-digit = capsule, `99+` beyond 100
- Themes via dropdown: Red, Blue, Green, Orange, Purple, Dark, Light,
  **Outlined** (border only) and **Number only** (no circle)
- **Outlined** and **Custom** use your own colors (background and text color pickers)
- Theme/color changes apply **instantly** (inline styling, no shell restart)
- Bilingual UI (German/English, depending on your system language)

### Compatibility

GNOME Shell 47–51 (see `metadata.json`). Tested on Ubuntu / GNOME 50 / Wayland.

### Install from source

```bash
git clone https://github.com/jfrintrop/notification-badge.git
cd notification-badge
make link      # symlink into the extensions dir (or: make install for a copy)
```

Then **log out and back in once on Wayland** (GNOME only loads newly installed
extensions at the next login). Afterwards:

```bash
make enable
make prefs     # open settings, pick a theme/colors
```

### Settings

- **Badge theme:** a fixed preset, or "Outlined" / "Number only" / "Custom".
- **Background / Text color:** used by "Custom" and "Outlined" (for "Outlined" the
  background color is the **border color**). Changing a color auto-switches to
  "Custom" — except when "Outlined" is selected.

### Build / package

```bash
make pack      # builds notification-badge@jfrintrop.github.io.shell-extension.zip
```

Upload the ZIP to [extensions.gnome.org](https://extensions.gnome.org) or install
it locally with `gnome-extensions install …shell-extension.zip`. Bump `version`
in `metadata.json` before an EGO submission.

### License

GPL-2.0-or-later – see [LICENSE](LICENSE).

---

## Entwicklung / Development

| Datei / File | Zweck / Purpose |
|------|------|
| `extension.js` | Zähler-Logik, Theme als Inline-Stil / counter logic, theme as inline style |
| `prefs.js` | Adwaita-Einstellungen, über `gettext` übersetzt / translated settings page |
| `schemas/…gschema.xml` | GSettings-Keys (`theme`, `background-color`, `text-color`) |
| `po/`, `locale/` | Übersetzungen / translations (`de`, Vorlage `*.pot`) |

```bash
node --check extension.js && node --check prefs.js   # Syntaxcheck
make pot                                             # Übersetzungsvorlage aktualisieren
make translations                                    # po/*.po -> locale/*.mo
journalctl -f -o cat /usr/bin/gnome-shell            # Logs
```

Neue Sprache / new language: `po/<lang>.po` aus `po/notification-badge.pot`
erstellen, übersetzen, dann `make translations`.
