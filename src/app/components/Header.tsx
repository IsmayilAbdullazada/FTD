import { createPortal } from 'react-dom';
import { CLINIC_NAME } from '@/shared/lib/siteContent';
import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Shield,
  MessageSquare,
  BookOpen,
  Bell,
  Phone,
  ChevronDown,
  Check,
  Stethoscope,
  CalendarDays,
  Sun,
  Moon,
  Plus,
  X,
  LogOut,
  KeyRound,
  Settings,
} from 'lucide-react';
import { useTheme } from '@/app/providers/ThemeProvider';
import { ChangePasswordModal } from '@/features/auth/components/ChangePasswordModal';
import { useDialogFocus } from '@/shared/hooks/useDialogFocus';
import { CurrentUser, DirectMessage, PersonaOption } from '@/types';
import { FontSizeSelector } from '../../features/accessibility/components/FontSizeSelector';
import type { FontSize } from '../../features/accessibility/hooks/useFontSize';
import { useMobileNavigationHeight } from '../hooks/useMobileNavigationHeight';

interface HeaderProps {
  currentUser: CurrentUser;
  allPersonas: PersonaOption[];
  fontSize: FontSize;
  onFontSizeChange: (size: FontSize) => void;
  onSwitchPersona: (userId: string) => void;
  onSignOut?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingTriageCount: number;
  notifications: DirectMessage[];
  onOpenNotifications: () => void;
  onOpenNotificationPreferences?: () => void;
  onOpenMyPosts?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  allPersonas,
  onSwitchPersona,
  onSignOut,
  activeTab,
  setActiveTab,
  pendingTriageCount,
  notifications,
  onOpenNotifications,
  onOpenNotificationPreferences,
  onOpenMyPosts,
  fontSize,
  onFontSizeChange,
}) => {
  const { theme, toggleTheme } = useTheme();
  const isClinician = currentUser.role === 'CLINICIAN_MODERATOR';
  const isAdmin = currentUser.role === 'SYSTEM_ADMIN';

  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const [showCallMenu, setShowCallMenu] = useState(false);
  const accountDialogId = useId();
  const mobileReviewCountId = useId();
  const accountMenuRef = useRef<HTMLButtonElement>(null);
  const mobileNavigationRef = useMobileNavigationHeight();
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const callDialogRef = useDialogFocus(showCallMenu, () =>
    setShowCallMenu(false),
  );
  const accountDialogRef = useDialogFocus(showPersonaMenu, () =>
    setShowPersonaMenu(false),
  );
  useEffect(() => {
    if (!showPersonaMenu) return;
    // Dialog background is inert; observe outside pointer input at the document.
    const dismissOutside = (event: PointerEvent) => {
      if (!accountDialogRef.current?.contains(event.target as Node)) {
        event.preventDefault();
        setShowPersonaMenu(false);
      }
    };
    document.addEventListener('pointerdown', dismissOutside, true);
    return () =>
      document.removeEventListener('pointerdown', dismissOutside, true);
  }, [showPersonaMenu, accountDialogRef]);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const reviewAlertsCount = isClinician ? pendingTriageCount : 0;
  const totalNotificationBadge = unreadCount + reviewAlertsCount;

  return (
    <>
      {/* MODERN MINIMALIST NAVBAR (Responsive on Mobile, Tablet & Desktop) */}
      <header
        data-app-header
        className="sticky top-0 z-[45] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors w-full"
      >
        <div className="w-full px-2 sm:px-3 md:px-4 lg:px-4 xl:px-5 min-h-16 py-2 md:py-0 flex flex-wrap items-center justify-between gap-2 lg:gap-3">
          {/* LEFT: Institutional Logo + Standard Left-Aligned Navigation */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 xl:gap-3.5 min-w-0 max-w-full shrink-0 flex-wrap w-full md:w-auto">
            {/* Branding - Responsive title avoids mobile & tablet overflow */}
            <button
              onClick={() =>
                setActiveTab(isClinician || isAdmin ? 'moderation' : 'feed')
              }
              className="flex items-center gap-2 sm:gap-2.5 text-left group shrink-0 cursor-pointer"
              title="Hopkins Care Partner Connect"
            >
              <img
                src="/website_logo.png"
                alt="Hopkins Care Partner Connect"
                className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="leading-tight shrink-0">
                <span className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm tracking-tight whitespace-nowrap block">
                  <span className="sm:hidden">Hopkins Connect</span>
                  <span className="hidden sm:inline">
                    Hopkins Care Partner Connect
                  </span>
                </span>
                <span className="hidden 2xl:block text-xs text-slate-500 dark:text-slate-400 font-normal whitespace-nowrap">
                  Johns Hopkins Medicine
                </span>
              </div>
            </button>

            {/* Subtle Divider between brand and nav on large desktop screens */}
            <div className="hidden xl:block h-5 w-px bg-slate-200 dark:bg-slate-800 shrink-0" />

            {/* Standard Desktop Navigation Links (>= 1280px only; Mobile & Tablet portrait/landscape use bottom bar) */}
            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex flex-wrap items-center gap-1 xl:gap-1.5 min-w-0 max-w-full"
            >
              {/* Clinician / CS Admin Dashboard */}
              {(isClinician || isAdmin) && (
                <button
                  onClick={() => setActiveTab('moderation')}
                  aria-current={activeTab === 'moderation' ? 'page' : undefined}
                  className={`px-2.5 lg:px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer min-h-11 ${
                    activeTab === 'moderation'
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-[#002D72] dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Dashboard</span>
                  {pendingTriageCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-700 text-white text-xs font-bold tabular-nums shrink-0">
                      {pendingTriageCount}
                    </span>
                  )}
                </button>
              )}

              <button
                onClick={() => setActiveTab('feed')}
                aria-current={activeTab === 'feed' ? 'page' : undefined}
                className={`px-2.5 lg:px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer min-h-11 ${
                  activeTab === 'feed'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Discussions</span>
              </button>

              <button
                onClick={() => setActiveTab('knowledge')}
                aria-current={activeTab === 'knowledge' ? 'page' : undefined}
                className={`px-2.5 lg:px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer min-h-11 ${
                  activeTab === 'knowledge'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Guides</span>
              </button>

              <button
                onClick={() => setActiveTab('updates')}
                aria-current={activeTab === 'updates' ? 'page' : undefined}
                className={`px-2.5 lg:px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer min-h-11 ${
                  activeTab === 'updates'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Stethoscope className="w-4 h-4 shrink-0" />
                <span>Resources and Research</span>
              </button>

              <button
                onClick={() => setActiveTab('calendar')}
                aria-current={activeTab === 'calendar' ? 'page' : undefined}
                className={`px-2.5 lg:px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer min-h-11 ${
                  activeTab === 'calendar'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <CalendarDays className="w-4 h-4 shrink-0" />
                <span>Events</span>
              </button>
            </nav>
          </div>

          {/* RIGHT: Quick Clinic Contact, Theme Toggle, Notification Center & User Profile */}
          <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2 shrink-0 z-10 relative w-full md:w-auto max-w-full flex-wrap justify-between md:justify-end">
            {/* Direct Clinic Phone Contact Button */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowCallMenu(!showCallMenu)}
                className="min-h-11 px-2.5 sm:px-3 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#002D72] dark:text-sky-300 bg-blue-50/80 hover:bg-blue-100/90 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg transition cursor-pointer"
                aria-label="Call support"
                aria-expanded={showCallMenu}
                title="Care Partner Support Line"
              >
                <Phone className="w-4 h-4 text-[#002D72] dark:text-sky-400 shrink-0" />
                <span className="hidden sm:inline">Call support</span>
              </button>
            </div>

            <div id="care-companion-header-slot" className="shrink-0" />

            {/* Font Size Change Selector */}
            <FontSizeSelector
              fontSize={fontSize}
              onFontSizeChange={onFontSizeChange}
            />

            {/* DARK / LIGHT MODE TOGGLE BUTTON (44px min tap target) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-11 h-11 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition shrink-0 cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
              aria-label={
                theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              title={
                theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-400 transition-transform hover:rotate-45" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600 dark:text-slate-300 transition-transform hover:-rotate-12" />
              )}
            </button>

            {/* Notification Bell (44px min tap target) */}
            <button
              onClick={onOpenNotifications}
              className="relative w-11 h-11 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition shrink-0 cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
              aria-label={
                totalNotificationBadge > 0
                  ? `Notifications, ${totalNotificationBadge > 99 ? '99+' : totalNotificationBadge} unread`
                  : 'Notifications'
              }
              title={
                totalNotificationBadge > 0
                  ? `${totalNotificationBadge} notifications`
                  : 'Notifications'
              }
            >
              <Bell className="w-5 h-5" />
              {totalNotificationBadge > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#002D72] dark:bg-blue-600 text-white text-[10px] leading-none font-bold rounded-full flex items-center justify-center tabular-nums ring-2 ring-white dark:ring-slate-900">
                  {totalNotificationBadge > 99 ? '99+' : totalNotificationBadge}
                </span>
              )}
            </button>

            {/* User Profile & Account Menu */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowPersonaMenu(!showPersonaMenu)}
                ref={accountMenuRef}
                aria-label="Account menu"
                aria-expanded={showPersonaMenu}
                aria-haspopup="dialog"
                className="flex items-center gap-1 sm:gap-1.5 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700 shrink-0 cursor-pointer"
                title="Account and appearance"
              >
                <div
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0 shadow-2xs"
                  style={{
                    backgroundColor: currentUser.avatarColor || '#002D72',
                  }}
                >
                  {currentUser.firstName[0]}
                </div>

                <div className="hidden 2xl:block text-left leading-tight shrink-0">
                  <div className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm whitespace-nowrap truncate max-w-[120px]">
                    {isAdmin
                      ? 'CS Admin'
                      : `${currentUser.firstName}${currentUser.lastName ? ` ${currentUser.lastName[0]}.` : ''}`}
                  </div>
                </div>

                <ChevronDown className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
              </button>

              {/* Persona Switcher Dropdown */}
              {showPersonaMenu && (
                <>
                  {createPortal(
                    <div
                      data-dialog-backdrop={accountDialogId}
                      className="fixed inset-0 z-40"
                      onPointerDown={() => setShowPersonaMenu(false)}
                    />,
                    document.body,
                  )}
                  <div
                    data-dialog-backdrop={accountDialogId}
                    className="fixed inset-0 z-40"
                    onPointerDown={() => setShowPersonaMenu(false)}
                  />
                  <div
                    id={accountDialogId}
                    ref={accountDialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Account and appearance"
                    tabIndex={-1}
                    className="fixed left-3 right-3 top-28 md:absolute md:left-auto md:top-full md:right-0 mt-2 md:w-80 max-h-[min(70dvh,calc(100dvh-8.5rem))] overflow-y-auto bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 z-50 text-sm animate-in fade-in zoom-in-95"
                  >
                    {/* Signed-in User Summary */}
                    <div className="px-4 py-3 relative pr-14">
                      <button
                        type="button"
                        aria-label="Close account menu"
                        onClick={() => setShowPersonaMenu(false)}
                        className="absolute top-2 right-2 min-h-11 min-w-11 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="font-semibold text-slate-900 dark:text-white text-base truncate">
                        {currentUser.firstName} {currentUser.lastName}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {isAdmin
                          ? 'System Administrator'
                          : isClinician
                            ? 'Community Moderator'
                            : currentUser.anonymousHandle}
                      </div>
                    </div>

                    {onOpenNotificationPreferences && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowPersonaMenu(false);
                          accountMenuRef.current?.focus();
                          onOpenNotificationPreferences();
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Settings className="size-4 shrink-0" />
                        Notification Preferences
                      </button>
                    )}
                    {/* Account Actions: My Posts & Change Password */}
                    <div className="p-1.5 border-t border-slate-100 dark:border-slate-800 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowPersonaMenu(false);
                          if (onOpenMyPosts) {
                            onOpenMyPosts();
                          } else {
                            setActiveTab('feed');
                          }
                        }}
                        className="min-h-11 w-full px-3 py-2.5 rounded-lg text-left transition flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-[#002D72] dark:hover:text-blue-300 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <MessageSquare className="w-4 h-4 text-[#002D72] dark:text-blue-400 shrink-0" />
                          <span className="font-semibold text-sm">
                            My Posts
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowPersonaMenu(false);
                          setShowChangePasswordModal(true);
                        }}
                        className="w-full px-3 py-2.5 rounded-lg text-left transition flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <KeyRound className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                        <span className="font-semibold text-sm">
                          Change Password
                        </span>
                      </button>
                    </div>

                    {isAdmin && currentUser.adminConsoleEnabled && (
                      <button
                        type="button"
                        className="min-h-11 w-full rounded-lg px-4 text-left text-sm font-semibold"
                        onClick={() => {
                          setShowPersonaMenu(false);
                          setActiveTab('admin');
                        }}
                      >
                        CS Admin console
                      </button>
                    )}

                    {/* Dedicated Appearance / Theme Switcher in the Dropdown */}
                    <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-sm font-medium text-slate-700 dark:text-slate-300">
                        {theme === 'dark' ? (
                          <Moon className="w-4 h-4 text-blue-400 shrink-0" />
                        ) : (
                          <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                        )}
                        <span>Appearance</span>
                      </div>

                      <div className="flex shrink-0 items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => {
                            if (theme !== 'light') toggleTheme();
                          }}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium flex shrink-0 items-center gap-1 whitespace-nowrap transition cursor-pointer ${
                            theme === 'light'
                              ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                          }`}
                          title="Light Mode"
                          aria-pressed={theme === 'light'}
                        >
                          <Sun className="w-3.5 h-3.5 text-amber-500" />
                          <span>Light</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (theme !== 'dark') toggleTheme();
                          }}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium flex shrink-0 items-center gap-1 whitespace-nowrap transition cursor-pointer ${
                            theme === 'dark'
                              ? 'bg-slate-700 text-white shadow-2xs font-semibold'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                          }`}
                          title="Dark Mode"
                          aria-pressed={theme === 'dark'}
                        >
                          <Moon className="w-3.5 h-3.5 text-blue-400" />
                          <span>Dark</span>
                        </button>
                      </div>
                    </div>

                    {/* Switch Test Persona Section (only when multiple personas exist) */}
                    {allPersonas.length > 1 && (
                      <div className="border-t border-slate-100 dark:border-slate-800 py-1.5">
                        <div className="px-4 pt-1 pb-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          Switch Account
                        </div>

                        <div className="space-y-0.5 px-1.5">
                          {allPersonas.map((p) => {
                            const isCurrent = p.id === currentUser.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  onSwitchPersona(p.id);
                                  setShowPersonaMenu(false);
                                }}
                                className={`w-full px-3 py-2 text-left rounded-lg transition flex items-center justify-between cursor-pointer ${
                                  isCurrent
                                    ? 'bg-blue-50 dark:bg-blue-950/60 text-[#002D72] dark:text-blue-400 font-semibold'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                <div>
                                  <div className="text-sm font-semibold">
                                    {p.name}
                                  </div>
                                  <div className="text-xs text-slate-500 dark:text-slate-400">
                                    {p.role === 'SYSTEM_ADMIN'
                                      ? 'System Administrator'
                                      : p.role === 'CLINICIAN_MODERATOR'
                                        ? 'Clinician Moderator'
                                        : `${p.handle} · ${p.condition ?? ''}`}
                                  </div>
                                </div>
                                {isCurrent && (
                                  <Check className="w-4 h-4 text-[#002D72] dark:text-blue-400" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Sign Out Action */}
                    {onSignOut && (
                      <div className="p-1.5 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => {
                            setShowPersonaMenu(false);
                            onSignOut();
                          }}
                          className="w-full px-3 py-2.5 text-left rounded-lg transition flex items-center gap-2.5 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-sm font-semibold cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE & TABLET BOTTOM NAVIGATION BAR (Covers Mobile, Portrait Tablet & Landscape Tablet < 1280px) */}
      <nav
        ref={mobileNavigationRef}
        aria-label="Primary navigation"
        className="xl:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/98 dark:bg-slate-900/98 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 shadow-[0_-8px_24px_rgba(0,0,0,0.1)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.5)] safe-bottom transition-colors"
      >
        <div className="relative mx-auto flex min-h-16 w-full max-w-md items-center justify-between px-1 sm:px-3 md:max-w-none md:px-6">
          {/* Left Navigation Group (Discussions & Guides, plus Dashboard if Clinician) */}
          <div
            className={`${isClinician || isAdmin ? 'flex-[3]' : 'flex-1'} flex items-center justify-around min-w-0`}
          >
            {(isClinician || isAdmin) && (
              <button
                type="button"
                onClick={() => setActiveTab('moderation')}
                aria-describedby={
                  pendingTriageCount > 0 ? mobileReviewCountId : undefined
                }
                aria-current={activeTab === 'moderation' ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 transition relative cursor-pointer min-w-0 flex-1 min-h-12 ${
                  activeTab === 'moderation'
                    ? 'text-[#002D72] dark:text-blue-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <div className="relative">
                  <Shield className="w-5 h-5" />
                  {pendingTriageCount > 0 && (
                    <span className="absolute -top-1 -right-2 px-1 min-w-4 h-4 bg-amber-700 text-white text-[10px] leading-none font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900 tabular-nums">
                      {pendingTriageCount > 99 ? '99+' : pendingTriageCount}
                    </span>
                  )}
                </div>
                {pendingTriageCount > 0 && (
                  <span id={mobileReviewCountId} hidden>
                    {pendingTriageCount} pending reviews
                  </span>
                )}
                <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">
                  <span className="sm:hidden">Review</span>
                  <span className="hidden sm:inline">Dashboard</span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              aria-current={activeTab === 'feed' ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 transition cursor-pointer min-w-0 flex-1 min-h-12 ${
                activeTab === 'feed'
                  ? 'text-[#002D72] dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">
                <span className="sm:hidden">Posts</span>
                <span className="hidden sm:inline">Discussions</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('knowledge')}
              aria-current={activeTab === 'knowledge' ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 transition cursor-pointer min-w-0 flex-1 min-h-12 ${
                activeTab === 'knowledge'
                  ? 'text-[#002D72] dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">
                Guides
              </span>
            </button>
          </div>

          {/* Centered Raised '+' Action Button */}
          <div className="shrink-0 px-1.5 sm:px-3 flex flex-col items-center justify-center relative">
            <button
              type="button"
              onClick={() => setActiveTab('compose')}
              aria-current={activeTab === 'compose' ? 'page' : undefined}
              aria-label="New Post"
              title="Create New Post"
              className={`-mt-6 w-13 h-13 rounded-full flex items-center justify-center text-white ring-4 ring-white dark:ring-slate-900 shadow-[0_8px_20px_rgba(0,45,114,0.32)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.65)] active:scale-90 hover:scale-105 transition-all duration-200 cursor-pointer ${
                activeTab === 'compose'
                  ? 'bg-blue-600 dark:bg-blue-500 ring-4 ring-blue-300 dark:ring-blue-600 shadow-[0_8px_20px_rgba(37,99,235,0.45)]'
                  : 'bg-[#002D72] hover:bg-[#001D4A] dark:bg-blue-600 dark:hover:bg-blue-500'
              }`}
            >
              <Plus className="w-7 h-7 stroke-[2.75]" />
            </button>
          </div>

          {/* Right Navigation Group (Updates & Events) */}
          <div
            className={`${isClinician || isAdmin ? 'flex-[2]' : 'flex-1'} flex items-center justify-around min-w-0`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('updates')}
              aria-current={activeTab === 'updates' ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 transition cursor-pointer min-w-0 flex-1 min-h-12 ${
                activeTab === 'updates'
                  ? 'text-[#002D72] dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Stethoscope className="w-5 h-5" />
              <span className="mt-0.5 text-center text-[11px] font-medium leading-tight">
                Resources and Research
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              aria-current={activeTab === 'calendar' ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 transition cursor-pointer min-w-0 flex-1 min-h-12 ${
                activeTab === 'calendar'
                  ? 'text-[#002D72] dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <CalendarDays className="w-5 h-5" />
              <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">
                Events
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* CALL CLINIC MODAL: Rendered at root level outside <header> so backdrop-filter doesn't trap position:fixed */}
      {showCallMenu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-label="Care Partner Support"
          onClick={() => setShowCallMenu(false)}
        >
          {/* Compact Modal Container */}
          <div
            ref={callDialogRef}
            tabIndex={-1}
            className="relative w-full max-w-[360px] max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 z-10 animate-in zoom-in-95 duration-150 space-y-3 outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-serif font-bold text-slate-900 dark:text-white text-lg">
                    Care Partner Support
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200/60 dark:border-emerald-900/60">
                    Mon–Fri 8:30–5 ET
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {CLINIC_NAME}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCallMenu(false)}
                className="min-h-11 min-w-11 flex items-center justify-center p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Direct Line Cards */}
            <div className="space-y-2.5">
              {/* Care Partner Support Line */}
              <a
                href="tel:4105024163"
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 hover:border-emerald-600 dark:hover:border-emerald-400 bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 transition flex flex-wrap items-center justify-between gap-3 group"
              >
                <div className="flex flex-1 basis-40 flex-wrap items-center gap-3 min-w-0">
                  <div className="hidden w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 items-center justify-center shrink-0 sm:flex">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                      Care Partner Support Line
                    </div>
                    <div className="whitespace-nowrap text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition">
                      (410) 502-4163
                    </div>
                  </div>
                </div>
                <span className="shrink-0 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-2xs">
                  Call
                </span>
              </a>
            </div>

            {/* Emergency Info Notice */}
            <div className="text-xs sm:text-sm text-rose-700 dark:text-rose-400 flex flex-wrap items-center justify-between gap-2 leading-snug bg-rose-50/70 dark:bg-rose-950/30 p-2.5 rounded-xl border border-rose-100 dark:border-rose-900/50">
              <span className="text-slate-700 dark:text-slate-300">
                Facing medical emergency?
              </span>
              <a
                href="tel:911"
                className="font-bold underline text-rose-700 dark:text-rose-300 hover:text-rose-900 shrink-0 ml-1.5"
              >
                Call 911 immediately
              </a>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL: Rendered at root level outside <header> */}
      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
      />
    </>
  );
};
