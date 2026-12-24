import type { NoticePermission } from './notifications';

export const canNotify = false;
export const getNoticePermission = async (): Promise<NoticePermission> => 'denied';
export const askNoticePermission = getNoticePermission;
export const setNotices = async (): Promise<void> => {};
const nothing = { href: null, clear: () => {} };
export const usePressedNotice = () => nothing;
