import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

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
];

export default class NotificationBadgePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage({
            title: 'Darstellung',
            icon_name: 'preferences-color-symbolic',
        });

        const group = new Adw.PreferencesGroup({
            title: 'Theme',
            description: 'Wähle das Aussehen des Benachrichtigungs-Badges. Die Änderung wirkt sofort.',
        });
        page.add(group);

        const model = new Gtk.StringList();
        THEME_CHOICES.forEach(([, label]) => model.append(label));

        const ids = THEME_CHOICES.map(([id]) => id);
        const current = Math.max(0, ids.indexOf(settings.get_string('theme')));

        const row = new Adw.ComboRow({
            title: 'Badge-Theme',
            subtitle: 'Farbe und Form der Zahl',
            model,
            selected: current,
        });

        row.connect('notify::selected', () => {
            settings.set_string('theme', ids[row.selected]);
        });

        // Falls der Wert anderswo geändert wird, Auswahl mitziehen.
        settings.connect('changed::theme', () => {
            const idx = Math.max(0, ids.indexOf(settings.get_string('theme')));
            if (row.selected !== idx)
                row.selected = idx;
        });

        group.add(row);
        window.add(page);
    }
}
