import Image from "next/image";
import Link from "next/link";
import desktopDarkLogo from "./images/desktop-dark.webp";
import desktopLightLogo from "./images/desktop-light.webp";
import mobileDarkLogo from "./images/mobile-dark.webp";
import mobileLightLogo from "./images/mobile-light.webp";

export interface LogoProps {
    className?: string;
    imageClassName?: string;
}

const Logo = ({className = "shrink-0", imageClassName = "shrink-0"}: LogoProps) => {
    const logoImageClassName = `object-contain ${imageClassName}`;

    return (
        <div className="flex w-full max-w-32 items-center md:max-w-48">
            <Link
                href="/"
                aria-label="تجهیزلند، صفحه اصلی"
                className={`ttnc-logo relative block aspect-[4/1] w-full text-slate-600 sm:aspect-[5/1] ${className}`}
            >
                <picture className="block dark:hidden">
                    <source media="(width < 40rem)" srcSet={mobileLightLogo.src} />
                    <Image
                        src={desktopLightLogo}
                        alt=""
                        className={logoImageClassName}
                        fill
                        unoptimized
                        loading="eager"
                    />
                </picture>
                <picture className="hidden dark:block">
                    <source media="(width < 40rem)" srcSet={mobileDarkLogo.src} />
                    <Image
                        src={desktopDarkLogo}
                        alt=""
                        className={logoImageClassName}
                        fill
                        unoptimized
                        loading="eager"
                    />
                </picture>
            </Link>
        </div>
    );
};

export default Logo;
