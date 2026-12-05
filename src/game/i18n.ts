import type { BadgeCategory, BadgeDef, LanguageCode } from './types';

export type CanonicalBadgeCategory =
  | 'Achievements'
  | 'Games & Rooms'
  | 'Rares'
  | 'Events & Seasonal'
  | 'Staff & VIP';

export type BadgeCategoryFilter = 'all' | CanonicalBadgeCategory;
export type AppTheme = 'light' | 'dark';

const LANG_STORAGE_KEY = 'pixlhotel_lang';
const THEME_STORAGE_KEY = 'pixlhotel_theme';
const DUNKEL_STORAGE_KEY = 'pixlhotel_dunkel_hotel';

const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    nav_me: 'Me',
    nav_mypage: 'My Page',
    nav_home: 'Home',
    nav_friends: 'Players & Friends',
    nav_wardrobe: 'Wardrobe',
    nav_community: 'Community',
    nav_badges: 'Badges',
    nav_staff: 'Staff',
    nav_shop: 'Shop & Vouchers',
    nav_housekeeping: 'Housekeeping',
    nav_beta: 'PIXL Beta',
    enter_hotel: 'Enter PIXLHotel',
    sign_out: 'Sign Out',
    welcome_user: 'Welcome',
    auth_subtitle: 'Classic 2008 Retro Edition',
    auth_remember_me: 'Remember me',
    view_my_page: 'View My Page',
    no_badges_equipped: 'No badges currently equipped',
    mypage_created_on: 'Created on:',
    mypage_back_own: '← Back to My Page',
    mypage_ask_friend: 'Ask to be a Friend',
    mypage_friend_pending: 'Friend Request Sent',
    mypage_already_friends: 'Friends ✓',
    mypage_friend_added: 'Friends ✓',
    mypage_edit: 'Edit',
    mypage_save: 'Save Changes',
    mypage_cancel: 'Cancel',
    mypage_add_tag: 'Add tag',
    mypage_equipped_badges: 'Equipped Badges',
    mypage_post_guestbook: 'Post Message',
    mypage_sign_guestbook: 'Post Message',
    mypage_enter_room: 'Enter room',
    mypage_add_note: '+ Sticky Note',
    mypage_add_sticker: '+ Sticker',
    mypage_change_bg: 'Background',
    mypage_guestbook_title: 'Guestbook',
    mypage_guestbook_placeholder: 'Leave a message on this PIXL Home page...',
    mypage_guestbook_sign: 'Post Message',
    room_settings_btn: 'Room Settings',
    chatlog_btn: 'Chatlog',
    chat_history_title: 'Room Chat History',
    call_for_help_title: 'Call for Help — PIXL Support Ticket',
    call_for_help_btn: 'Call for Help / Create Ticket',
    cfh_category: 'Issue Category',
    cfh_message_label: 'Describe what happened',
    cfh_message_placeholder: 'Please explain your problem or report for PIXL Staff...',
    cfh_submit: 'Send Help Request',
    cfh_submitted: 'Your Help Ticket has been sent to online Moderators & Admins!',
    mod_tool_title: 'Mod-Tool — Live Support Tickets',
    mod_tool_open_tickets: 'Tickets ({count})',
    mod_tool_claim: 'Claim',
    mod_tool_resolve: 'Resolve',
    mod_tool_goto_room: 'Go to Room',
    mod_tool_alert_room: 'Room Alert',
    mod_tool_empty: 'No open help tickets right now.',
    // 2008 Dual-Pane Mod-Tool & Administration Window Keys
    admin_tool_btn: 'ADMIN TOOL',
    mod_tool_btn: 'MOD TOOL',
    admin_window_title: 'Administration',
    mod_window_title: 'Mod Tools',
    mt_room_tool: 'Room tool for this room',
    mt_room_chatlog: 'Chatlog for this room',
    mt_user_info: 'User info: {user}',
    mt_ticket_browser: 'Ticket browser ({count})',
    mt_hotel_alert_btn: 'Hotel Durchsage (Alert)',
    mt_room_info_title: 'Room Info',
    mt_user_info_title: 'User Info',
    mt_chatlog_title: 'Chatlog for this room',
    mt_ticket_browser_title: 'Ticket Browser',
    mt_durchsage_title: 'PIXL Management Durchsage',
    mt_durchsage_modal_title: 'Message from PIXL Management',
    mt_kick_all_room: 'Kick users out of the room',
    mt_lock_doorbell: 'Change room lock to doorbell',
    mt_rename_inappropriate: "Change room name to 'Inappropriate to hotel management'",
    mt_select_template: 'Select from message templates...',
    mt_tpl_respectful: 'Please be respectful to all PIXL citizens in this room.',
    mt_tpl_spam: 'Please stop flooding or spamming the room chat immediately.',
    mt_tpl_pixlway: 'Reminder: Follow the PIXL Way rules at all times.',
    mt_send_caution: 'Send Caution',
    mt_send_message: 'Send message',
    mt_reload_room: 'Reload Room',
    mt_delete_room: 'Delete Room',
    mt_edit_in_hk: 'Edit in HK',
    mt_room_chatlog_btn: 'Room Chatlog',
    mt_send_user_caution: 'Send Caution / Message',
    mt_kick_from_room: 'Kick from Room',
    mt_mute_10m: 'Mute (10 min)',
    mt_temp_ban_24h: 'Temp Ban (24h)',
    mt_summon_to_room: 'Summon to Room',
    mt_perm_ban: 'Permanent Ban',
    mt_grant_rewards: 'Give Credits / Duckets / PC',
    mt_include_event_room: 'Include "Go to Event Room" button',
    mt_send_durchsage: 'Send Durchsage',
    mt_go_to_event_room: 'Go to Room',
    mt_durchsage_goto_room: 'Go to Room',
    mt_durchsage_from: 'Broadcast by',
    mt_durchsage_sent: 'Hotel-wide PIXL Management Durchsage sent!',
    mt_reply_caution: 'Reply / Caution',
    theme_dark: '🌙 Dark Hotel',
    theme_light: '☀️ Light Hotel',
    shop_search_placeholder: 'Click to search...',
    footer_copyright: '© 2026 PIXL Hotel · Developed by KrawattenManni',
    legal_impressum: 'Impressum',
    legal_agb: 'Terms of Service (AGB)',
    legal_privacy: 'Copyright & Privacy',
    badges_page_title: 'Badge Guide & Collection',
    badges_page_subtitle:
      'Collect all 64+ official shaped pixel badges across PIXL Hotel! Click any badge to inspect how to obtain it or equip it to your 5 active profile slots.',
    badges_progress: 'Your Badge Collection: {unlocked} / {total} Unlocked',
    badges_search_placeholder: 'Search badge name, [CODE], or how to obtain...',
    cat_all: 'All',
    cat_achievements: 'Achievements',
    cat_games_rooms: 'Games & Rooms',
    cat_rares: 'Rares',
    cat_events: 'Events & Seasonal',
    cat_staff_vip: 'Staff & VIP',
    unlocked: 'Unlocked',
    locked: 'Locked',
    equipped: 'Equipped',
    how_to_obtain: 'How to obtain:',
    wear_badge: 'Wear Badge',
    unequip_badge: 'Equipped (Click to Unequip)',
    badge_inspector_title: 'Badge Inspector & Equip',
    active_badge_slots: 'Equipped Profile Badges (Max 5)',
    new_badge_received: 'New Badge Received!',
    new_badge_congrats: 'Congratulations! You have unlocked a new PIXL Badge:',
    wear_now: 'Wear Now',
    ok_btn: 'OK',
    newBadgeReceived: 'New Badge Received!',
    youUnlockedNewBadge: 'Congratulations! You have unlocked a new PIXL Badge:',
    badgeUnlockedHint: 'Official PIXL Hotel collector badge.',
    wearNow: 'Wear Now',
    okBtn: 'OK',
    delete_room: 'Delete Room',
    delete_btn: 'Delete',
    confirm_prompt: 'Confirm?',
    room_deleted: 'Room was deleted.',
    hk_grant_all_badges_title: 'Admin: Grant All Badges at Once',
    hk_grant_all_title: 'Admin: Grant All Badges at Once',
    hk_grant_all_target_label: 'Target PIXL Player',
    hk_grant_all_me_option: 'Me ({username})',
    hk_grant_all_total_count: '{count} Badges Available',
    hk_grant_all_give_btn: 'Give All Badges to Player',
    hk_grant_all_btn: 'Give All Badges to Player',
    hk_grant_all_reset_btn: 'Reset Non-Staff Badges',
    hk_reset_badges_btn: 'Reset Non-Staff Badges',
    hk_grant_all_success: '✓ Granted all {count} badges to {username}!',
    hk_grant_all_reset_success: '✓ Reset non-staff badges for {username}!',
    mypage_header_title: 'PIXL Home Page',
    mypage_header_sub: 'Customize your 2008 PIXL Home with widgets, sticky notes & stickers',
    mypage_friends_tab_btn: 'My Friends ({count})',
    mypage_restricted_title: 'Private PIXL Home Page',
    mypage_my_friends_tab: 'My Friends ({count})',
    mypage_my_friends_label: 'My Friends',
    mypage_visit_page: 'Visit My Page',
    mypage_no_friends_yet: 'No friends yet — meet players in rooms to add them!',
  },
  de: {
    nav_me: 'Ich',
    nav_mypage: 'Meine Seite',
    nav_home: 'Home',
    nav_friends: 'Spieler & Freunde',
    nav_wardrobe: 'Kleiderschrank',
    nav_community: 'Community',
    nav_badges: 'Badges',
    nav_staff: 'Staff',
    nav_shop: 'Shop & Codes',
    nav_housekeeping: 'Housekeeping',
    nav_beta: 'PIXL Beta',
    enter_hotel: 'Ins PIXLHotel einchecken',
    sign_out: 'Abmelden',
    welcome_user: 'Willkommen',
    auth_subtitle: 'Klassische 2008 Retro-Edition',
    auth_remember_me: 'Angemeldet bleiben',
    view_my_page: 'Meine Seite ansehen',
    no_badges_equipped: 'Aktuell keine Badges getragen',
    mypage_created_on: 'Erstellt am:',
    mypage_back_own: '← Zurück zu meiner Seite',
    mypage_ask_friend: 'Als Freund hinzufügen',
    mypage_friend_pending: 'Anfrage gesendet',
    mypage_already_friends: 'Befreundet ✓',
    mypage_friend_added: 'Befreundet ✓',
    mypage_edit: 'Bearbeiten',
    mypage_save: 'Änderungen speichern',
    mypage_cancel: 'Abbrechen',
    mypage_add_tag: 'Tag hinzufügen',
    mypage_equipped_badges: 'Ausgerüstete Badges',
    mypage_post_guestbook: 'Eintrag posten',
    mypage_sign_guestbook: 'Eintrag posten',
    mypage_enter_room: 'Raum betreten',
    mypage_add_note: '+ Notizzettel',
    mypage_add_sticker: '+ Sticker',
    mypage_change_bg: 'Hintergrund',
    mypage_guestbook_title: 'Gästebuch',
    mypage_guestbook_placeholder: 'Hinterlasse einen Gästebucheintrag auf dieser PIXL Seite...',
    mypage_guestbook_sign: 'Eintrag posten',
    room_settings_btn: 'Raum-Einstellungen',
    chatlog_btn: 'Chat-Verlauf',
    chat_history_title: 'Raum Chat-Verlauf',
    call_for_help_title: 'Hilferuf — PIXL Support-Ticket',
    call_for_help_btn: 'Hilferuf / Ticket erstellen',
    cfh_category: 'Kategorie',
    cfh_message_label: 'Beschreibe dein Anliegen',
    cfh_message_placeholder: 'Bitte beschreibe dein Problem für das PIXL Staff-Team...',
    cfh_submit: 'Hilferuf absenden',
    cfh_submitted: 'Dein Hilfe-Ticket wurde an die Moderatoren & Admins gesendet!',
    mod_tool_title: 'Mod-Tool — Live Support-Tickets',
    mod_tool_open_tickets: 'Tickets ({count})',
    mod_tool_claim: 'Übernehmen',
    mod_tool_resolve: 'Erledigt',
    mod_tool_goto_room: 'Zum Raum',
    mod_tool_alert_room: 'Raum-Warnung',
    mod_tool_empty: 'Aktuell keine offenen Hilfe-Tickets.',
    // 2008 Dual-Pane Mod-Tool & Administration Window Keys
    admin_tool_btn: 'ADMIN TOOL',
    mod_tool_btn: 'MOD TOOL',
    admin_window_title: 'Administration',
    mod_window_title: 'Mod Tools',
    mt_room_tool: 'Raum-Tool für diesen Raum',
    mt_room_chatlog: 'Raum-Chatlog',
    mt_user_info: 'User-Info: {user}',
    mt_ticket_browser: 'Tickets ({count})',
    mt_hotel_alert_btn: 'Admin-Durchsage (Alert)',
    mt_room_info_title: 'Raum-Info',
    mt_user_info_title: 'User-Info',
    mt_chatlog_title: 'Chatlog für diesen Raum',
    mt_ticket_browser_title: 'Ticket-Browser',
    mt_durchsage_title: 'PIXL Management Durchsage',
    mt_durchsage_modal_title: 'Durchsage vom PIXL Management',
    mt_kick_all_room: 'Alle User aus dem Raum kicken',
    mt_lock_doorbell: 'Raum-Schloss auf Klingel setzen',
    mt_rename_inappropriate: "Raumname auf 'Unangemessen für Hotel-Management' ändern",
    mt_select_template: 'Nachrichtenvorlage wählen...',
    mt_tpl_respectful: 'Bitte verhaltet euch allen PIXL Bürgern gegenüber respektvoll.',
    mt_tpl_spam: 'Bitte unterlasst sofort das Spammen und Flooden im Raum-Chat.',
    mt_tpl_pixlway: 'Erinnerung: Haltet euch jederzeit an die PIXL Way Regeln.',
    mt_send_caution: 'Verwarnung senden',
    mt_send_message: 'Nachricht senden',
    mt_reload_room: 'Raum neu laden',
    mt_delete_room: 'Raum löschen',
    mt_edit_in_hk: 'Im HK öffnen',
    mt_room_chatlog_btn: 'Raum-Chatlog',
    mt_send_user_caution: 'Verwarnung / Nachricht',
    mt_kick_from_room: 'Aus Raum kicken',
    mt_mute_10m: 'Stummschalten (10 Min)',
    mt_temp_ban_24h: 'Zeitbann (24 Std)',
    mt_summon_to_room: 'In Raum holen',
    mt_perm_ban: 'Permanenter Bann',
    mt_grant_rewards: 'Taler / Duckets / PC geben',
    mt_include_event_room: '"Zum Raum"-Button anhängen',
    mt_send_durchsage: 'Durchsage senden',
    mt_go_to_event_room: 'Zum Raum',
    mt_durchsage_goto_room: 'Zum Raum',
    mt_durchsage_from: 'Durchsage von',
    mt_durchsage_sent: 'Hotelweite PIXL Management Durchsage gesendet!',
    mt_reply_caution: 'Antwort / Verwarnung',
    theme_dark: '🌙 Dunkel Hotel',
    theme_light: '☀️ Tag Hotel',
    shop_search_placeholder: 'Klicken zum Suchen...',
    footer_copyright: '© 2026 PIXL Hotel · Entwickelt von KrawattenManni',
    legal_impressum: 'Impressum',
    legal_agb: 'AGB & Nutzungsbedingungen',
    legal_privacy: 'Urheberrecht & Datenschutz',
    badges_page_title: 'Badge-Lexikon & Sammlung',
    badges_page_subtitle:
      'Sammle alle 64+ offiziellen Pixel-Badges im PIXL Hotel! Klicke auf ein Badge, um den Fundort zu sehen oder es in deinen 5 Profil-Slots zu tragen.',
    badges_progress: 'Deine Badge-Sammlung: {unlocked} / {total} freigeschaltet',
    badges_search_placeholder: 'Suche nach Badge-Name, [CODE] oder Fundort...',
    cat_all: 'Alle',
    cat_achievements: 'Erfolge',
    cat_games_rooms: 'Spiele & Räume',
    cat_rares: 'Rares',
    cat_events: 'Events & Saison',
    cat_staff_vip: 'Staff & VIP',
    unlocked: 'Freigeschaltet',
    locked: 'Gesperrt',
    equipped: 'Getragen',
    how_to_obtain: 'Woher man es bekommt:',
    wear_badge: 'Badge anlegen',
    unequip_badge: 'Angelegt (Klicken zum Ablegen)',
    badge_inspector_title: 'Badge-Inspektor & Anlegen',
    active_badge_slots: 'Aktive Profil-Badges (Max. 5)',
    new_badge_received: 'Neues Badge erhalten!',
    new_badge_congrats: 'Glückwunsch! Du hast ein neues PIXL-Badge freigeschaltet:',
    wear_now: 'Anlegen',
    ok_btn: 'OK',
    newBadgeReceived: 'Neues Badge erhalten!',
    youUnlockedNewBadge: 'Glückwunsch! Du hast ein neues PIXL-Badge freigeschaltet:',
    badgeUnlockedHint: 'Offizielles PIXL Hotel Sammler-Badge.',
    wearNow: 'Anlegen',
    okBtn: 'OK',
    delete_room: 'Raum löschen',
    delete_btn: 'Löschen',
    confirm_prompt: 'Sicher?',
    room_deleted: 'Der Raum wurde gelöscht.',
    hk_grant_all_badges_title: 'Admin: Alle Badges auf einmal vergeben',
    hk_grant_all_title: 'Admin: Alle Badges auf einmal vergeben',
    hk_grant_all_target_label: 'Ziel-Spieler',
    hk_grant_all_me_option: 'Ich ({username})',
    hk_grant_all_total_count: '{count} Badges verfügbar',
    hk_grant_all_give_btn: 'Alle Badges vergeben',
    hk_grant_all_btn: 'Alle Badges vergeben',
    hk_grant_all_reset_btn: 'Nicht-Staff Badges zurücksetzen',
    hk_reset_badges_btn: 'Nicht-Staff Badges zurücksetzen',
    hk_grant_all_success: '✓ Alle {count} Badges an {username} vergeben!',
    hk_grant_all_reset_success: '✓ Nicht-Staff Badges für {username} zurückgesetzt!',
    mypage_header_title: 'PIXL Home Seite',
    mypage_header_sub: 'Gestalte deine 2008 PIXL Home mit Widgets, Notizzetteln & Stickern',
    mypage_friends_tab_btn: 'Meine Freunde ({count})',
    mypage_restricted_title: 'Private PIXL Home Seite',
    mypage_my_friends_tab: 'Meine Freunde ({count})',
    mypage_my_friends_label: 'Meine Freunde',
    mypage_visit_page: 'Seite besuchen',
    mypage_no_friends_yet: 'Noch keine Freunde — triff Spieler in Räumen, um sie hinzuzufügen!',
  },
};

