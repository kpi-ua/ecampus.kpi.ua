import { useTranslations } from 'next-intl';

import { Description } from '@/components/typography';
import { formatDate } from '@/lib/utils';
import { ThesisTopic } from '@/types/models/thesis';

interface Props {
  topic: ThesisTopic;
}

/** The number and date of the order that approved the topic; nothing before there is one. */
export const OrderReference = ({ topic }: Props) => {
  const t = useTranslations('private.thesislecturer.topics');

  if (topic.state !== 'Ordered' || !topic.orderNumber) {
    return null;
  }

  return (
    <Description className="my-0 text-xs">
      {t('order-ref', { number: topic.orderNumber, date: formatDate(topic.orderDate) })}
    </Description>
  );
};
