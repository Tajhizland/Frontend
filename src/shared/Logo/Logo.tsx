import React from "react";
import darlLogo from "@/images/darlLogo.png";
import lightLogo from "@/images/lightLogo.png";
import lightSmallLogo from "@/images/lightSmallLogo.png";
import darkSmallLogo from "@/images/darkSmallLogo.png";
import Link from "next/link";
import Image from "next/image";

export interface LogoProps {
    className?: string;
    imageClassName?: string;
}

const Logo: React.FC<LogoProps> = ({

                                       className = "shrink-0 ",
                                       imageClassName = "shrink-0",
                                   }) => {
    return (
        <div className={"w-full max-w-32 md:max-w-48  flex items-center"}>
        <Link
            href="/"
            aria-label="تجهیزلند، صفحه اصلی"
            className={`ttnc-logo relative block aspect-[4/1] w-full text-slate-600 sm:aspect-[5/1] ${className}`}
        >

            {lightLogo && (
                <Image
                    className={`hidden object-contain sm:block dark:hidden ${imageClassName} `}
                    src={lightLogo}
                    alt="Logo"
                    fill
                    sizes="(min-width: 768px) 192px, 128px"
                    priority
                />
            )}
            {lightSmallLogo && (
                <Image
                    className={`block object-contain sm:hidden dark:hidden ${imageClassName} `}
                    src={lightSmallLogo}
                    alt="Logo"
                    fill
                    sizes="128px"
                    priority
                />
            )}
            {darlLogo && (
                <Image
                    className={`hidden object-contain sm:dark:block ${imageClassName}`}
                    src={darlLogo}
                    alt="Logo-Light"
                    fill
                    sizes="(min-width: 768px) 192px, 128px"
                    priority
                />
            )}
            {darkSmallLogo && (
                <Image
                    className={`hidden object-contain dark:block sm:dark:hidden ${imageClassName}`}
                    src={darkSmallLogo}
                    alt="Logo-Light"
                    fill
                    sizes="128px"
                    priority
                />
            )}
        </Link>
        </div>
    );
};

export default Logo;
