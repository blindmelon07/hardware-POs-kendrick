import type { LucideIcon } from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

export default function ComingSoon({
    title,
    description,
    icon: Icon,
}: {
    title: string;
    description: string;
    icon: LucideIcon;
}) {
    return (
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
            <Card className="flex flex-1 items-center justify-center">
                <CardHeader className="items-center text-center">
                    <span className="mb-2 flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="size-6" />
                    </span>
                    <CardTitle className="font-display text-xl font-semibold tracking-wide uppercase">
                        {title}
                    </CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-center text-sm text-muted-foreground">
                        This module is coming soon.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
