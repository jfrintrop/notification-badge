UUID    = notification-badge@local
EXT_DIR = $(HOME)/.local/share/gnome-shell/extensions/$(UUID)

.PHONY: all schemas pack install link uninstall enable disable prefs clean

all: schemas

# GSettings-Schema kompilieren (für lokales Testen nötig).
schemas:
	glib-compile-schemas schemas

# Verteilbares ZIP für extensions.gnome.org / zum Teilen bauen.
pack:
	gnome-extensions pack --force .
	@echo "Fertig: $(UUID).shell-extension.zip"

# Kopie in den GNOME-Erweiterungsordner (für Nutzer-Installation).
install: schemas
	mkdir -p $(EXT_DIR)
	cp -r extension.js prefs.js metadata.json schemas $(EXT_DIR)/
	@echo "Installiert nach $(EXT_DIR)."
	@echo "Unter Wayland: einmal ab- und wieder anmelden, dann 'make enable'."

# Symlink statt Kopie (praktisch während der Entwicklung).
link: schemas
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
