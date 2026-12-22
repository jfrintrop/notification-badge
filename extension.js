import GObject from 'gi://GObject';
import St from 'gi://St';
import Clutter from 'gi://Clutter';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as MessageTray from 'resource:///org/gnome/shell/ui/messageTray.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

// Grundform des Badges. Einstellig -> echter Kreis: Breite = Höhe, KEIN seitliches
// Padding (das St zur Breite addieren würde und so eine liegende Pille erzeugt).
// Mehrstellig -> Kapsel: Seiten-Padding lässt die Form über die 18px hinaus wachsen.
export function badgeShape(multiDigit) {
    return 'font-weight: bold;' +
        'font-size: 11px;' +
        'min-width: 18px;' +
        'border-radius: 999px;' +
        'text-align: center;' +
        'margin: 0 6px;' +
        // Symmetrisches vertikales Padding zentriert die Ziffer zuverlässig
        // (eine fixe height würde den Text in St oben ausrichten).
        // Einstellig: kein Seiten-Padding -> Breite = min-width = Höhe -> Kreis.
        // Mehrstellig: Seiten-Padding -> wächst zur Kapsel.
        (multiDigit ? 'padding: 2px 6px;' : 'padding: 2px 0;');
}

// Farb-/Dekorationsteil je Theme (ohne Grundform). Schlüssel = gespeicherter Wert.
export const THEME_COLORS = {
    red:     'background-color: #ed2939; color: #ffffff;',
    blue:    'background-color: #2d7ff9; color: #ffffff;',
    green:   'background-color: #27ae60; color: #ffffff;',
    orange:  'background-color: #f39c12; color: #ffffff;',
    purple:  'background-color: #9b59b6; color: #ffffff;',
    dark:    'background-color: #333333; color: #ffffff;',
    light:   'background-color: #e6e6e6; color: #1a1a1a;',
};

// "plain" zeichnet kein Badge, sondern nur die farbige Zahl.
export const PLAIN_STYLE = 'font-weight: bold; font-size: 12px; margin: 0 6px; color: #ed2939;';

// Baut den Inline-Stil für eigene Farben (Theme "custom").
export function customStyle(backgroundColor, textColor, multiDigit = false) {
    return badgeShape(multiDigit) + `background-color: ${backgroundColor}; color: ${textColor};`;
}

// Theme "outline" = nur Rand, transparenter Hintergrund. Nutzt dieselben Farb-Keys
// wie "custom": Hintergrundfarbe wird zur Randfarbe, Textfarbe bleibt die Zahlfarbe.
// So ergibt Hintergrund=Rot + Text=Weiß einen roten Rand mit weißer Ziffer.
export function outlineStyle(borderColor, textColor, multiDigit = false) {
    return badgeShape(multiDigit) +
        `background-color: transparent; color: ${textColor}; border: 2px solid ${borderColor};`;
}

