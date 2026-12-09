import { ContactTypeId } from '@/types/enums/contact-type';
import { EmploymentType } from '@/types/enums/employment-type';
import { UserCategory } from '@/types/enums/user-category';

export const UKRAINIAN_ALPHABET = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ';

export const USER_PROFILE_CACHE_TAG = 'user-profile';

/**
 * All phone-related contact type IDs
 */
export const PHONE_TYPE_IDS = [
  ContactTypeId.PhoneHome,
  ContactTypeId.PhoneMobile,
  ContactTypeId.PhoneWork,
  ContactTypeId.PhoneFax,
] as const;

/**
 * All web-related contact type IDs
 */
export const WEB_TYPE_IDS = [ContactTypeId.WebDeprecated, ContactTypeId.Web] as const;

/**
 * Academic identifier contact type IDs
 */
export const ACADEMIC_IDENTIFIER_IDS = [
  ContactTypeId.OrcidId,
  ContactTypeId.ScopusId,
  ContactTypeId.ResearchId,
  ContactTypeId.GoogleScholar,
  ContactTypeId.ResearchGate,
] as const;

export const TOKEN_COOKIE_NAME = 'ecampus-token';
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
