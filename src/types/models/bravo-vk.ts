export enum BravoVkCheck {
  MissingSex = 'MissingSex',
  MissingBirthDate = 'MissingBirthDate',
  InvalidNameCharacters = 'InvalidNameCharacters',
}

export interface BravoVkEmployee {
  id: number;
  lastName: string;
  firstName: string;
  middleName: string;
}
