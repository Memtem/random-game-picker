import {
  ButtonItem,
  PanelSection,
  PanelSectionRow,
  staticClasses,
  TextField,
  ToggleField,
} from "@decky/ui";
import {
  callable,
  definePlugin,
  toaster,
} from "@decky/api";
import { useState, useEffect, useMemo, useCallback } from "react";
import { FaDiceD6, FaPlay, FaRedo, FaEdit, FaCheck, FaTimes } from "react-icons/fa";

const GAME_TYPE = 1;

interface GameInfo {
  appid: number;
  display_name: string;
  icon_hash?: string;
  icon_data?: string;
  icon_data_format?: string;
  minutes_playtime_forever: number;
}

const getSelectedGames = callable<[], number[]>("get_selected_games");
const setSelectedGames = callable<[game_ids: number[]], boolean>("set_selected_games");
const launchGame = callable<[app_id: number], boolean>("launch_game");

function getAllSteamGames(): GameInfo[] {
  if (!window.SteamClient?.Apps?.GetOwnedApps) {
    throw new Error("SteamClient.Apps not available");
  }
  const owned = window.SteamClient.Apps.GetOwnedApps() ?? [];
  return owned
    .filter((app) => {
      const type = app.app_type;
      return !!(type & GAME_TYPE) && !app.BIsShortcut?.();
    })
    .map((app) => ({
      appid: app.appid,
      display_name: app.display_name,
      minutes_playtime_forever: app.minutes_playtime_forever,
    }))
    .sort((a, b) => a.display_name.localeCompare(b.display_name));
}

function formatPlaytime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  if (hours > 0) {
    const mins = minutes % 60;
    return `${hours}h${mins > 0 ? ` ${mins}m` : ""}`;
  }
  return `${minutes}m`;
}

function MainView(props: {
  selectedIds: Set<number>;
  allGames: GameInfo[];
  onPick: (game: GameInfo) => void;
  lastPick: GameInfo | null;
  onEdit: () => void;
  onLaunch: (appid: number) => void;
}) {
  const { selectedIds, allGames, onPick, lastPick, onEdit, onLaunch } = props;
  const canPick = selectedIds.size > 0;
  const gameCount = selectedIds.size;
  const selectedGamesMap = useMemo(() => {
    const map = new Map<number, GameInfo>();
    for (const g of allGames) {
      if (selectedIds.has(g.appid)) {
        map.set(g.appid, g);
      }
    }
    return map;
  }, [allGames, selectedIds]);

  const pickRandom = useCallback(() => {
    if (!canPick) return;
    const ids = Array.from(selectedIds);
    const pickedId = ids[Math.floor(Math.random() * ids.length)];
    const picked = selectedGamesMap.get(pickedId);
    if (picked) onPick(picked);
  }, [canPick, selectedIds, selectedGamesMap, onPick]);

  const handleReroll = useCallback(() => {
    pickRandom();
  }, [pickRandom]);

  const handleLaunch = useCallback(() => {
    if (lastPick) onLaunch(lastPick.appid);
  }, [lastPick, onLaunch]);

  return (
    <PanelSection>
      <PanelSectionRow>
        <ButtonItem
          layout="below"
          onClick={pickRandom}
          disabled={!canPick}
        >
          {canPick ? "🎲 Choose Random Game!" : "Select at least one game first"}
        </ButtonItem>
      </PanelSectionRow>

      {lastPick && (
        <PanelSectionRow>
          <div style={{
            padding: "10px",
            background: "rgba(255,255,255,0.05)",
            borderRadius: "8px",
            marginTop: "8px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "4px" }}>
              {lastPick.display_name}
            </div>
            {lastPick.minutes_playtime_forever > 0 && (
              <div style={{ fontSize: "12px", opacity: 0.7, marginBottom: "8px" }}>
                ⏱ {formatPlaytime(lastPick.minutes_playtime_forever)} played
              </div>
            )}
            <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "8px" }}>
              <ButtonItem layout="below" onClick={handleReroll}>
                <FaRedo style={{ marginRight: "4px" }} />
                Reroll
              </ButtonItem>
              <ButtonItem layout="below" onClick={handleLaunch}>
                <FaPlay style={{ marginRight: "4px" }} />
                Launch
              </ButtonItem>
            </div>
          </div>
        </PanelSectionRow>
      )}

      <PanelSectionRow>
        <div style={{ fontSize: "12px", opacity: 0.6, textAlign: "center", marginTop: "8px" }}>
          {gameCount} game{gameCount !== 1 ? "s" : ""} in the selection pool
        </div>
      </PanelSectionRow>

      <PanelSectionRow>
        <ButtonItem layout="below" onClick={onEdit}>
          <FaEdit style={{ marginRight: "4px" }} />
          Edit game list
        </ButtonItem>
      </PanelSectionRow>
    </PanelSection>
  );
}

