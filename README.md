# Notification Badge

Eine GNOME-Shell-Erweiterung, die die **Anzahl offener Benachrichtigungen** als
farbiges Badge neben der Uhr anzeigt. Das **Aussehen (Theme) ist in den
Einstellungen auswählbar** und wird **live** übernommen – ohne Neuanmelden.

![Badge neben der Uhr](docs/screenshot.png)

## Funktionen

- Zähler der offenen Benachrichtigungen direkt neben der Uhr
- Echte Ziffer (einstellig = Kreis, mehrstellig = Kapsel, ab 100 = `99+`)
- Mehrere Themes per Dropdown in den Einstellungen:
  Rot, Blau, Grün, Orange, Lila, Dunkel, Hell, Umrandet, Nur Zahl
- Theme-Wechsel wirkt **sofort** (Inline-Styling, kein Shell-Neustart nötig)

## Kompatibilität

GNOME Shell 47–51 (siehe `metadata.json`).

## Installation aus dem Quellcode

```bash
git clone <dein-repo> notification-badge
cd notification-badge
make link      # Symlink in den Erweiterungsordner (oder: make install für eine Kopie)
```

Danach unter **Wayland einmal ab- und wieder anmelden** (GNOME lädt neue
Erweiterungen erst bei der nächsten Anmeldung). Anschließend aktivieren:

```bash
make enable
make prefs     # Einstellungen öffnen und Theme wählen
```

## Bauen für die Verteilung

```bash
make pack      # erzeugt notification-badge@local.shell-extension.zip
```

Das ZIP kann auf [extensions.gnome.org](https://extensions.gnome.org) hochgeladen
oder direkt mit `gnome-extensions install notification-badge@local.shell-extension.zip`
installiert werden.

## Vor dem Veröffentlichen

- In `metadata.json` die **`uuid`** auf eine Domain ändern, die dir gehört
  (z. B. `notification-badge@deinname.github.io`), und `url` auf dein Repo setzen.
  Der Ordnername im Erweiterungsverzeichnis muss der `uuid` entsprechen.
- `version` bei jeder Einreichung hochzählen.

## Entwicklung

- `extension.js` – Zähler-Logik und Theme-Anwendung (Inline-Styling)
- `prefs.js` – Einstellungsseite (Adwaita) mit Theme-Auswahl
- `schemas/…gschema.xml` – gespeicherte Einstellung (`theme`)

Logs ansehen:

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

## Lizenz

GPL-2.0-or-later – siehe [LICENSE](LICENSE).
