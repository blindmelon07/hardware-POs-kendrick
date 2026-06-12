import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

export default function Pagination<T>({
    paginated,
    className,
}: {
    paginated: Paginated<T>;
    className?: string;
}) {
    const { links, from, to, total } = paginated;

    if (total === 0 || links.length <= 3) {
        return null;
    }

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-between gap-4 sm:flex-row',
                className,
            )}
        >
            <p className="text-sm text-muted-foreground">
                Showing {from} to {to} of {total} results
            </p>
            <nav className="flex flex-wrap items-center gap-1">
                {links.map((link, index) => {
                    const isPrevious = index === 0;
                    const isNext = index === links.length - 1;
                    const label = isPrevious
                        ? 'Previous'
                        : isNext
                          ? 'Next'
                          : link.label;

                    if (link.url === null) {
                        return (
                            <Button
                                key={index}
                                variant="outline"
                                size="sm"
                                disabled
                            >
                                {isPrevious && (
                                    <ChevronLeft className="size-4" />
                                )}
                                {!isPrevious && !isNext && label}
                                {isNext && <ChevronRight className="size-4" />}
                            </Button>
                        );
                    }

                    return (
                        <Button
                            key={index}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            asChild
                        >
                            <Link href={link.url} preserveScroll preserveState>
                                {isPrevious && (
                                    <ChevronLeft className="size-4" />
                                )}
                                {!isPrevious && !isNext && label}
                                {isNext && <ChevronRight className="size-4" />}
                            </Link>
                        </Button>
                    );
                })}
            </nav>
        </div>
    );
}
