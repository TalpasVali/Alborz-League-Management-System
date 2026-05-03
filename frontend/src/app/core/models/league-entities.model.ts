export enum Role {
    ADMIN = 'ADMIN',
    MANAGER = 'MANAGER',
    PLAYER = 'PLAYER',
    SPECTATOR = 'SPECTATOR'
}

export interface User {
    id: number;
    email: string;
    role: Role;
    managedTeam?: Team;
    createdAt?: Date;
    updatedAt?: Date;
}

export type StoreStatus = 'idle' | 'loading' | 'success' | 'error';

export interface League {
    id: number;
    name: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
    seasons?: Season[];
}

export interface Season {
    id: number;
    name: string;
    isActive: boolean;
    yellowCardThresholds: number[];
    maxSquadSize: number;
    leagueId: number;
    league?: League;
    series?: Series[];
    transferWindows?: TransferWindow[];
    createdAt: Date;
    updatedAt: Date;
}

export interface Series {
    id: number;
    name: string;
    level: number;
    promotionCount: number;
    relegationCount: number;
    playoffCount: number;
    seasonId: number;
    season?: Season;
    teams?: Team[];
    matches?: Match[];
    standings?: Standing[];
    stageTemplate?: StageTemplate;
    createdAt: Date;
    updatedAt: Date;
}

export type StageMode = 'SINGLE_FIELD' | 'PARALLEL_FIELDS';

export interface StageTemplate {
    id: number;
    mode: StageMode;
    fieldsAllowed: string;
    startHour: number;
    slotDurationMinutes: number;
    seriesId: number;
}

export interface Field {
    id: number;
    name: string;
    location?: string;
    matches?: Match[];
}

export interface Team {
    id: number;
    name: string;
    logoUrl?: string;
    equipmentColor?: string;
    seriesId: number;
    series?: Series;
    managerId?: number;
    players?: Player[];
    homeMatches?: Match[];
    awayMatches?: Match[];
    outgoingTransfers?: TransferRequest[];
    incomingTransfers?: TransferRequest[];
    standing?: Standing;
    createdAt: Date;
    updatedAt: Date;
}

export interface Player {
    id: number;
    firstName: string;
    lastName: string;
    registrationNumber?: string;
    jerseyNumber?: number;
    position?: string;
    photoUrl?: string;
    isSuspended: boolean;
    teamId: number;
    team?: Team;
    userId?: number;
    matchEvents?: MatchEvent[];
    suspensions?: any[];
    transferRequests?: TransferRequest[];
    appearances?: Appearance[];
    stats?: { goals: number; yellowCards: number; redCards: number; matchesPlayed: number };
    createdAt: Date;
    updatedAt: Date;
}

export interface Appearance {
    id: number;
    matchId: number;
    playerId: number;
    match?: Match;
    createdAt: Date;
}

export enum MatchStatus {
    SCHEDULED = 'SCHEDULED',
    LIVE = 'LIVE',
    PLAYED = 'PLAYED',
    VALIDATED = 'VALIDATED',
    CANCELED = 'CANCELED'
}

export interface Match {
    id: number;
    round: number;
    status: MatchStatus;
    matchDate?: Date;
    fieldId?: number;
    field?: Field;
    seriesId: number;
    series?: Series;
    homeTeamId: number;
    homeTeam: Team;
    homeTeamScore?: number;
    awayTeamId: number;
    awayTeam: Team;
    awayTeamScore?: number;
    events?: MatchEvent[];
    createdAt: Date;
    updatedAt: Date;
}

export enum EventType {
    GOAL = 'GOAL',
    YELLOW_CARD = 'YELLOW_CARD',
    RED_CARD = 'RED_CARD',
    OWN_GOAL = 'OWN_GOAL'
}

export interface MatchEvent {
    id: number;
    type: EventType;
    minute?: number;
    matchId: number;
    match?: Match;
    playerId: number;
    player?: Player;
    createdAt: Date;
}

export interface Standing {
    id: number;
    seriesId: number;
    series?: Series;
    teamId: number;
    team?: Team;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    points: number;
    rank: number;
    updatedAt: Date;
}

export interface TeamCreateDto {
    name: string;
    logoUrl?: string;
    equipmentColor?: string;
}

export interface PlayerCreateDto {
    firstName: string;
    lastName: string;
    registrationNumber?: string;
    jerseyNumber?: number;
    position?: string;
}

export interface FieldCreateDto {
    name: string;
    location?: string;
}

export interface SigninDto {
    email: string;
    password: string;
}

export interface SignupDto extends SigninDto {
    firstName?: string;
    lastName?: string;
    role?: Role;
}

export interface Suspension {
    id: number;
    playerId: number;
    player?: Player;
    matchId?: number;
    match?: Match;
    seasonId?: number;
    season?: Season;
    reason: string;
    matchesCount: number;
    isServed: boolean;
    startDate: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface SeasonTransitionDto {
    nextSeasonName: string;
}

export interface MovementPreview {
    seriesId: number;
    seriesName: string;
    level: number;
    promoted: { id: number; name: string; rank: number }[];
    relegated: { id: number; name: string; rank: number }[];
    playoffs: { id: number; name: string; rank: number }[];
    staying: { id: number; name: string; rank: number }[];
}

export interface MatchCreateDto {
    seriesId: number;
    homeTeamId: number;
    awayTeamId: number;
    matchDate: string;
    fieldId?: number;
    round?: number;
}

export interface MatchEventCreateDto {
    type: string;
    minute?: number;
    matchId: number;
    playerId: number;
}

export type RequestStatus = 'PENDING' | 'WAITING_FOR_ADMIN' | 'APPROVED' | 'REJECTED';

export interface TransferRequest {
    id: number;
    status: RequestStatus;
    playerId: number;
    player?: Player;
    fromTeamId: number;
    fromTeam?: Team;
    toTeamId: number;
    toTeam?: Team;
    requestedDate: Date;
    processedDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface TransferWindow {
    id: number;
    name: string;
    startDate: Date;
    endDate: Date;
    seasonId: number;
    season?: Season;
    createdAt: Date;
    updatedAt: Date;
}

export interface Sponsor {
    id: number;
    name: string;
    logoUrl: string;
    website?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}


