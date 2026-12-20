import { ContactTypeCode } from '@/types/enums/contact-type-code';
import { EmploymentType } from '@/types/enums/employment-type';
import { UserCategory } from '@/types/enums/user-category';

export const UKRAINIAN_ALPHABET = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ';

export const USER_PROFILE_CACHE_TAG = 'user-profile';

/**
 * All phone-related contact types
 */
export const PHONE_TYPES = [
  ContactTypeCode.HomePhone,
  ContactTypeCode.MobilePhone,
  ContactTypeCode.WorkPhone,
  ContactTypeCode.PhoneFax,
] as const;

/**
 * All web-related contact types
 */
export const WEB_TYPES = [ContactTypeCode.WebPageDeprecated, ContactTypeCode.Web] as const;

/**
 * Academic identifier contact types
 */
export const ACADEMIC_IDENTIFIER_TYPES = [
  ContactTypeCode.OrcidId,
  ContactTypeCode.ScopusId,
  ContactTypeCode.ResearchId,
  ContactTypeCode.GoogleScholar,
  ContactTypeCode.ResearchGate,
] as const;

/**
 * Contact types a user may add in their profile: the actual ones except the academic identifiers
 */
export const PROFILE_CONTACT_TYPES = [
  ContactTypeCode.MobilePhone,
  ContactTypeCode.WorkPhone,
  ContactTypeCode.HomePhone,
  ContactTypeCode.PhoneFax,
  ContactTypeCode.Fax,
  ContactTypeCode.Email,
  ContactTypeCode.Telegram,
  ContactTypeCode.Viber,
  ContactTypeCode.Web,
  ContactTypeCode.SocialNetwork,
  ContactTypeCode.ReceptionAddress,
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
