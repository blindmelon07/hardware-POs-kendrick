import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <AppLogoIcon className="size-5 fill-current" />
            </div>
            <div className="ml-1 grid flex-1 text-left">
                <span className="truncate font-display text-sm leading-tight font-semibold tracking-wide uppercase">
                    Hardware
                </span>
                <span className="truncate text-[10px] leading-tight font-medium tracking-[0.3em] text-sidebar-foreground/50 uppercase">
                    Kendrick
                </span>
            </div>
        </>
    );
}
