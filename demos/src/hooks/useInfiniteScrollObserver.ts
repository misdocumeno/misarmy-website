import { useEffect, type RefObject } from 'react'

type UseInfiniteScrollObserverOptions = {
    hasNextPage: boolean
    isFetching: boolean
    onLoadMore: () => void
    rootMargin?: string
}

export function useInfiniteScrollObserver(
    ref: RefObject<Element | null>,
    { hasNextPage, isFetching, onLoadMore, rootMargin }: UseInfiniteScrollObserverOptions,
) {
    useEffect(() => {
        if (!hasNextPage || isFetching) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    onLoadMore()
                }
            },
            { rootMargin },
        )

        const element = ref.current

        if (element) {
            observer.observe(element)
        }

        return () => {
            if (element) observer.unobserve(element)
        }
    }, [hasNextPage, isFetching, onLoadMore, rootMargin, ref])
}
