import { createParser } from 'nuqs/server';

export const parseAsId = createParser({
  parse(value) {
    const id = Number(value);
    return /^[1-9]\d*$/.test(value) && id <= 2147483647 ? id : null;
  },
  serialize: String,
});
