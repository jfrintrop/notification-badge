import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import Gdk from 'gi://Gdk';

import {ExtensionPreferences, gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

// Reihenfolge der Auswahl (gespeicherte Werte). Die angezeigten Namen werden erst
// in fillPreferencesWindow() übersetzt – dort ist die Gettext-Domain gebunden.
const THEME_IDS = ['red', 'blue', 'green', 'orange', 'purple', 'dark', 'light', 'outline', 'plain', 'custom'];

// Themes, die die Farbwähler bereits selbst nutzen -> kein Auto-Umschalten auf custom.
const COLOR_AWARE_THEMES = ['custom', 'outline'];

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

        // Übersetzte Anzeigenamen je Theme-Id (hier auflösen -> Domain ist gebunden).
        const themeLabels = {
            red:     _('Red'),
            blue:    _('Blue'),
            green:   _('Green'),
            orange:  _('Orange'),
            purple:  _('Purple'),
            dark:    _('Dark'),
            light:   _('Light'),
            outline: _('Outlined (border only)'),
            plain:   _('Number only (no circle)'),
            custom:  _('Custom (your own colors)'),
        };

        const page = new Adw.PreferencesPage({
            title: _('Appearance'),
            icon_name: 'preferences-color-symbolic',
        });

        // --- Theme-Auswahl ---
        const themeGroup = new Adw.PreferencesGroup({
            title: _('Theme'),
            description: _('Choose how the badge looks. Changes apply instantly.'),
        });
        page.add(themeGroup);

        const model = new Gtk.StringList();
        THEME_IDS.forEach(id => model.append(themeLabels[id]));

        const themeRow = new Adw.ComboRow({
            title: _('Badge theme'),
            subtitle: _('Color and shape of the number'),
            model,
            selected: Math.max(0, THEME_IDS.indexOf(settings.get_string('theme'))),
        });
        themeRow.connect('notify::selected', () => {
            settings.set_string('theme', THEME_IDS[themeRow.selected]);
        });
        themeGroup.add(themeRow);

        // --- Eigene Farben ---
        const colorGroup = new Adw.PreferencesGroup({
            title: _('Custom colors'),
            description: _('Used by the “Custom” and “Outlined” themes. Changing a color automatically switches to “Custom” — except when “Outlined” is selected.'),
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
            if (!COLOR_AWARE_THEMES.includes(settings.get_string('theme')))
                settings.set_string('theme', 'custom');
        });
        const bgRow = new Adw.ActionRow({
            title: _('Background color'),
            subtitle: _('Color of the circle (the border color for “Outlined”)'),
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
            if (!COLOR_AWARE_THEMES.includes(settings.get_string('theme')))
                settings.set_string('theme', 'custom');
        });
        const fgRow = new Adw.ActionRow({
            title: _('Text color'),
            subtitle: _('Color of the number'),
            activatable_widget: fgButton,
        });
        fgRow.add_suffix(fgButton);
        colorGroup.add(fgRow);

        // Auswahl/Farben synchron halten, falls Werte extern geändert werden.
        settings.connect('changed::theme', () => {
            const idx = Math.max(0, THEME_IDS.indexOf(settings.get_string('theme')));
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
