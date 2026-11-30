"use client";

import {ArrowUturnLeftIcon, ChevronLeftIcon, ChevronRightIcon, XMarkIcon} from "@heroicons/react/24/outline";
import {AnimatePresence, motion, MotionConfig} from "framer-motion";
import Image from "next/image";
import {useEffect, useRef} from "react";
import {useSwipeable} from "react-swipeable";
import {variants} from "@/utils/animationVariants";
import type {ListingGalleryImage} from "../utils/types";

interface SharedModalProps {
    index: number;
    images: ListingGalleryImage[];
    currentPhoto?: ListingGalleryImage;
    changePhotoId: (newVal: number) => void;
    closeModal: () => void;
    navigation: boolean;
    direction?: number;
    imageAlt?: string;
}

export default function SharedModal({
    index, images, changePhotoId, closeModal, navigation, currentPhoto, direction = 0,
    imageAlt = "تصویر محصول",
}: SharedModalProps) {
    const thumbnailsRef = useRef<HTMLDivElement>(null);
    const currentImage = images[index] ?? currentPhoto;

    // Navigate by array position: database image IDs are not sequential indexes.
    useEffect(() => {
        const strip = thumbnailsRef.current;
        const selected = strip?.children[index] as HTMLElement | undefined;
        if (!strip || !selected) return;
        strip.scrollTo({
            left: selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2,
            behavior: "smooth",
        });
    }, [index, images.length]);

    const handlers = useSwipeable({
        onSwipedLeft: () => {
            if (index < images.length - 1) changePhotoId(index + 1);
        },
        onSwipedRight: () => {
            if (index > 0) changePhotoId(index - 1);
        },
        trackMouse: true,
    });

    const imageSrc = (image: ListingGalleryImage) => typeof image.url === "string"
        ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/product/${image.url}` : image.url;

    return (
        <MotionConfig transition={{x: {type: "spring", stiffness: 300, damping: 30}, opacity: {duration: 0.2}}}>
            <div dir="ltr" className="relative z-50 mx-auto flex h-[100dvh] w-full max-w-7xl flex-col pt-[max(4rem,env(safe-area-inset-top))]">
                <button type="button" aria-label={navigation ? "بستن تصویر" : "بازگشت به گالری"}
                        onClick={closeModal}
                        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-60 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white shadow-lg backdrop-blur-lg transition hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-3 sm:right-auto">
                    {navigation ? <XMarkIcon className="h-6 w-6"/> : <ArrowUturnLeftIcon className="h-6 w-6"/>}
                </button>

                <div className="relative min-h-0 w-full flex-1 overflow-hidden" {...handlers}>
                    <AnimatePresence initial={false} custom={direction}>
                        {currentImage && (
                            <motion.div key={index} custom={direction} variants={variants()}
                                        initial="enter" animate="center" exit="exit" className="absolute inset-0">
                                <Image src={imageSrc(currentImage)} alt={`${imageAlt} ${index + 1}`} fill priority
                                       sizes="(max-width: 1280px) 100vw, 1280px" className="object-contain"/>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    {navigation && index > 0 && (
                        <button type="button" aria-label="تصویر قبلی" onClick={() => changePhotoId(index - 1)}
                                className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white backdrop-blur-lg hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white">
                            <ChevronLeftIcon className="h-6 w-6"/>
                        </button>
                    )}
                    {navigation && index + 1 < images.length && (
                        <button type="button" aria-label="تصویر بعدی" onClick={() => changePhotoId(index + 1)}
                                className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white backdrop-blur-lg hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white">
                            <ChevronRightIcon className="h-6 w-6"/>
                        </button>
                    )}
                </div>

                {navigation && images.length > 0 && (
                    <div className="shrink-0 bg-black/80 px-3 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                        <div ref={thumbnailsRef} aria-label="تصاویر گالری"
                             className="relative flex w-full gap-2 overflow-x-auto overscroll-x-contain p-1">
                            {images.map((image, photoIndex) => (
                                <button key={`${image.id}-${photoIndex}`} type="button"
                                        aria-label={`نمایش تصویر ${photoIndex + 1}`} aria-pressed={photoIndex === index}
                                        onClick={() => changePhotoId(photoIndex)}
                                        className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-20 sm:w-20 ${photoIndex === index ? "border-amber-400" : "border-transparent opacity-70 hover:opacity-100"}`}>
                                    <Image src={imageSrc(image)} alt={`${imageAlt} ${photoIndex + 1}`} fill sizes="80px"
                                           className="object-contain"/>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </MotionConfig>
    );
}