const MessageCounterIndicator = GObject.registerClass(
class MessageCounterIndicator extends St.Label {
    _init(settings) {
        super._init({
            visible: false,
            y_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
            style_class: 'notification-badge-label',
        });

        this._settings = settings;
        this._sources = new Map();

        this._traySignals = [
            Main.messageTray.connect('source-added', this._onSourceAdded.bind(this)),
            Main.messageTray.connect('source-removed', this._onSourceRemoved.bind(this)),
            Main.messageTray.connect('queue-changed', this._updateCount.bind(this)),
        ];

        Main.messageTray.getSources().forEach(source => this._onSourceAdded(null, source));

        this.applyTheme();
        this.connect('destroy', this._onDestroy.bind(this));
    }

    // Setzt das gewählte Theme als Inline-Stil -> wirkt sofort, ohne Neuanmelden.
    // Die Grundform hängt von der aktuellen Stellenzahl ab (Kreis vs. Kapsel).
    applyTheme() {
        const theme = this._settings.get_string('theme');
        const multiDigit = this.text.length > 1;

        if (theme === 'plain') {
            this.set_style(PLAIN_STYLE);
        } else if (theme === 'outline') {
            this.set_style(outlineStyle(
                this._settings.get_string('background-color'),
                this._settings.get_string('text-color'),
                multiDigit));
        } else if (theme === 'custom') {
            this.set_style(customStyle(
                this._settings.get_string('background-color'),
                this._settings.get_string('text-color'),
                multiDigit));
        } else {
            this.set_style(badgeShape(multiDigit) + (THEME_COLORS[theme] ?? THEME_COLORS.red));
        }
    }

    _onSourceAdded(tray, source) {
        const signals = [
            source.connect('notify::count', this._updateCount.bind(this)),
            source.connect('notification-added', this._updateCount.bind(this)),
            source.connect('notification-removed', this._updateCount.bind(this)),
        ];
        this._sources.set(source, signals);
        this._updateCount();
    }

    _onSourceRemoved(tray, source) {
        this._sources.get(source)?.forEach(sig => source.disconnect(sig));
        this._sources.delete(source);
        this._updateCount();
    }

    _updateCount() {
        let count = 0;
        for (const source of this._sources.keys()) {
            for (const notification of source.notifications) {
                if (notification.urgency >= MessageTray.Urgency.NORMAL && !notification.isTransient)
                    count++;
            }
        }
        this.text = count > 99 ? '99+' : String(count);
        this.visible = count > 0;
        // Form (Kreis vs. Kapsel) hängt von der Stellenzahl ab -> Stil neu setzen.
        this.applyTheme();
    }

    _onDestroy() {
        this._traySignals.forEach(sig => Main.messageTray.disconnect(sig));
        this._sources.forEach((signals, source) => signals.forEach(sig => source.disconnect(sig)));
        this._sources.clear();
    }
});

export default class NotificationBadgeExtension extends Extension {
    enable() {
        this._settings = this.getSettings();

        this._dateMenu = Main.panel.statusArea.dateMenu;
        this._layout = this._dateMenu.get_children()[0];

        // Original-Elemente merken und auslagern.
        const origPad = this._layout.get_children()[0];
        this._origIndicator = this._dateMenu._indicator;
        this._layout.remove_child(origPad);
        this._layout.remove_child(this._origIndicator);
        origPad.destroy();

        // Eigenen Zähler erzeugen.
        this._indicator = new MessageCounterIndicator(this._settings);
        this._dateMenu._indicator = this._indicator;

        // Abstandshalter, der die Größe des Zählers spiegelt (damit die Uhr mittig bleibt).
        this._pad = new St.Widget();
        this._indicator.bind_property('visible', this._pad, 'visible', GObject.BindingFlags.SYNC_CREATE);
        this._pad.add_constraint(new Clutter.BindConstraint({
            source: this._indicator,
            coordinate: Clutter.BindCoordinate.SIZE,
        }));

        this._layout.add_child(this._indicator);
        this._layout.add_child(this._pad);
        this._layout.set_child_at_index(this._pad, 0);

        // Live auf Theme- und Farbwechsel in den Einstellungen reagieren.
        const reapply = () => this._indicator?.applyTheme();
        this._settingsChangedIds = [
            this._settings.connect('changed::theme', reapply),
            this._settings.connect('changed::background-color', reapply),
            this._settings.connect('changed::text-color', reapply),
        ];
    }

    disable() {
        this._settingsChangedIds?.forEach(id => this._settings.disconnect(id));
        this._settingsChangedIds = null;

        const curPad = this._layout.get_children()[0];
        this._layout.remove_child(curPad);
        this._layout.remove_child(this._indicator);
        curPad.destroy();
        this._indicator.destroy();
        this._indicator = null;
        this._pad = null;

        // Original-Indikator wiederherstellen.
        this._layout.add_child(this._origIndicator);
        this._dateMenu._indicator = this._origIndicator;

        const pad = new St.Widget();
        this._origIndicator.bind_property('visible', pad, 'visible', GObject.BindingFlags.SYNC_CREATE);
        pad.add_constraint(new Clutter.BindConstraint({
            source: this._origIndicator,
            coordinate: Clutter.BindCoordinate.SIZE,
        }));
        this._layout.add_child(pad);
        this._layout.set_child_at_index(pad, 0);

        this._origIndicator = null;
        this._layout = null;
        this._dateMenu = null;
        this._settings = null;
    }
}
