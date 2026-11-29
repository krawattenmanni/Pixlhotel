import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  DoorOpen,
  HelpCircle,
  Megaphone,
  MessageSquare,
  Send,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { habboAudio } from '../../game/habboAudio';
import { t } from '../../game/i18n';
import type {
  AccountRank,
  HelpTicket,
  HelpTicketCategory,
  LanguageCode,
  PlayerProfileRecord,
  RoomChatlogEntry,
  RoomDef,
} from '../../game/types';

interface CallForHelpModalProps {
  currentRoom?: RoomDef;
  lang?: LanguageCode;
  onSubmit: (
    category: HelpTicketCategory,
    message: string,
    roomId?: string,
    roomName?: string
  ) => Promise<{ ok: boolean; message: string }> | { ok: boolean; message: string };
  onClose: () => void;
}

const CATEGORIES: HelpTicketCategory[] = [
  'Bullying/Harassment',
  'Scamming',
  'Technical Bug',
  'Other',
];

export function CallForHelpModal({
  currentRoom,
  lang = 'en',
  onSubmit,
  onClose,
}: CallForHelpModalProps) {
  const [category, setCategory] = useState<HelpTicketCategory>('Bullying/Harassment');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = message.trim();
    if (!clean) return;
    setSubmitting(true);
    try {
      const res = await onSubmit(
        category,
        clean,
        currentRoom?.id,
        currentRoom?.name
      );
      habboAudio.playCoinsPurchase();
      setFeedback(res.message || t(lang, 'cfh_submitted'));
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[78] flex items-center justify-center bg-black/50 p-3"
      data-testid="call-for-help-modal"
    >
      <div className="client-window w-full max-w-md overflow-hidden border border-black bg-[#e2e2e2] text-[#111827] shadow-[0_6px_0_rgba(0,0,0,0.45)]">
        <div
          className="client-window-bar flex items-center justify-between px-3 py-1.5"
          style={{ background: 'linear-gradient(180deg, #b91c1c 0%, #7f1d1d 100%)' }}
        >
          <span className="inline-flex items-center gap-1.5 font-pixel text-[11px] font-bold text-[#fef08a]">
            <HelpCircle className="h-3.5 w-3.5" />
            {t(lang, 'call_for_help_title')}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Call for Help"
            className="client-close-btn"
          >
            <X className="h-3 w-3" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-3.5 space-y-3 text-[11px]">
          <div className="rounded-[2px] border border-[#000000] bg-[#fef2f2] p-2.5 text-[#7f1d1d]">
            <p className="font-bold">
              {lang === 'de'
                ? 'Brauchst du sofortige Hilfe von einem PIXL Moderator oder Admin?'
                : 'Need urgent help from a PIXL Moderator or Admin?'}
            </p>
            {currentRoom && (
              <p className="mt-0.5 text-[10px] font-semibold text-[#991b1b]">
                Room: <strong>{currentRoom.name}</strong>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cfh-category"
              className="block text-[11px] font-bold text-[#111827] mb-1"
            >
              {t(lang, 'cfh_category')}
            </label>
            <select
              id="cfh-category"
              data-testid="cfh-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as HelpTicketCategory)}
              className="w-full rounded-[2px] border border-[#000000] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#111827]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cfh-message"
              className="block text-[11px] font-bold text-[#111827] mb-1"
            >
              {t(lang, 'cfh_message_label')}
            </label>
            <textarea
              id="cfh-message"
              data-testid="cfh-message-input"
              rows={4}
              maxLength={320}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t(lang, 'cfh_message_placeholder')}
              className="w-full rounded-[2px] border border-[#000000] bg-white p-2 text-[11px] font-semibold text-[#111827] focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              data-testid="cfh-feedback"
              className="flex items-center gap-1.5 rounded-[2px] border border-[#14532d] bg-[#dcfce7] px-2.5 py-1.5 text-[11px] font-bold text-[#14532d]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="habbo-btn-silver px-3 py-1 text-[11px] font-bold cursor-pointer"
            >
              {t(lang, 'mypage_cancel')}
            </button>
            <button
              type="submit"
              data-testid="cfh-submit-btn"
              disabled={submitting || !message.trim()}
              className="habbo-btn-green inline-flex items-center gap-1 px-3.5 py-1 text-[11px] font-bold cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3 w-3" />
              {t(lang, 'cfh_submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export type ModToolSubPane =
  | 'room_info'
  | 'chatlog'
  | 'user_info'
  | 'tickets'
  | 'durchsage'
  | null;

interface ModToolModalProps {
  tickets: HelpTicket[];
  currentStaffUsername: string;
  currentStaffRank?: AccountRank;
  currentRoom?: RoomDef;
  usersInRoomCount?: number;
  ownerInRoom?: boolean;
  selectedUsername?: string | null;
  onSelectUsername?: (username: string) => void;
  directory?: PlayerProfileRecord[];
  roomChatlog?: RoomChatlogEntry[];
  lang?: LanguageCode;
  onClaimTicket: (ticketId: string) => void;
  onResolveTicket: (ticketId: string, staffNotes?: string) => void;
  onDeleteTicket?: (ticketId: string) => void;
  onJumpToRoom?: (roomId: string) => void;
  onSendRoomAlert?: (message: string) => void;
  onSendHotelDurchsage?: (message: string, includeRoom?: boolean) => void;
  onKickAllFromRoom?: () => void;
  onLockRoomToDoorbell?: () => void;
  onRenameRoomInappropriate?: () => void;
  onReloadRoom?: () => void;
  onDeleteCurrentRoom?: () => void;
  onOpenHousekeeping?: () => void;
  onSendUserCaution?: (targetUsername: string, message: string) => void;
  onKickSpecificUser?: (targetUsername: string) => void;
  onMuteUser10Min?: (targetUsername: string) => void;
  onBanUserFromModTool?: (
    targetUsername: string,
    duration: '24h' | 'perm',
    reason: string
  ) => void;
  onSummonUserToRoom?: (targetUsername: string) => void;
  onGrantUserRewards?: (
    targetUsername: string,
    kind: 'credits' | 'duckets' | 'pc'
  ) => void;
  onClose: () => void;
}

export function ModToolModal({
  tickets,
  currentStaffUsername,
  currentStaffRank = 5,
  currentRoom,
  usersInRoomCount = 1,
  ownerInRoom = true,
  selectedUsername = null,
  onSelectUsername,
  directory = [],
  roomChatlog = [],
  lang = 'en',
  onClaimTicket,
  onResolveTicket,
  onDeleteTicket,
  onJumpToRoom,
  onSendRoomAlert,
  onSendHotelDurchsage,
  onKickAllFromRoom,
  onLockRoomToDoorbell,
  onRenameRoomInappropriate,
  onReloadRoom,
  onDeleteCurrentRoom,
  onOpenHousekeeping,
  onSendUserCaution,
  onKickSpecificUser,
  onMuteUser10Min,
  onBanUserFromModTool,
  onSummonUserToRoom,
  onGrantUserRewards,
  onClose,
}: ModToolModalProps) {
  const isAdmin = Number(currentStaffRank) >= 5;
  const [activePane, setActivePane] = useState<ModToolSubPane>('tickets');

  // Room Info state
  const [chkKickAll, setChkKickAll] = useState(false);
  const [chkLockDoorbell, setChkLockDoorbell] = useState(false);
  const [chkRenameInappropriate, setChkRenameInappropriate] = useState(false);
  const [roomMessageText, setRoomMessageText] = useState('');
  const [confirmDeleteRoom, setConfirmDeleteRoom] = useState(false);
  const [paneNotice, setPaneNotice] = useState<string | null>(null);

  // User Info state
  const [activeUserTarget, setActiveUserTarget] = useState<string>(
    selectedUsername || directory[0]?.name || currentStaffUsername
  );
  const [userCautionInput, setUserCautionInput] = useState('');
  const [showUserCautionBox, setShowUserCautionBox] = useState(false);
  const [userActionStats, setUserActionStats] = useState<
    Record<string, { cautions: number; bans: number; mutedUntil?: string }>
  >({});

  // Chatlog state
  const [chatlogFilterUser, setChatlogFilterUser] = useState<string | null>(null);

  // Ticket Browser state
  const [ticketFilter, setTicketFilter] = useState<'open' | 'all'>('open');
  const [staffNoteDrafts, setStaffNoteDrafts] = useState<Record<string, string>>({});

  // Admin Durchsage state
  const [durchsageText, setDurchsageText] = useState('');
  const [includeEventRoom, setIncludeEventRoom] = useState(true);

  useEffect(() => {
    if (selectedUsername) {
      setActiveUserTarget(selectedUsername);
    }
  }, [selectedUsername]);

  const openTickets = tickets.filter((tk) => tk.status !== 'resolved');
  const visibleTickets = ticketFilter === 'open' ? openTickets : tickets;

  const targetProfile = directory.find(
    (d) => d.name.toLowerCase() === (activeUserTarget || '').toLowerCase()
  );
  const targetRank: AccountRank = targetProfile?.rank ?? (targetProfile?.isStaff ? 4 : 1);
  const targetIsStaffOrHigher = targetRank >= 4;
  const targetCfhCount = tickets.filter(
    (tk) => tk.senderUsername.toLowerCase() === (activeUserTarget || '').toLowerCase()
  ).length;
  const localStats = userActionStats[(activeUserTarget || '').toLowerCase()] ?? {
    cautions: 0,
    bans: targetProfile?.banned ? 1 : 0,
  };

  const notifyPane = (msg: string) => {
    setPaneNotice(msg);
    setTimeout(() => setPaneNotice((cur) => (cur === msg ? null : cur)), 3200);
  };

  const applyRoomModerationActions = (sendAsCaution: boolean) => {
    habboAudio.playUiClick();
    const actionsTaken: string[] = [];
    if (chkKickAll) {
      onKickAllFromRoom?.();
      actionsTaken.push('Kicked non-staff users');
      setChkKickAll(false);
    }
    if (chkLockDoorbell) {
      onLockRoomToDoorbell?.();
      actionsTaken.push('Locked room to doorbell');
      setChkLockDoorbell(false);
    }
    if (chkRenameInappropriate) {
      onRenameRoomInappropriate?.();
      actionsTaken.push('Renamed room to Inappropriate');
      setChkRenameInappropriate(false);
    }
    if (roomMessageText.trim()) {
      const prefix = sendAsCaution ? '[MOD CAUTION] ' : '[ROOM NOTICE] ';
      onSendRoomAlert?.(`${prefix}${roomMessageText.trim()}`);
      actionsTaken.push(sendAsCaution ? 'Sent Room Caution' : 'Sent Room Message');
      setRoomMessageText('');
    }
    if (actionsTaken.length > 0) {
      notifyPane(actionsTaken.join(' · '));
    }
  };

  const launcherBtnClass =
    'w-full rounded-[2px] border border-[#000000] bg-gradient-to-b from-[#ffffff] to-[#dcdcdc] px-2.5 py-1.5 text-left text-[11px] font-bold text-[#111827] shadow-[inset_0_1px_0_#ffffff] hover:from-[#fef9c3] hover:to-[#fde047] active:translate-y-[1px] cursor-pointer flex items-center justify-between gap-1';

  return (
    <div
      className="pointer-events-none fixed top-11 left-3 z-[76] flex flex-wrap items-start gap-2.5 max-w-[calc(100vw-1.5rem)]"
      data-testid="mod-tool-modal"
    >
      {/* 1. CLASSIC 2008 COMPACT FLOATING LAUNCHER WINDOW (w-[205px]) */}
      <div
        data-testid="mod-tool-launcher"
        className="pointer-events-auto client-window w-[205px] shrink-0 overflow-hidden border border-[#000000] bg-[#e2e2e2] text-[#111827] shadow-[0_5px_0_rgba(0,0,0,0.45)]"
      >
        {/* Role-Separated Beveled Header: Red "Administration" for Rank >= 5, Steel-Blue "Mod Tools" for Rank 4 */}
        <div
          data-testid="mod-tool-launcher-header"
          className="client-window-bar flex items-center justify-between px-2.5 py-1.5"
          style={{
            background: isAdmin
              ? 'linear-gradient(180deg, #b91c1c 0%, #7f1d1d 100%)'
              : 'linear-gradient(180deg, #3a75a8 0%, #1d4e78 100%)',
          }}
        >
          <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] font-bold text-white">
            <Shield className="h-3.5 w-3.5 text-[#fde047]" />
            {isAdmin ? t(lang, 'admin_window_title') : t(lang, 'mod_window_title')}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mod Tool"
            className="client-close-btn"
          >
            <X className="h-3 w-3" />
          </button>
        </div>

        <div className="p-2 space-y-1.5">
          {/* 1. Room tool for this room */}
          <button
            type="button"
            data-testid="mt-btn-room-tool"
            onClick={() => {
              habboAudio.playUiClick();
              setActivePane((prev) => (prev === 'room_info' ? null : 'room_info'));
            }}
            className={`${launcherBtnClass} ${
              activePane === 'room_info' ? 'ring-2 ring-[#2563eb]' : ''
            }`}
          >
            <span className="truncate">{t(lang, 'mt_room_tool')}</span>
            <span>&rsaquo;</span>
          </button>

          {/* 2. Chatlog for this room */}
          <button
            type="button"
            data-testid="mt-btn-room-chatlog"
            onClick={() => {
              habboAudio.playUiClick();
              setChatlogFilterUser(null);
              setActivePane((prev) => (prev === 'chatlog' ? null : 'chatlog'));
            }}
            className={`${launcherBtnClass} ${
              activePane === 'chatlog' ? 'ring-2 ring-[#2563eb]' : ''
            }`}
          >
            <span className="truncate">{t(lang, 'mt_room_chatlog')}</span>
            <span className="font-mono-num text-[9px] text-[#4b5563]">
              ({roomChatlog.length})
            </span>
          </button>

          {/* 3. User info: {selectedUsername || '—'} */}
          <button
            type="button"
            data-testid="mt-btn-user-info"
            onClick={() => {
              habboAudio.playUiClick();
              setActivePane((prev) => (prev === 'user_info' ? null : 'user_info'));
            }}
            className={`${launcherBtnClass} ${
              activePane === 'user_info' ? 'ring-2 ring-[#2563eb]' : ''
            }`}
          >
            <span className="truncate">
              {t(lang, 'mt_user_info', { user: selectedUsername || activeUserTarget || '—' })}
            </span>
            <span>&rsaquo;</span>
          </button>

          {/* 4. Ticket browser ({openTickets.length}) */}
          <button
            type="button"
            data-testid="mt-btn-ticket-browser"
            onClick={() => {
              habboAudio.playUiClick();
              setActivePane((prev) => (prev === 'tickets' ? null : 'tickets'));
            }}
            className={`${launcherBtnClass} ${
              activePane === 'tickets' ? 'ring-2 ring-[#2563eb]' : ''
            }`}
          >
            <span className="truncate">
              {t(lang, 'mt_ticket_browser', { count: openTickets.length })}
            </span>
            <span
              className={`rounded-[2px] border border-black px-1 py-0.2 font-mono-num text-[9px] font-bold ${
                openTickets.length > 0
                  ? 'bg-[#dc2626] text-white'
                  : 'bg-[#e5e7eb] text-[#374151]'
              }`}
            >
              {openTickets.length}
            </span>
          </button>

          {/* 5. ADMIN ONLY (rank >= 5, HIDDEN FOR MODS): Hotel Durchsage (Alert) */}
          {isAdmin && (
            <button
              type="button"
              data-testid="mt-btn-hotel-alert"
              onClick={() => {
                habboAudio.playUiClick();
                setActivePane((prev) => (prev === 'durchsage' ? null : 'durchsage'));
              }}
              className={`w-full rounded-[2px] border border-[#000000] bg-gradient-to-b from-[#fde047] to-[#f59e0b] px-2.5 py-1.5 text-left text-[11px] font-bold text-[#111827] shadow-[inset_0_1px_0_#fef9c3] hover:brightness-105 active:translate-y-[1px] cursor-pointer flex items-center justify-between gap-1 ${
                activePane === 'durchsage' ? 'ring-2 ring-[#b91c1c]' : ''
              }`}
            >
              <span className="inline-flex items-center gap-1 truncate">
                <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#991b1b]" />
                {t(lang, 'mt_hotel_alert_btn')}
              </span>
              <span>&rsaquo;</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. POP-OUT DETAIL SUB-WINDOWS RIGHT ALONGSIDE LAUNCHER */}
      {activePane && (
        <div className="pointer-events-auto client-window w-[360px] sm:w-[410px] max-w-[calc(100vw-1.5rem)] overflow-hidden border border-[#000000] bg-[#e2e2e2] text-[#111827] shadow-[0_6px_0_rgba(0,0,0,0.45)]">
          {/* SUB-WINDOW HEADER */}
          <div
            className="client-window-bar flex items-center justify-between px-3 py-1.5"
            style={{
              background:
                activePane === 'durchsage' || isAdmin
                  ? 'linear-gradient(180deg, #b91c1c 0%, #7f1d1d 100%)'
                  : 'linear-gradient(180deg, #3a75a8 0%, #1d4e78 100%)',
            }}
          >
            <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] font-bold text-white">
              {activePane === 'room_info' && t(lang, 'mt_room_info_title')}
              {activePane === 'chatlog' && t(lang, 'mt_chatlog_title')}
              {activePane === 'user_info' && t(lang, 'mt_user_info_title')}
              {activePane === 'tickets' && t(lang, 'mt_ticket_browser_title')}
              {activePane === 'durchsage' && t(lang, 'mt_durchsage_title')}
            </span>
            <button
              type="button"
              onClick={() => setActivePane(null)}
              aria-label="Close detail pane"
              className="client-close-btn"
            >
              <X className="h-3 w-3" />
            </button>
          </div>

          {paneNotice && (
            <div
              role="status"
              data-testid="mt-pane-notice"
              className="border-b border-[#000000] bg-[#dcfce7] px-3 py-1.5 text-[11px] font-bold text-[#14532d]"
            >
              ✓ {paneNotice}
            </div>
          )}

          {/* A. ROOM INFO WINDOW */}
          {activePane === 'room_info' && (
            <div className="p-3 space-y-2.5 text-[11px]" data-testid="mt-pane-room-info">
              <div className="flex items-start justify-between gap-2 rounded-[2px] border border-[#000000] bg-white p-2.5">
                <div className="space-y-0.5 text-[11px]">
                  <p>
                    <span className="font-bold text-[#4b5563]">Room name:</span>{' '}
                    <strong className="text-[#111827]" data-testid="mt-room-name">
                      {currentRoom?.name ?? 'Welcome Lounge'}
                    </strong>
                  </p>
                  <p>
                    <span className="font-bold text-[#4b5563]">Room owner:</span>{' '}
                    <strong>{currentRoom?.owner ?? 'PIXL'}</strong>
                  </p>
                  <p>
                    <span className="font-bold text-[#4b5563]">Users in room:</span>{' '}
                    <strong className="font-mono-num">{usersInRoomCount}</strong>
                  </p>
                  <p>
                    <span className="font-bold text-[#4b5563]">Owner in room:</span>{' '}
                    <strong>{ownerInRoom ? 'Yes' : 'No'}</strong>
                  </p>
                  <p>
                    <span className="font-bold text-[#4b5563]">Has event:</span>{' '}
                    <strong>No</strong>
                  </p>
                </div>

                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActivePane('chatlog')}
                    className="habbo-btn-silver px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                  >
                    Chatlog
                  </button>
                  {onOpenHousekeeping && (
                    <button
                      type="button"
                      data-testid="mt-edit-in-hk-btn"
                      onClick={onOpenHousekeeping}
                      className="habbo-btn-blue px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                    >
                      {t(lang, 'mt_edit_in_hk')}
                    </button>
                  )}
                </div>
              </div>

              {/* Essential Moderation Checkboxes (Mods & Admins) */}
              <div className="space-y-1.5 rounded-[2px] border border-[#000000] bg-white p-2.5">
                <label className="flex items-center gap-2 text-[11px] font-bold text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="mt-chk-kick-all"
                    checked={chkKickAll}
                    onChange={(e) => setChkKickAll(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#1d4e78]"
                  />
                  <span>{t(lang, 'mt_kick_all_room')}</span>
                </label>
                <label className="flex items-center gap-2 text-[11px] font-bold text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="mt-chk-lock-doorbell"
                    checked={chkLockDoorbell}
                    onChange={(e) => setChkLockDoorbell(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#1d4e78]"
                  />
                  <span>{t(lang, 'mt_lock_doorbell')}</span>
                </label>
                <label className="flex items-center gap-2 text-[11px] font-bold text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="mt-chk-rename-inappropriate"
                    checked={chkRenameInappropriate}
                    onChange={(e) => setChkRenameInappropriate(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#1d4e78]"
                  />
                  <span>{t(lang, 'mt_rename_inappropriate')}</span>
                </label>
              </div>

              {/* Room Caution / Message Box */}
              <div className="space-y-1.5">
                <select
                  aria-label="Message templates"
                  data-testid="mt-room-template-select"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setRoomMessageText(e.target.value);
                  }}
                  className="w-full rounded-[2px] border border-[#000000] bg-white px-2 py-1 text-[11px] font-bold text-[#111827]"
                >
                  <option value="">{t(lang, 'mt_select_template')}</option>
                  <option value={t(lang, 'mt_tpl_respectful')}>
                    Be respectful — {t(lang, 'mt_tpl_respectful')}
                  </option>
                  <option value={t(lang, 'mt_tpl_spam')}>
                    Stop spamming — {t(lang, 'mt_tpl_spam')}
                  </option>
                  <option value={t(lang, 'mt_tpl_pixlway')}>
                    Follow the PIXL Way — {t(lang, 'mt_tpl_pixlway')}
                  </option>
                </select>

                <textarea
                  rows={2}
                  data-testid="mt-room-caution-input"
                  value={roomMessageText}
                  onChange={(e) => setRoomMessageText(e.target.value)}
                  placeholder="Enter room caution or moderation notice..."
                  className="w-full rounded-[2px] border border-[#000000] bg-white p-2 text-[11px] font-semibold text-[#111827] focus:outline-none"
                />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="mt-send-caution-btn"
                    onClick={() => applyRoomModerationActions(true)}
                    className="habbo-btn-orange flex-1 py-1 text-[11px] font-bold cursor-pointer"
                  >
                    {t(lang, 'mt_send_caution')}
                  </button>
                  <button
                    type="button"
                    data-testid="mt-send-message-btn"
                    onClick={() => applyRoomModerationActions(false)}
                    className="habbo-btn-blue flex-1 py-1 text-[11px] font-bold cursor-pointer"
                  >
                    {t(lang, 'mt_send_message')}
                  </button>
                </div>
              </div>

              {/* Admin-Only Extra Controls (rank >= 5 ONLY — hidden for Mods) */}
              {isAdmin && (
                <div
                  data-testid="mt-room-admin-only-controls"
                  className="flex items-center justify-between gap-2 border-t border-[#9ca3af] pt-2"
                >
                  <button
                    type="button"
                    data-testid="mt-reload-room-btn"
                    onClick={() => {
                      habboAudio.playUiClick();
                      onReloadRoom?.();
                      notifyPane('Room reloaded.');
                    }}
                    className="habbo-btn-silver flex-1 py-1 text-[11px] font-bold cursor-pointer"
                  >
                    {t(lang, 'mt_reload_room')}
                  </button>
                  {onDeleteCurrentRoom && (
                    <button
                      type="button"
                      data-testid="mt-delete-room-btn"
                      onClick={() => {
                        habboAudio.playUiClick();
                        if (!confirmDeleteRoom) {
                          setConfirmDeleteRoom(true);
                          return;
                        }
                        setConfirmDeleteRoom(false);
                        onDeleteCurrentRoom();
                      }}
                      className="habbo-btn-red flex-1 py-1 text-[11px] font-bold cursor-pointer"
                    >
                      {confirmDeleteRoom ? t(lang, 'confirm_prompt') : t(lang, 'mt_delete_room')}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* B. USER INFO WINDOW (STRICT PERMISSION SPLIT: MOD vs ADMIN) */}
          {activePane === 'user_info' && (
            <div className="p-3 space-y-2.5 text-[11px]" data-testid="mt-pane-user-info">
              <div className="flex items-center gap-2">
                <label htmlFor="mt-user-select" className="text-[10px] font-bold text-[#4b5563]">
                  Citizen:
                </label>
                <select
                  id="mt-user-select"
                  data-testid="mt-user-select"
                  value={activeUserTarget}
                  onChange={(e) => {
                    setActiveUserTarget(e.target.value);
                    onSelectUsername?.(e.target.value);
                  }}
                  className="flex-1 rounded-[2px] border border-[#000000] bg-white px-2 py-1 text-[11px] font-bold text-[#111827]"
                >
                  {directory.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.roleBadge || 'USER'})
                    </option>
                  ))}
                  {!directory.some(
                    (d) => d.name.toLowerCase() === (activeUserTarget || '').toLowerCase()
                  ) &&
                    activeUserTarget && (
                      <option value={activeUserTarget}>{activeUserTarget}</option>
                    )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-[2px] border border-[#000000] bg-white p-2.5 text-[11px]">
                <p>
                  <span className="font-bold text-[#4b5563]">Username:</span>{' '}
                  <strong data-testid="mt-userinfo-username">{activeUserTarget}</strong>
                </p>
                <p>
                  <span className="font-bold text-[#4b5563]">Rank:</span>{' '}
                  <strong className="font-mono-num">
                    {targetRank} ({targetProfile?.roleLabel || 'PIXL Citizen'})
                  </strong>
                </p>
                <p>
                  <span className="font-bold text-[#4b5563]">CFHs (Tickets):</span>{' '}
                  <strong className="font-mono-num">{targetCfhCount}</strong>
                </p>
                <p>
                  <span className="font-bold text-[#4b5563]">Cautions:</span>{' '}
                  <strong className="font-mono-num">{localStats.cautions}</strong>
                </p>
                <p>
                  <span className="font-bold text-[#4b5563]">Bans:</span>{' '}
                  <strong className="font-mono-num">{localStats.bans}</strong>
                </p>
                <p>
                  <span className="font-bold text-[#4b5563]">Online?:</span>{' '}
                  <strong className={targetProfile?.online !== false ? 'text-[#15803d]' : 'text-[#64748b]'}>
                    {targetProfile?.online !== false ? 'Yes' : 'No'}
                  </strong>
                </p>
                <p>
                  <span className="font-bold text-[#4b5563]">Registered:</span>{' '}
                  <strong>2026</strong>
                </p>
                <p>
                  <span className="font-bold text-[#4b5563]">Last Login:</span>{' '}
                  <strong>Today</strong>
                </p>
              </div>

              {/* Essential Moderator Actions (rank >= 4 — Mods & Admins) */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#4b5563]">
                  Moderation Actions (Rank 4+)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="mt-user-chatlog-btn"
                    onClick={() => {
                      habboAudio.playUiClick();
                      setChatlogFilterUser(activeUserTarget);
                      setActivePane('chatlog');
                    }}
                    className="habbo-btn-silver py-1 text-[10px] font-bold cursor-pointer"
                  >
                    {t(lang, 'mt_room_chatlog_btn')}
                  </button>
                  <button
                    type="button"
                    data-testid="mt-user-caution-btn"
                    onClick={() => {
                      habboAudio.playUiClick();
                      setShowUserCautionBox((v) => !v);
                    }}
                    className="habbo-btn-blue py-1 text-[10px] font-bold cursor-pointer"
                  >
                    {t(lang, 'mt_send_user_caution')}
                  </button>
                  <button
                    type="button"
                    data-testid="mt-user-kick-btn"
                    onClick={() => {
                      habboAudio.playFurniPickup();
                      onKickSpecificUser?.(activeUserTarget);
                      notifyPane(`Kicked ${activeUserTarget} from room.`);
                    }}
                    className="habbo-btn-orange py-1 text-[10px] font-bold cursor-pointer"
                  >
                    {t(lang, 'mt_kick_from_room')}
                  </button>
                  <button
                    type="button"
                    data-testid="mt-user-mute-btn"
                    onClick={() => {
                      habboAudio.playUiClick();
                      onMuteUser10Min?.(activeUserTarget);
                      notifyPane(`Muted ${activeUserTarget} for 10 minutes.`);
                    }}
                    className="habbo-btn-silver py-1 text-[10px] font-bold cursor-pointer"
                  >
                    {t(lang, 'mt_mute_10m')}
                  </button>
                </div>

                {showUserCautionBox && (
                  <div className="flex items-center gap-1 rounded-[2px] border border-[#000000] bg-white p-1.5">
                    <input
                      type="text"
                      data-testid="mt-user-caution-input"
                      value={userCautionInput}
                      onChange={(e) => setUserCautionInput(e.target.value)}
                      placeholder={`Caution message to ${activeUserTarget}...`}
                      className="flex-1 rounded-[2px] border border-[#000000] px-2 py-1 text-[11px] font-semibold"
                    />
                    <button
                      type="button"
                      data-testid="mt-user-caution-send-btn"
                      onClick={() => {
                        if (!userCautionInput.trim()) return;
                        habboAudio.playCoinsPurchase();
                        onSendUserCaution?.(activeUserTarget, userCautionInput.trim());
                        setUserActionStats((prev) => {
                          const k = activeUserTarget.toLowerCase();
                          const cur = prev[k] ?? { cautions: 0, bans: 0 };
                          return { ...prev, [k]: { ...cur, cautions: cur.cautions + 1 } };
                        });
                        setUserCautionInput('');
                        setShowUserCautionBox(false);
                        notifyPane(`Sent caution to ${activeUserTarget}.`);
                      }}
                      className="habbo-btn-green px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                    >
                      Send
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  data-testid="mt-user-tempban-btn"
                  disabled={!isAdmin && targetIsStaffOrHigher}
                  title={
                    !isAdmin && targetIsStaffOrHigher
                      ? 'Moderators cannot ban other Moderators or Admins'
                      : 'Apply 24-hour temporary ban'
                  }
                  onClick={() => {
                    if (!isAdmin && targetIsStaffOrHigher) return;
                    habboAudio.playError();
                    onBanUserFromModTool?.(
                      activeUserTarget,
                      '24h',
                      '24h Temporary Ban (Mod-Tool)'
                    );
                    setUserActionStats((prev) => {
                      const k = activeUserTarget.toLowerCase();
                      const cur = prev[k] ?? { cautions: 0, bans: 0 };
                      return { ...prev, [k]: { ...cur, bans: cur.bans + 1 } };
                    });
                    notifyPane(`Temp-banned ${activeUserTarget} (24h).`);
                  }}
                  className="habbo-btn-red w-full py-1 text-[10px] font-bold cursor-pointer disabled:opacity-45"
                >
                  {t(lang, 'mt_temp_ban_24h')}
                </button>
              </div>

              {/* Admin-Only Extra Actions (rank >= 5 ONLY — hidden for Mods) */}
              {isAdmin && (
                <div
                  data-testid="mt-user-admin-only-controls"
                  className="space-y-1.5 border-t border-[#9ca3af] pt-2"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#991b1b]">
                    Admin Director Actions (Rank 5 Only)
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      data-testid="mt-user-summon-btn"
                      onClick={() => {
                        habboAudio.playEnterHotel();
                        onSummonUserToRoom?.(activeUserTarget);
                        notifyPane(`Summoned ${activeUserTarget} to ${currentRoom?.name ?? 'room'}.`);
                      }}
                      className="habbo-btn-blue py-1 text-[10px] font-bold cursor-pointer"
                    >
                      {t(lang, 'mt_summon_to_room')}
                    </button>
                    <button
                      type="button"
                      data-testid="mt-user-permban-btn"
                      disabled={
                        activeUserTarget.toLowerCase() === currentStaffUsername.toLowerCase()
                      }
                      onClick={() => {
                        habboAudio.playError();
                        onBanUserFromModTool?.(
                          activeUserTarget,
                          'perm',
                          'Permanent Hotel Ban (Administration)'
                        );
                        setUserActionStats((prev) => {
                          const k = activeUserTarget.toLowerCase();
                          const cur = prev[k] ?? { cautions: 0, bans: 0 };
                          return { ...prev, [k]: { ...cur, bans: cur.bans + 1 } };
                        });
                        notifyPane(`Permanently banned ${activeUserTarget}.`);
                      }}
                      className="habbo-btn-red py-1 text-[10px] font-bold cursor-pointer disabled:opacity-45"
                    >
                      {t(lang, 'mt_perm_ban')}
                    </button>
                  </div>

                  {/* Quick Inline Grant (+500 Credits, +500 Duckets, +30 PC Days) */}
                  <div className="rounded-[2px] border border-[#000000] bg-[#fffbeb] p-2 space-y-1">
                    <p className="text-[10px] font-bold text-[#92400e]">
                      {t(lang, 'mt_grant_rewards')}
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        data-testid="mt-user-grant-credits"
                        onClick={() => {
                          habboAudio.playCoinsPurchase();
                          onGrantUserRewards?.(activeUserTarget, 'credits');
                          notifyPane(`Granted +500 Credits to ${activeUserTarget}!`);
                        }}
                        className="habbo-btn-gold py-1 text-[10px] font-bold cursor-pointer"
                      >
                        +500 Credits
                      </button>
                      <button
                        type="button"
                        data-testid="mt-user-grant-duckets"
                        onClick={() => {
                          habboAudio.playCoinsPurchase();
                          onGrantUserRewards?.(activeUserTarget, 'duckets');
                          notifyPane(`Granted +500 Duckets to ${activeUserTarget}!`);
                        }}
                        className="habbo-btn-blue py-1 text-[10px] font-bold cursor-pointer"
                      >
                        +500 Duckets
                      </button>
                      <button
                        type="button"
                        data-testid="mt-user-grant-pc"
                        onClick={() => {
                          habboAudio.playCoinsPurchase();
                          onGrantUserRewards?.(activeUserTarget, 'pc');
                          notifyPane(`Granted +30 PC Days to ${activeUserTarget}!`);
                        }}
                        className="habbo-btn-green py-1 text-[10px] font-bold cursor-pointer"
                      >
                        +30 PC Days
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* C. CHATLOG FOR THIS ROOM WINDOW */}
          {activePane === 'chatlog' && (
            <div className="p-3 space-y-2 text-[11px]" data-testid="mt-pane-chatlog">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#111827]">
                  Room: {currentRoom?.name ?? 'Welcome Lounge'}
                </span>
                {chatlogFilterUser && (
                  <button
                    type="button"
                    onClick={() => setChatlogFilterUser(null)}
                    className="rounded-[2px] border border-[#000000] bg-[#fef08a] px-2 py-0.5 text-[10px] font-bold text-[#111827] cursor-pointer"
                  >
                    Filter: {chatlogFilterUser} ×
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto rounded-[2px] border border-[#000000] bg-white p-2 font-mono text-[11px] space-y-1">
                {roomChatlog.length === 0 ? (
                  <p className="py-6 text-center font-sans text-[11px] font-bold text-[#6b7280]">
                    No chat messages recorded in this room yet.
                  </p>
                ) : (
                  roomChatlog
                    .filter((entry) =>
                      chatlogFilterUser
                        ? entry.username.toLowerCase() === chatlogFilterUser.toLowerCase()
                        : true
                    )
                    .map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start gap-1.5 border-b border-[#f1f5f9] pb-1 last:border-b-0"
                      >
                        <span className="text-[10px] text-[#64748b] shrink-0">
                          [{entry.timestamp}]
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveUserTarget(entry.username);
                            onSelectUsername?.(entry.username);
                            setActivePane('user_info');
                          }}
                          className="font-bold text-[#1d4e78] hover:underline cursor-pointer shrink-0"
                        >
                          {entry.username}:
                        </button>
                        <span className="text-[#111827] break-words">{entry.text}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {/* D. TICKET BROWSER WINDOW */}
          {activePane === 'tickets' && (
            <div className="p-3 space-y-2.5 text-[11px]" data-testid="mt-pane-tickets">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTicketFilter('open')}
                    className={`rounded-[2px] border border-[#000000] px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                      ticketFilter === 'open'
                        ? 'bg-[#dc2626] text-white'
                        : 'bg-white text-[#111827]'
                    }`}
                  >
                    Open ({openTickets.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketFilter('all')}
                    className={`rounded-[2px] border border-[#000000] px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                      ticketFilter === 'all'
                        ? 'bg-[#1d4e78] text-white'
                        : 'bg-white text-[#111827]'
                    }`}
                  >
                    All ({tickets.length})
                  </button>
                </div>
                <span className="text-[10px] font-bold text-[#4b5563]">
                  Staff: {currentStaffUsername}
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-0.5">
                {visibleTickets.length === 0 ? (
                  <div className="rounded-[2px] border border-[#000000] bg-white p-5 text-center text-[11px] font-bold text-[#6b7280]">
                    {t(lang, 'mod_tool_empty')}
                  </div>
                ) : (
                  visibleTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      data-testid={`mod-ticket-${ticket.id}`}
                      className="rounded-[2px] border border-[#000000] bg-white p-2.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-[2px] border border-[#000000] px-1.5 py-0.5 font-pixel text-[8px] uppercase ${
                              ticket.status === 'open'
                                ? 'bg-[#dc2626] text-white'
                                : ticket.status === 'claimed'
                                ? 'bg-[#f59e0b] text-[#111827]'
                                : 'bg-[#16a34a] text-white'
                            }`}
                          >
                            {ticket.status}
                          </span>
                          <span className="rounded-[2px] border border-[#000000] bg-[#f1f5f9] px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-[#1e293b]">
                            {ticket.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveUserTarget(ticket.senderUsername);
                              onSelectUsername?.(ticket.senderUsername);
                              setActivePane('user_info');
                            }}
                            className="font-bold text-[#111827] hover:underline cursor-pointer"
                          >
                            {ticket.senderUsername}
                          </button>
                        </div>
                        <span className="text-[9px] text-[#6b7280]">
                          {new Date(ticket.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <p className="rounded-[2px] border border-[#e5e7eb] bg-[#f8fafc] p-2 text-[11px] font-semibold text-[#1f2937]">
                        {ticket.message}
                      </p>

                      {ticket.roomName && (
                        <p className="text-[10px] font-bold text-[#1d4e78]">
                          Room: {ticket.roomName}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                        <input
                          type="text"
                          value={staffNoteDrafts[ticket.id] ?? ticket.staffNotes ?? ''}
                          onChange={(e) =>
                            setStaffNoteDrafts((prev) => ({
                              ...prev,
                              [ticket.id]: e.target.value,
                            }))
                          }
                          placeholder="Reply / caution or resolution note..."
                          className="min-w-0 flex-1 rounded-[2px] border border-[#9ca3af] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#111827]"
                        />

                        <div className="flex flex-wrap items-center gap-1">
                          {ticket.roomId && onJumpToRoom && (
                            <button
                              type="button"
                              data-testid={`mod-ticket-goto-${ticket.id}`}
                              onClick={() => {
                                habboAudio.playUiClick();
                                onJumpToRoom(ticket.roomId!);
                              }}
                              className="habbo-btn-blue inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                            >
                              <DoorOpen className="h-3 w-3" />
                              {t(lang, 'mod_tool_goto_room')}
                            </button>
                          )}

                          {ticket.status === 'open' && (
                            <button
                              type="button"
                              data-testid={`mod-ticket-claim-${ticket.id}`}
                              onClick={() => {
                                habboAudio.playUiClick();
                                onClaimTicket(ticket.id);
                              }}
                              className="habbo-btn-orange inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                            >
                              <UserCheck className="h-3 w-3" />
                              {t(lang, 'mod_tool_claim')}
                            </button>
                          )}

                          <button
                            type="button"
                            data-testid={`mod-ticket-caution-${ticket.id}`}
                            onClick={() => {
                              const replyText =
                                (staffNoteDrafts[ticket.id] || '').trim() ||
                                'Your Help Ticket was reviewed by PIXL Staff.';
                              habboAudio.playCoinsPurchase();
                              onSendUserCaution?.(ticket.senderUsername, replyText);
                              notifyPane(`Sent reply/caution to ${ticket.senderUsername}.`);
                            }}
                            className="habbo-btn-silver inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                          >
                            <MessageSquare className="h-3 w-3" />
                            {t(lang, 'mt_reply_caution')}
                          </button>

                          {ticket.status !== 'resolved' && (
                            <button
                              type="button"
                              data-testid={`mod-ticket-resolve-${ticket.id}`}
                              onClick={() => {
                                habboAudio.playCoinsPurchase();
                                onResolveTicket(ticket.id, staffNoteDrafts[ticket.id]);
                              }}
                              className="habbo-btn-green inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              {t(lang, 'mod_tool_resolve')}
                            </button>
                          )}

                          {isAdmin && onDeleteTicket && (
                            <button
                              type="button"
                              data-testid={`mod-ticket-delete-${ticket.id}`}
                              onClick={() => {
                                habboAudio.playUiClick();
                                onDeleteTicket(ticket.id);
                              }}
                              className="habbo-btn-red inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-bold cursor-pointer"
                              title="Delete Ticket (Admin Only)"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* E. HOTEL DURCHSAGE WINDOW (ADMIN ONLY rank >= 5) */}
          {activePane === 'durchsage' && isAdmin && (
            <form
              data-testid="mt-pane-durchsage"
              onSubmit={(e) => {
                e.preventDefault();
                if (!durchsageText.trim()) return;
                habboAudio.playCoinsPurchase();
                if (onSendHotelDurchsage) {
                  onSendHotelDurchsage(durchsageText.trim(), includeEventRoom);
                } else {
                  onSendRoomAlert?.(durchsageText.trim());
                }
                setDurchsageText('');
                notifyPane('Hotel-wide Durchsage broadcast sent!');
              }}
              className="p-3.5 space-y-3 text-[11px]"
            >
              <div className="flex items-start gap-2 rounded-[2px] border border-[#000000] bg-[#fffbeb] p-2.5 text-[#92400e]">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#d97706] mt-0.5" />
                <div>
                  <p className="font-bold text-[#78350f]">
                    {t(lang, 'mt_durchsage_title')} (:ha / :durchsage)
                  </p>
                  <p className="text-[10px]">
                    Broadcasts a live pop-up alert to every connected player across all rooms.
                  </p>
                </div>
              </div>

              <div>
                <textarea
                  rows={3}
                  maxLength={240}
                  required
                  data-testid="mt-durchsage-textarea"
                  value={durchsageText}
                  onChange={(e) => setDurchsageText(e.target.value)}
                  placeholder="Write your hotel-wide announcement for all PIXL citizens..."
                  className="w-full rounded-[2px] border border-[#000000] bg-white p-2 text-[11px] font-semibold text-[#111827] focus:outline-none"
                />
              </div>

              {currentRoom && (
                <label className="flex items-center gap-2 rounded-[2px] border border-[#000000] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="mt-durchsage-include-room"
                    checked={includeEventRoom}
                    onChange={(e) => setIncludeEventRoom(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#16a34a]"
                  />
                  <span>
                    {t(lang, 'mt_include_event_room')} ({currentRoom.name})
                  </span>
                </label>
              )}

              <button
                type="submit"
                data-testid="mt-durchsage-send-btn"
                disabled={!durchsageText.trim()}
                className="habbo-btn-green w-full py-1.5 font-pixel text-[11px] font-bold cursor-pointer disabled:opacity-50"
              >
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {t(lang, 'mt_send_durchsage')}
                </span>
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
