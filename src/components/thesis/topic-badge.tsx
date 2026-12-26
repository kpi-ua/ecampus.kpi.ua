import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { ThesisTopicState } from '@/types/models/thesis';

import { TOPIC_BADGE } from './constants';

interface Props {
  state: ThesisTopicState;
  className?: string;
}

export const TopicBadge = ({ state, className }: Props) => {
  const t = useTranslations('private.thesislecturer.topics.state-name');

  return (
    <Badge variant={TOPIC_BADGE[state]} className={className}>
      {t(state)}
    </Badge>
  );
};
