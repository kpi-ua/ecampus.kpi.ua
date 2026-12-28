import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { createPagesRange } from '@/lib/pagination.utils';

import { getBravoVkPagePath } from '../routes';

interface Props {
  locale: string;
  path: string;
  page: number;
  pagesCount: number;
}

export const BravoVkPagination = ({ locale, path, page, pagesCount }: Props) => (
  <Pagination>
    <PaginationContent>
      {createPagesRange({ currentPage: page, pagesCount, visibleRange: 5 }).map((item, index) => (
        <PaginationItem key={typeof item === 'number' ? item : `ellipsis-${index}`}>
          {typeof item === 'number' ? (
            <PaginationLink href={`/${locale}${getBravoVkPagePath(path, item)}`} isActive={item === page}>
              {item}
            </PaginationLink>
          ) : (
            <PaginationEllipsis />
          )}
        </PaginationItem>
      ))}
    </PaginationContent>
  </Pagination>
);
