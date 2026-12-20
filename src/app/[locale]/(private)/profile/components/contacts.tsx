'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import { createContact, deleteContact, updateContact } from '@/actions/profile.actions';
import ContactsList from '@/app/[locale]/(private)/profile/components/contacts-list';
import { Heading6 } from '@/components/typography/headers';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { PROFILE_CONTACT_TYPES } from '@/lib/constants/common';
import { ContactTypeCode } from '@/types/enums/contact-type-code';
import { Contact } from '@/types/models/contact';

interface Props {
  corporateEmail?: string | null;
  contacts: Contact[];
}

export function Contacts({ corporateEmail, contacts }: Props) {
  const t = useTranslations('private.profile');
  const tContactType = useTranslations('global.enums.contact-type');

  const FormSchema = z.object({
    contactValue: z.string().trim().min(1),
    type: z.enum(PROFILE_CONTACT_TYPES),
  });

  type FormData = z.infer<typeof FormSchema>;

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      contactValue: '',
      type: undefined,
    },
  });

  const handleFormSubmit = async (data: FormData) => {
    await createContact(data.type, data.contactValue);
    form.reset();
  };

  const handleDeleteContact = async (id: number) => {
    await deleteContact(id);
    form.reset();
  };

  const handleUpdateContact = async (id: number, type: ContactTypeCode, value: string) => {
    await updateContact(id, type, value);
  };

  return (
    <div className="flex flex-col">
      <div className="flex w-full flex-col gap-3">
        <Heading6>{t('contact.title')}</Heading6>
        <Separator />
        <ContactsList
          corporateEmail={corporateEmail}
          contacts={contacts}
          onDeleteContact={handleDeleteContact}
          onUpdateContact={handleUpdateContact}
        />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Heading6>{t('contact.add-contact')}</Heading6>
        <Separator />
        <Form {...form}>
          <form className="flex flex-col" onSubmit={form.handleSubmit(handleFormSubmit)}>
            <div className="flex flex-col gap-5 md:flex-row">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem className="flex w-full flex-col gap-2">
                    <FormLabel className="text-base" htmlFor="type">
                      {t('contact.contact-type')}
                    </FormLabel>
                    <Select onValueChange={field.onChange} {...field} value={field.value ?? ''}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('contact.choose-contact-type')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectGroup>
                          {PROFILE_CONTACT_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {tContactType(type)}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactValue"
                render={({ field }) => (
                  <FormItem className="flex w-full flex-col gap-2">
                    <FormLabel className="text-base" htmlFor="contactValue">
                      {t('contact.title')}
                    </FormLabel>
                    <Input {...field} value={field.value || ''} />
                  </FormItem>
                )}
              />
            </div>
            <Button
              type="submit"
              className="mt-3 ml-auto w-fit"
              variant="secondary"
              disabled={!form.formState.isValid}
              loading={form.formState.isSubmitting}
            >
              {t('button.add-new')}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
