import { ContactType } from '@/types/enums/contact-type';
import { EmploymentType } from '@/types/enums/employment-type';
import { UserCategory } from '@/types/enums/user-category';

export const UKRAINIAN_ALPHABET = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ';

export const USER_PROFILE_CACHE_TAG = 'user-profile';

/**
 * All phone-related contact types
 */
export const PHONE_TYPES = [
  ContactType.HomePhone,
  ContactType.MobilePhone,
  ContactType.WorkPhone,
  ContactType.PhoneFax,
] as const;

/**
 * All web-related contact types
 */
export const WEB_TYPES = [ContactType.WebPageDeprecated, ContactType.Web] as const;

/**
 * Academic identifier contact types
 */
export const ACADEMIC_IDENTIFIER_TYPES = [
  ContactType.OrcidId,
  ContactType.ScopusId,
  ContactType.ResearchId,
  ContactType.GoogleScholar,
  ContactType.ResearchGate,
] as const;

/**
 * Contact types a user may add in their profile: the actual ones except the academic identifiers
 */
export const PROFILE_CONTACT_TYPES = [
  ContactType.MobilePhone,
  ContactType.WorkPhone,
  ContactType.HomePhone,
  ContactType.PhoneFax,
  ContactType.Fax,
  ContactType.Email,
  ContactType.Telegram,
  ContactType.Viber,
  ContactType.Web,
  ContactType.SocialNetwork,
  ContactType.ReceptionAddress,
] as const;

// The Campus API token the browser kept before server-side sessions (KBX-1789): only removed now.
export const LEGACY_TOKEN_COOKIE_NAME = 'ecampus-token';
export const SID_COOKIE_NAME = 'SID';

export const EMPLOYMENT_TYPE = {
  [EmploymentType.Unknown]: 'невідомо',
  [EmploymentType.FullTime]: 'основне',
  [EmploymentType.PartTime]: 'сумісник',
  [EmploymentType.PartTimeInternal]: 'внутрішній сумісник',
  [EmploymentType.PartTimeExternal]: 'зовнішній сумісник',
  [EmploymentType.HourlyPay]: 'погодинна оплата праці',
};

export const EMPTY_VALUE = '—';

/** Dates as people read them; `formatDate` defaults to the ISO form the inputs need. */
export const DATE_FORMAT = 'DD.MM.YYYY';
export const SHORT_DATE_FORMAT = 'DD.MM';

export const PAGE_SIZE_DEFAULT = 20;
export const PAGE_SIZE_SMALL = 5;

export const PASSWORD_MASK = '••••••••';

/** Delay before a search input pushes its value to the URL or the server. */
export const SEARCH_DEBOUNCE_MS = 200;

export const USER_CATEGORIES: Record<UserCategory, string> = {
  [UserCategory.Student]: 'student',
  [UserCategory.AcademicStaff]: 'spw', // SPW stands for scientific and pedagogical worker
  [UserCategory.AdministrativeStaff]: 'administrative-staff',
};
