import os
import json
import subprocess
from datetime import datetime
import decky

SETTINGS_FILE = os.path.join(decky.DECKY_SETTINGS_DIR, "random_game_picker", "selection.json")

class Plugin:
    async def _main(self):
        os.makedirs(os.path.dirname(SETTINGS_FILE), exist_ok=True)
        decky.logger.info("Random Game Picker initialized")

    async def _unload(self):
        decky.logger.info("Random Game Picker unloaded")

    async def _uninstall(self):
        if os.path.exists(SETTINGS_FILE):
            os.remove(SETTINGS_FILE)
            parent = os.path.dirname(SETTINGS_FILE)
            if os.path.exists(parent) and not os.listdir(parent):
                os.rmdir(parent)

    async def get_selected_games(self) -> list:
        if not os.path.exists(SETTINGS_FILE):
            return []
        try:
            with open(SETTINGS_FILE, "r") as f:
                data = json.load(f)
            if isinstance(data, dict) and "selected_ids" in data:
                return data["selected_ids"]
            if isinstance(data, list):
                return data
            return []
        except (json.JSONDecodeError, OSError) as e:
            decky.logger.error(f"Failed to read selection file: {e}")
            return []

    async def set_selected_games(self, game_ids: list) -> bool:
        try:
            data = {
                "version": 1,
                "selected_ids": list(game_ids),
                "updated_at": datetime.now().isoformat()
            }
            with open(SETTINGS_FILE, "w") as f:
                json.dump(data, f, indent=2)
            return True
        except OSError as e:
            decky.logger.error(f"Failed to write selection file: {e}")
            return False

    async def launch_game(self, app_id: int) -> bool:
        uri = f"steam://rungameid/{app_id}"
        commands = [
            ["steam", uri],
            ["xdg-open", uri],
            ["flatpak", "run", "com.valvesoftware.Steam", uri],
        ]
        for cmd in commands:
            try:
                subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                decky.logger.info(f"Launched game {app_id} via: {' '.join(cmd)}")
                return True
            except OSError:
                continue
        decky.logger.error(f"Failed to launch game {app_id}: no suitable command found")
        return False