function EditListView(props: {
  allGames: GameInfo[];
  selectedIds: Set<number>;
  onToggle: (appid: number) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onSave: () => void;
  onBack: () => void;
}) {
  const { allGames, selectedIds, onToggle, onSelectAll, onDeselectAll, onSave, onBack } = props;
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return allGames;
    const q = search.toLowerCase().trim();
    return allGames.filter((g) =>
      g.display_name.toLowerCase().includes(q)
    );
  }, [allGames, search]);

  return (
    <PanelSection>
      <PanelSectionRow>
        <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
          <ButtonItem layout="below" onClick={onBack}>
            ← Back
          </ButtonItem>
          <ButtonItem layout="below" onClick={onSave}>
            <FaCheck style={{ marginRight: "4px" }} />
            Save & Back
          </ButtonItem>
        </div>
      </PanelSectionRow>

      <PanelSectionRow>
        <TextField
          label=""
          placeholder="🔍 Search games..."
          value={search}
          onChange={(value: string) => setSearch(value)}
        />
      </PanelSectionRow>

      <PanelSectionRow>
        <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
          <ButtonItem layout="below" onClick={onSelectAll}>
            ✓ Select All
          </ButtonItem>
          <ButtonItem layout="below" onClick={onDeselectAll}>
            <FaTimes style={{ marginRight: "4px" }} />
            Deselect All
          </ButtonItem>
        </div>
      </PanelSectionRow>

      <div style={{ maxHeight: "400px", overflowY: "auto" }}>
        {filtered.map((game) => (
          <PanelSectionRow key={game.appid}>
            <ToggleField
              label={game.display_name}
              checked={selectedIds.has(game.appid)}
              onChange={() => onToggle(game.appid)}
            />
          </PanelSectionRow>
        ))}
      </div>

      <PanelSectionRow>
        <div style={{ fontSize: "12px", opacity: 0.5, textAlign: "center", marginTop: "8px" }}>
          {selectedIds.size} / {allGames.length} games selected
        </div>
      </PanelSectionRow>
    </PanelSection>
  );
}

function App() {
  const [allGames, setAllGames] = useState<GameInfo[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [lastPick, setLastPick] = useState<GameInfo | null>(null);
  const [view, setView] = useState<"main" | "edit">("main");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const games = getAllSteamGames();
        setAllGames(games);

        const saved = await getSelectedGames();
        if (saved && saved.length > 0) {
          const valid = saved.filter((id: number) =>
            games.some((g) => g.appid === id)
          );
          if (valid.length > 0) {
            setSelectedIds(new Set(valid));
          } else {
            setSelectedIds(new Set(games.map((g) => g.appid)));
          }
        } else {
          setSelectedIds(new Set(games.map((g) => g.appid)));
        }

      } catch (e) {
        const msg = "Cannot access Steam library. Make sure you are in Gaming Mode.";
        setError(msg);
        console.error("Random Game Picker init error:", e);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const handleToggle = useCallback((appid: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(appid)) {
        next.delete(appid);
      } else {
        next.add(appid);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedIds(new Set(allGames.map((g) => g.appid)));
  }, [allGames]);

  const handleDeselectAll = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const handleSave = useCallback(async () => {
    await setSelectedGames(Array.from(selectedIds));
    setView("main");
    toaster.toast({ title: "Selection saved", body: `${selectedIds.size} games in the pool` });
  }, [selectedIds]);

  const handlePick = useCallback((game: GameInfo) => {
    setLastPick(game);
  }, []);

  const handleLaunch = useCallback(async (appid: number) => {
    await launchGame(appid);
  }, []);

  if (loading) {
    return (
      <PanelSection>
        <PanelSectionRow>
          <div style={{ textAlign: "center", padding: "20px", opacity: 0.6 }}>
            Loading your Steam library...
          </div>
        </PanelSectionRow>
      </PanelSection>
    );
  }

  if (error) {
    return (
      <PanelSection>
        <PanelSectionRow>
          <div style={{ textAlign: "center", padding: "20px", color: "#ff6b6b" }}>
            {error}
          </div>
        </PanelSectionRow>
      </PanelSection>
    );
  }

  if (allGames.length === 0) {
    return (
      <PanelSection>
        <PanelSectionRow>
          <div style={{ textAlign: "center", padding: "20px", opacity: 0.6 }}>
            No games found in your Steam library.
          </div>
        </PanelSectionRow>
      </PanelSection>
    );
  }

  if (view === "edit") {
    return (
      <EditListView
        allGames={allGames}
        selectedIds={selectedIds}
        onToggle={handleToggle}
        onSelectAll={handleSelectAll}
        onDeselectAll={handleDeselectAll}
        onSave={handleSave}
        onBack={() => setView("main")}
      />
    );
  }

  return (
    <MainView
      selectedIds={selectedIds}
      allGames={allGames}
      onPick={handlePick}
      lastPick={lastPick}
      onEdit={() => setView("edit")}
      onLaunch={handleLaunch}
    />
  );
}

export default definePlugin(() => {
  console.log("Random Game Picker initialized");

  return {
    name: "Random Game Picker",
    titleView: <div className={staticClasses.Title}>🎲 Random Game Picker</div>,
    content: <App />,
    icon: <FaDiceD6 />,
    onDismount() {
      console.log("Random Game Picker unloaded");
    },
  };
});
