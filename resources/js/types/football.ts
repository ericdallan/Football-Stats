export interface Country {
    id: number;
    name: string;
    code: string;
    flag_emoji: string | null;
}

export interface League {
    id: number;
    country_id: number;
    name: string;
    slug: string;
    season: string;
    tier: number;
    logo_url: string | null;
    is_active: boolean;
    country?: Country;
    clubs_count?: number;
    standings?: LeagueStanding[];
    club_statistics?: ClubStatistic[];
}

export interface Club {
    id: number;
    league_id: number;
    name: string;
    short_name: string;
    slug: string;
    code: string;
    founded_year: number | null;
    stadium_name: string | null;
    city: string | null;
    manager_name: string | null;
    primary_color: string | null;
    logo_url: string | null;
    players_count?: number;
    league?: League;
    standing?: LeagueStanding | null;
    statistic?: ClubStatistic | null;
    players?: Player[];
}

export interface Player {
    id: number;
    club_id: number;
    name: string;
    slug: string;
    position: 'GK' | 'DF' | 'MF' | 'FW' | string;
    detailed_position: string | null;
    jersey_number: number;
    nationality: string;
    age: number;
    date_of_birth: string | null;
    height_cm: number | null;
    weight_kg: number | null;
    preferred_foot: string;
    market_value_eur: number | null;
    photo_url: string | null;
    bio: string | null;
    club?: Club;
    current_statistic?: PlayerStatistic | null;
    statistics?: PlayerStatistic[];
}

export interface FixtureEvent {
    minute: number;
    type: 'goal' | 'yellow_card' | 'red_card' | 'substitution' | string;
    team: 'home' | 'away';
    player: string;
    player_slug?: string | null;
    player_photo?: string | null;
}

export interface LineupPlayer {
    name: string;
    short_name: string;
    external_id: string | null;
    jersey: string;
    position: string;
    formation_place: number;
    subbed_in: boolean;
    subbed_out: boolean;
    slug?: string | null;
    photo_url?: string | null;
}

export interface TeamLineup {
    formation: string | null;
    starters: LineupPlayer[];
    subs: LineupPlayer[];
}

export interface Fixture {
    id: number;
    league_id: number;
    home_club_id: number;
    away_club_id: number;
    season: string;
    matchday: number;
    kickoff_at: string;
    status: 'scheduled' | 'live' | 'finished' | 'postponed';
    minute: number | null;
    home_score: number | null;
    away_score: number | null;
    venue: string | null;
    home_possession: number | null;
    away_possession: number | null;
    home_shots: number | null;
    away_shots: number | null;
    home_shots_on_target: number | null;
    away_shots_on_target: number | null;
    home_xg: number | null;
    away_xg: number | null;
    home_formation: string | null;
    away_formation: string | null;
    lineups: { home: TeamLineup | null; away: TeamLineup | null } | null;
    events: FixtureEvent[] | null;
    league?: League;
    home_club?: Club;
    away_club?: Club;
}

export interface LeagueStanding {
    id: number;
    league_id: number;
    club_id: number;
    season: string;
    position: number;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goals_for: number;
    goals_against: number;
    goal_difference: number;
    points: number;
    form: string;
    club?: Club;
}

export interface ClubStatistic {
    id: number;
    club_id: number;
    league_id: number;
    season: string;
    matches_played: number;
    wins: number;
    draws: number;
    losses: number;
    goals_scored: number;
    goals_conceded: number;
    clean_sheets: number;
    avg_possession: number;
    avg_xg: number;
    shots_per_match: number;
    pass_accuracy: number;
    yellow_cards: number;
    red_cards: number;
    club?: Club;
}

export interface PlayerStatistic {
    id: number;
    player_id: number;
    league_id: number;
    season: string;
    appearances: number;
    minutes_played: number;
    goals: number;
    assists: number;
    shots_total: number;
    shots_on_target: number;
    pass_accuracy: number;
    key_passes: number;
    dribbles_completed: number;
    tackles_won: number;
    interceptions: number;
    clean_sheets: number;
    yellow_cards: number;
    red_cards: number;
    rating: number;
    player?: Player;
    league?: League;
}

export interface Article {
    id: number;
    author_id: number;
    league_id: number | null;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    cover_image: string | null;
    category: string;
    is_published: boolean;
    published_at: string | null;
    created_at: string;
    author?: { id: number; name: string };
    league?: { id: number; name: string; slug: string } | null;
}

export interface SyncLog {
    id: number;
    provider: string;
    sync_type: string;
    status: 'running' | 'success' | 'failed';
    records_synced: number;
    message: string | null;
    started_at: string;
    finished_at: string | null;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
}

export function formatMarketValue(eur: number | null): string {
    if (!eur) return 'N/A';
    if (eur >= 1_000_000) {
        return `€${(eur / 1_000_000).toFixed(1)}M`;
    }
    if (eur >= 1_000) {
        return `€${Math.round(eur / 1_000)}K`;
    }
    return `€${eur}`;
}
