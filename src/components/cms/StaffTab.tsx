import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { CustomBadgeDef, PlayerState, StaffMember, UserAccount } from '../../game/types';
import { BadgeInfoModal } from '../BadgeInfoModal';
import { IconEnterRoom, PixlHomeIcon } from '../PixelCmsIcons';
import { PixelAvatarCanvas, PixelBadge, PixelBadgeSprite } from '../PixelSpriteCanvas';

interface StaffTabProps {
  staff: StaffMember[];
  currentPlayer?: PlayerState | null;
  accounts?: UserAccount[];
  customBadges?: CustomBadgeDef[];
  onFollowStaff: (roomId: string) => void;
  onViewMyPage?: (username: string) => void;
}

const DEPARTMENTS: {
  key: StaffMember['department'];
  title: string;
  cbbClass: string;
}[] = [
  { key: 'Hotel Managers', title: 'Hotel Management [ADM]', cbbClass: 'cbb darkred' },
  { key: 'Moderators', title: 'Moderators [MOD]', cbbClass: 'cbb blue' },
  { key: 'Event Team', title: 'Event Team [EVT]', cbbClass: 'cbb orange' },
];

export function StaffTab({
  staff,
  currentPlayer = null,
  accounts = [],
  customBadges = [],
  onFollowStaff,
  onViewMyPage,
}: StaffTabProps) {
  const [inspectBadgeId, setInspectBadgeId] = useState<string | null>(null);

  return (
    <div className="space-y-3.5" data-testid="staff-page">
      <section className="cbb blue">
        <h2 className="title">Official PIXL Hotel Staff Team</h2>
        <div className="p-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center bg-[#f4f8fc]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#000000] bg-white shrink-0">
              <PixelBadgeSprite badgeId="badge_admin" unlocked size={36} customBadges={customBadges} />
            </div>
            <div>
              <h1 className="text-[14px] font-bold text-[#111827] flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#1d4e78]" />
                Meet the PIXL Staff Team
              </h1>
              <p className="text-[11px] text-[#475569]">
                Official Hotel Management [ADM], Safety Moderators [MOD], and Event Team [EVT] — click any badge to inspect, visit their room, or view their PIXL Home.
              </p>
            </div>
          </div>
        </div>
      </section>

      {DEPARTMENTS.map((dept) => {
        const members = staff.filter((m) => m.department === dept.key);

        return (
          <section key={dept.key} className={dept.cbbClass} data-testid={`staff-section-${dept.key}`}>
            <h2 className="title flex items-center justify-between">
              <span>{dept.title}</span>
              <span className="font-mono-num text-[10px] text-white/95">{members.length} members</span>
            </h2>
            {members.length === 0 ? (
              <div className="p-5 bg-white text-center text-[11px] font-bold text-[#64748b]">
                No staff members currently assigned to {dept.title}.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2 bg-white">
                {members.map((member) => {
                  const isCurrentUser =
                    Boolean(currentPlayer) &&
                    currentPlayer!.username.trim().toLowerCase() === member.name.trim().toLowerCase();
                  const liveAccount = accounts.find(
                    (a) => a.username.trim().toLowerCase() === member.name.trim().toLowerCase()
                  );

                  const rawEquipped =
                    isCurrentUser && Array.isArray(currentPlayer?.equippedBadges)
                      ? currentPlayer!.equippedBadges!
                      : liveAccount && Array.isArray(liveAccount.playerState?.equippedBadges)
                      ? liveAccount.playerState.equippedBadges!
                      : liveAccount && Array.isArray(liveAccount.equippedBadges)
                      ? liveAccount.equippedBadges!
                      : Array.isArray(member.equippedBadges)
                      ? member.equippedBadges
                      : [];

                  const displayedBadges = rawEquipped.filter(Boolean).slice(0, 5);
                  const memberLook =
                    isCurrentUser && currentPlayer ? currentPlayer.look : liveAccount?.playerState?.look ?? member.look;
                  const memberMotto =
                    isCurrentUser && currentPlayer ? currentPlayer.motto : liveAccount?.playerState?.motto ?? member.motto;

                  return (
                    <div
                      key={member.id}
                      data-testid={`staff-card-${member.name}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[2px] border border-[#000000] bg-[#f8fafc] p-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-24 w-20 items-end justify-center rounded-[2px] border border-[#000000] bg-gradient-to-b from-[#6ec2f7] via-[#bae6fd] to-[#e6dcc6] pb-1 shrink-0">
                          <PixelAvatarCanvas look={memberLook} dir={0} pose="stand" scale={1} />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="text-[13px] font-bold text-[#111827] truncate">
                              {member.name}
                            </h3>
                            <PixelBadge code={member.badgeCode} label={member.badgeLabel} />
                          </div>
                          <p className="text-[11px] font-bold text-[#1d4e78]">{member.role}</p>
                          <p className="text-[10px] italic text-[#475569] truncate">
                            &ldquo;{memberMotto}&rdquo;
                          </p>
                          {displayedBadges.length > 0 && (
                            <div
                              className="flex flex-wrap items-center gap-1 pt-0.5"
                              data-testid={`staff-badges-${member.name}`}
                            >
                              {displayedBadges.map((bId: string) => (
                                <button
                                  key={bId}
                                  type="button"
                                  data-testid={`staff-badge-${member.name}-${bId}`}
                                  onClick={() => setInspectBadgeId(bId)}
                                  title="Click to inspect badge"
                                  className="rounded-[2px] border border-[#cbd5e1] bg-white p-0.5 hover:border-[#000000] cursor-pointer"
                                >
                                  <PixelBadgeSprite
                                    badgeId={bId}
                                    unlocked
                                    size={24}
                                    customBadges={customBadges}
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 text-[10px] font-bold pt-0.5">
                            <span
                              className={`inline-block h-2 w-2 rounded-[1px] border ${
                                member.online
                                  ? 'bg-[#22c55e] border-[#14532d]'
                                  : 'bg-[#ef4444] border-[#7f1d1d]'
                              }`}
                            />
                            <span className={member.online ? 'text-[#15803d]' : 'text-[#b91c1c]'}>
                              {member.online ? 'Online in Hotel' : 'Offline'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end gap-1.5 shrink-0">
                        {member.online && (
                          <button
                            type="button"
                            data-testid={`staff-visit-${member.name}`}
                            onClick={() => onFollowStaff(member.roomId)}
                            className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold whitespace-nowrap cursor-pointer"
                          >
                            <IconEnterRoom />
                            <span>Visit</span>
                          </button>
                        )}
                        {onViewMyPage && (
                          <button
                            type="button"
                            data-testid={`staff-mypage-${member.name}`}
                            onClick={() => onViewMyPage(member.name)}
                            className="habbo-btn-blue inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold whitespace-nowrap cursor-pointer"
                          >
                            <PixlHomeIcon />
                            <span>My Page &raquo;</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      <BadgeInfoModal
        badgeId={inspectBadgeId}
        unlocked
        customBadges={customBadges}
        onClose={() => setInspectBadgeId(null)}
      />
    </div>
  );
}
