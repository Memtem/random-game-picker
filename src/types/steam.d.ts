export interface SteamApp {
  appid: number;
  display_name: string;
  sort_as: string;
  installed: boolean;
  is_shortcuts_app: boolean;
  size_on_disk?: number;
  minutes_playtime_forever: number;
  minutes_playtime_last_two_weeks: number;
  rt_last_time_played: number;
  rt_last_time_locally_played?: number;
  rt_original_release_date?: number;
  rt_steam_release_date?: number;
  rt_purchased_time?: number;
  metacritic_score?: number;
  review_score_with_bombs?: number;
  review_percentage_with_bombs?: number;
  steam_deck_compat_category?: number;
  store_category: number[];
  app_type: number;
  local_per_client_data?: {
    is_hidden?: boolean;
    installed?: boolean;
    display_status?: number;
  };
  BIsShortcut(): boolean;
}

export interface SteamAppOverview {
  appid: number;
  display_name: string;
  sort_as: string;
  app_type: number;
  minutes_playtime_forever: number;
  minutes_playtime_last_two_weeks: number;
  icon_hash?: string;
  icon_data?: string;
  icon_data_format?: string;
  gameid: string;
  controller_support?: number;
  vr_supported?: boolean;
  metacritic_score: number;
  review_score_with_bombs: number;
  review_percentage_with_bombs: number;
  steam_deck_compat_category: number;
  size_on_disk?: number;
  rt_original_release_date: number;
  rt_steam_release_date: number;
  rt_purchased_time: number;
  rt_last_time_played: number;
  rt_last_time_locally_played?: number;
  BIsShortcut(): boolean;
}

export interface AppStore {
  GetAppOverviewByAppID(appId: number): SteamAppOverview | null;
  GetIconURLForApp(app: SteamAppOverview): string;
  GetVerticalCapsuleURLForApp(app: SteamAppOverview): string;
  GetLandscapeImageURLForApp(app: SteamAppOverview): string;
}

declare global {
  interface Window {
    SteamClient?: {
      Apps?: {
        GetOwnedApps(): SteamApp[];
        GetNonSteamApps(): SteamApp[];
      };
    };
    appStore?: AppStore;
  }
}
