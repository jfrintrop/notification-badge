import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import Gdk from 'gi://Gdk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

// Reihenfolge der Auswahl: id (gespeicherter Wert) + angezeigter Name.
const THEME_CHOICES = [
    ['red', 'Rot'],
    ['blue', 'Blau'],
    ['green', 'Grün'],
    ['orange', 'Orange'],
    ['purple', 'Lila'],
    ['dark', 'Dunkel'],
    ['light', 'Hell'],
    ['outline', 'Umrandet (nur Rand)'],
    ['plain', 'Nur Zahl (ohne Kreis)'],
    ['custom', 'Benutzerdefiniert (eigene Farben)'],
];

// Gdk.RGBA aus einer gespeicherten CSS-Farbe.
function rgbaFromString(str) {
    const rgba = new Gdk.RGBA();
    if (!rgba.parse(str))
        rgba.parse('rgb(237,41,57)');
    return rgba;
}

export default class NotificationBadgePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        const ids = THEME_CHOICES.map(([id]) => id);

        const page = new Adw.PreferencesPage({
            title: 'Darstellung',
            icon_name: 'preferences-color-symbolic',
        });

        // --- Theme-Auswahl ---
        const themeGroup = new Adw.PreferencesGroup({
            title: 'Theme',
            description: 'Wähle das Aussehen des Badges. Die Änderung wirkt sofort.',
        });
        page.add(themeGroup);

        const model = new Gtk.StringList();
        THEME_CHOICES.forEach(([, label]) => model.append(label));

        const themeRow = new Adw.ComboRow({
            title: 'Badge-Theme',
            subtitle: 'Farbe und Form der Zahl',
            model,
            selected: Math.max(0, ids.indexOf(settings.get_string('theme'))),
        });
        themeRow.connect('notify::selected', () => {
            settings.set_string('theme', ids[themeRow.selected]);
        });
        themeGroup.add(themeRow);

        // --- Eigene Farben ---
        const colorGroup = new Adw.PreferencesGroup({
            title: 'Eigene Farben',
            description: 'Wird beim Theme „Benutzerdefiniert“ verwendet. Beim Ändern einer Farbe wird automatisch darauf umgeschaltet.',
        });
        page.add(colorGroup);

        // Hintergrundfarbe
        const bgButton = new Gtk.ColorDialogButton({
            dialog: new Gtk.ColorDialog({with_alpha: true}),
            rgba: rgbaFromString(settings.get_string('background-color')),
            valign: Gtk.Align.CENTER,
        });
        bgButton.connect('notify::rgba', () => {
            settings.set_string('background-color', bgButton.get_rgba().to_string());
            if (settings.get_string('theme') !== 'custom')
                settings.set_string('theme', 'custom');
        });
        const bgRow = new Adw.ActionRow({
            title: 'Hintergrundfarbe',
            subtitle: 'Farbe des Kreises',
            activatable_widget: bgButton,
        });
        bgRow.add_suffix(bgButton);
        colorGroup.add(bgRow);

        // Textfarbe
        const fgButton = new Gtk.ColorDialogButton({
            dialog: new Gtk.ColorDialog({with_alpha: true}),
            rgba: rgbaFromString(settings.get_string('text-color')),
            valign: Gtk.Align.CENTER,
        });
        fgButton.connect('notify::rgba', () => {
            settings.set_string('text-color', fgButton.get_rgba().to_string());
            if (settings.get_string('theme') !== 'custom')
                settings.set_string('theme', 'custom');
        });
        const fgRow = new Adw.ActionRow({
            title: 'Textfarbe',
            subtitle: 'Farbe der Zahl',
            activatable_widget: fgButton,
        });
        fgRow.add_suffix(fgButton);
        colorGroup.add(fgRow);

        // Auswahl/Farben synchron halten, falls Werte extern geändert werden.
        settings.connect('changed::theme', () => {
            const idx = Math.max(0, ids.indexOf(settings.get_string('theme')));
            if (themeRow.selected !== idx)
                themeRow.selected = idx;
        });
        settings.connect('changed::background-color', () => {
            bgButton.set_rgba(rgbaFromString(settings.get_string('background-color')));
        });
        settings.connect('changed::text-color', () => {
            fgButton.set_rgba(rgbaFromString(settings.get_string('text-color')));
        });

        window.add(page);
    }
}
