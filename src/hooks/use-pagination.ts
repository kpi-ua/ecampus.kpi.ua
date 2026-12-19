import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useMemo } from 'react';

/** `pageParam` names the URL parameter, so that tables on one page keep their own pages. */
export const usePagination = <T>(pageSize: number, items: T[], pageParam = 'page') => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const page = parseInt(searchParams.get(pageParam) || '1');

  const prevItemsLengthRef = useRef<number>(items.length);

  useEffect(() => {
    if (prevItemsLengthRef.current !== items.length) {
      const params = new URLSearchParams(searchParams);
      params.set(pageParam, '1');
      router.replace(`?${params.toString()}`);
      prevItemsLengthRef.current = items.length;
    }
  }, [items.length, router, searchParams, pageParam]);

  const paginatedItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return items.slice(start, end);
  }, [items, page, pageSize]);

  return { paginatedItems, page };
};
