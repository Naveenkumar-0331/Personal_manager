import { format } from 'date-fns';

/** Today on this device (yyyy-MM-dd). toISOString() would give the UTC day, which is wrong for part of every day. */
export const todayISO = () => format(new Date(), 'yyyy-MM-dd');

/** Current local date and time without a zone, as the server stores it. */
export const nowLocalISO = () => format(new Date(), "yyyy-MM-dd'T'HH:mm:ss");
