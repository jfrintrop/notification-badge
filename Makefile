UUID    = notification-badge@jfrintrop.github.io
DOMAIN  = notification-badge
EXT_DIR = $(HOME)/.local/share/gnome-shell/extensions/$(UUID)

# Alle vorhandenen Übersetzungen und die daraus kompilierten .mo-Dateien.
PO_FILES = $(wildcard po/*.po)
MO_FILES = $(patsubst po/%.po,locale/%/LC_MESSAGES/$(DOMAIN).mo,$(PO_FILES))

.PHONY: all schemas translations pot pack install link uninstall enable disable prefs clean

all: schemas translations

# GSettings-Schema kompilieren (für lokales Testen nötig).
schemas:
	glib-compile-schemas schemas

# Übersetzungen (.po -> .mo) nach locale/ kompilieren. GNOME lädt sie von dort.
translations: $(MO_FILES)

locale/%/LC_MESSAGES/$(DOMAIN).mo: po/%.po
	mkdir -p $(dir $@)
	msgfmt --check -o $@ $<

# Übersetzungsvorlage (.pot) aus den Quelldateien neu erzeugen.
pot:
	xgettext --from-code=UTF-8 --language=JavaScript --keyword=_ \
		--package-name="Notification Badge" \
		-o po/$(DOMAIN).pot prefs.js extension.js
	@echo "po/$(DOMAIN).pot aktualisiert. Danach ggf.: msgmerge -U po/de.po po/$(DOMAIN).pot"

# Verteilbares ZIP für extensions.gnome.org / zum Teilen bauen.
# --podir=po lässt gnome-extensions die Übersetzungen selbst einkompilieren.
pack:
	gnome-extensions pack --force --podir=po .
	@echo "Fertig: $(UUID).shell-extension.zip"

# Kopie in den GNOME-Erweiterungsordner (für Nutzer-Installation).
install: schemas translations
	mkdir -p $(EXT_DIR)
	cp -r extension.js prefs.js metadata.json schemas locale $(EXT_DIR)/
	@echo "Installiert nach $(EXT_DIR)."
	@echo "Unter Wayland: einmal ab- und wieder anmelden, dann 'make enable'."

# Symlink statt Kopie (praktisch während der Entwicklung).
link: schemas translations
	ln -sfn $(CURDIR) $(EXT_DIR)
	@echo "Symlink gesetzt: $(EXT_DIR) -> $(CURDIR)"
	@echo "Unter Wayland: einmal ab- und wieder anmelden, dann 'make enable'."

uninstall:
	rm -rf $(EXT_DIR)

enable:
	gnome-extensions enable $(UUID)

disable:
	gnome-extensions disable $(UUID)

prefs:
	gnome-extensions prefs $(UUID)

clean:
	rm -f schemas/gschemas.compiled
	rm -f *.shell-extension.zip
	find locale -name '*.mo' -delete 2>/dev/null || true