export function t(
  lang: LanguageCode,
  key: string,
  params?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS.en;
  let template = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      template = template.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return template;
}

export function loadSavedLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'de' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function saveLanguagePreference(lang: LanguageCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function loadSavedTheme(): AppTheme {
  if (typeof window === 'undefined') return 'light';
  try {
    const dunkelRaw = window.localStorage.getItem(DUNKEL_STORAGE_KEY);
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    const isDark =
      dunkelRaw === 'true' ||
      dunkelRaw === '1' ||
      dunkelRaw === 'dark' ||
      (dunkelRaw === null && saved === 'dark');
    const theme: AppTheme = isDark ? 'dark' : 'light';
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    }
    return theme;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function saveThemePreference(theme: AppTheme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.localStorage.setItem(DUNKEL_STORAGE_KEY, theme === 'dark' ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
  }
}

export function normalizeBadgeCategoryGroup(
  category: BadgeCategory | string | undefined
): CanonicalBadgeCategory {
  const raw = (category ?? '').trim();
  if (raw === 'Games & Rooms' || raw === 'Explore & Games') {
    return 'Games & Rooms';
  }
  if (raw === 'Rares' || raw === 'Rares & Builder') {
    return 'Rares';
  }
  if (raw === 'Events & Seasonal') {
    return 'Events & Seasonal';
  }
  if (raw === 'Staff & VIP' || raw === 'Loyalty & VIP' || raw === 'Staff & Community') {
    return 'Staff & VIP';
  }
  return 'Achievements';
}

const DE_BADGE_OVERRIDES: Record<
  string,
  { name: string; description: string; unlockHint: string }
> = {
  badge_admin: {
    name: 'Hotel-Gründer & Admin',
    description: 'Gold-rotes Flügelschild für den offiziellen Hotel-Gründer und Administrator.',
    unlockHint: 'Reserviert für den offiziellen Hotel-Admin (Rank 5).',
  },
  badge_mod: {
    name: 'Sicherheits-Moderator',
    description: 'Poliertes silbernes Polizeischild für Hotel-Moderatoren.',
    unlockHint: 'Wird an offizielle PIXL Hotel Moderatoren (Rank 4+) verliehen.',
  },
  badge_hc: {
    name: 'PIXL Club Mitglied',
    description: 'Offizielles Mitglied im exklusiven PIXL Club (PC)!',
    unlockHint: 'Werde Mitglied im PIXL Club (PC-Tage im Shop oder per Code einlösen).',
  },
  PC2: {
    name: 'PIXL Club Gold-Veteran',
    description: 'Langjähriger VIP-Veteran der exklusiven PIXL Club-Mitgliedschaft!',
    unlockHint: 'Sammle mindestens 30 Tage aktive PIXL Club (PC) Mitgliedschaft.',
  },
  badge_checkin: {
    name: 'Erster Check-In',
    description: 'Offizieller goldener Hotelschlüssel für deinen ersten Besuch im PIXL Hotel.',
    unlockHint: 'Automatisch beim ersten Check-In ins PIXL Hotel freigeschaltet.',
  },
  badge_dragon: {
    name: 'Drachenhüter',
    description: 'Feuriges Drachen-Emblem für Sammler der seltenen Feuerdrachen-Lampe.',
    unlockHint: 'Besitze eine Feuerdrachen-Lampe oder löse den Code DRAGON ein.',
  },
  badge_lido: {
    name: 'Lido Turmspringer',
    description: 'Sonniges Lido-Pool-Abzeichen für mutige Springer vom hohen Sprungturm.',
    unlockHint: 'Springe im Lido Deck vom hohen Sprungbrett ins Wasser.',
  },
  badge_banzai: {
    name: 'Battle Banzai Champion',
    description: 'Leuchtender Arena-Stern für Champions der Battle Banzai Arena.',
    unlockHint: 'Gewinne eine Runde in der Battle Banzai Arena.',
  },
};

function sanitizePixlText(text: string): string {
  return text
    .replace(/Habboween/gi, 'PIXLween')
    .replace(/Habbos/g, 'PIXLs')
    .replace(/Habbo/gi, 'PIXL');
}

export function getLocalizedBadgeMeta(
  badge: BadgeDef,
  lang: LanguageCode
): { name: string; description: string; unlockHint: string } {
  if (lang === 'de') {
    const override = DE_BADGE_OVERRIDES[badge.id];
    return {
      name: sanitizePixlText(badge.nameDe || override?.name || badge.name),
      description: sanitizePixlText(
        badge.descriptionDe ||
          override?.description ||
          `${badge.description} (Offizielles [${badge.code}] Sammler-Badge)`
      ),
      unlockHint: sanitizePixlText(
        badge.unlockHintDe ||
          override?.unlockHint ||
          `So erhältst du es: ${badge.unlockHint}`
      ),
    };
  }
  return {
    name: sanitizePixlText(badge.name),
    description: sanitizePixlText(badge.description),
    unlockHint: sanitizePixlText(badge.unlockHint),
  };
}
