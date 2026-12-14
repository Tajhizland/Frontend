import {
    ChartBarSquareIcon,
    CubeIcon,
    DevicePhoneMobileIcon,
    InboxIcon,
    NewspaperIcon, PencilIcon,
} from "@heroicons/react/24/outline";
import {GiSevenPointedStar, GiTargetPoster} from "react-icons/gi";
import {VscLayoutMenubar} from "react-icons/vsc";
import {TbBrandApple, TbLanguage} from "react-icons/tb";
import {SiElectronbuilder, SiPagespeedinsights, SiWayland} from "react-icons/si";
import {
    FaBell,
    FaCcPaypal,
    FaCommentDots,
    FaFileVideo,
    FaHome,
    FaQuestionCircle, FaSms,
    FaTruckMoving,
    FaUsers
} from "react-icons/fa";
import {
    MdCoffeeMaker,
    MdFolderSpecial,
    MdOutlineDashboardCustomize,
    MdOutlinePrivacyTip,
    MdOutlineWaterfallChart
} from "react-icons/md";
import {TfiLayoutSlider} from "react-icons/tfi";
import {FaMessage} from "react-icons/fa6";
import {FaInstagram} from "react-icons/fa6";
import {PiShippingContainerDuotone} from "react-icons/pi";
import {ImCoinDollar, ImImages} from "react-icons/im";
import {IoMdSettings} from "react-icons/io";
import {RiAdminLine, RiChatPrivateLine, RiDiscountPercentFill} from "react-icons/ri";

import type {JSX} from "react";

export interface MENU_ITEM_INTERFACE {
    title: string,
    url: string,
    icon: JSX.Element;
    sub?: MENU_ITEM_INTERFACE[]
}

export const MENU_ITEM: MENU_ITEM_INTERFACE[] = [
    {
        title: "داشبورد",
        url: "/dashboard",
        icon: <MdOutlineDashboardCustomize className="h-6 w-6 text-gray-500"/>,
    },
    {
        title: "مارکتینگ",
        url: "/marketing",
        icon: <MdOutlineWaterfallChart className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "نمای کلی",
                url: "/marketing",
                icon: <MdOutlineWaterfallChart className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "گزارش محصولات",
                url: "/marketing/products",
                icon: <CubeIcon className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "گزارش جستجوها",
                url: "/marketing/searches",
                icon: <SiPagespeedinsights className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "گزارش دستگاه‌ها",
                url: "/marketing/devices",
                icon: <DevicePhoneMobileIcon className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "فرصت‌های فروش",
                url: "/marketing/opportunities",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,
            },
        ]
    },
    {
        title: "محصولات",
        url: "/product",
        icon: <CubeIcon className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت محصولات",
                url: "/product",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "محصولات گروهی",
                url: "/group",
                icon: <CubeIcon className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت محصولات کارکرده",
                url: "/product/stock",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            }, {
                title: "تغییر گروهی قیمت",
                url: "/product/group-price",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            }, {
                title: "تغییر گروهی وضعیت",
                url: "/product/group-stock",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "محصولات قسطی",
                url: "/product/installment",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت محصولات تخفیفی",
                url: "/product/discounted",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            }, {
                title: "مدیریت محصولات محدود شده",
                url: "/product/limited",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "محصولات محصولات پر تخفیف",
                url: "/popular_product",
                icon: <RiDiscountPercentFill className="h-6 w-6 text-gray-500"/>,
            },
        ]
    },
    {
        title: "سفارش ها",
        url: "/",
        icon: <PiShippingContainerDuotone className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "سفارشات",
                url: "/order",
                icon: <PiShippingContainerDuotone className="h-6 w-6 text-gray-500"/>,
            },

            {
                title: "سفارشات معلق",
                url: "/onHoldOrder",
                icon: <PiShippingContainerDuotone className="h-6 w-6 text-gray-500"/>,
            },

            {
                title: "مدیریت تراکنش های کیف پول",
                url: "/wallet-transaction",
                icon: <ImCoinDollar className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت تراکنش ها",
                url: "/transaction",
                icon: <ImCoinDollar className="h-6 w-6 text-gray-500"/>,
            },
        ]
    }, {
        title: "کاربران",
        url: "/",
        icon: <PiShippingContainerDuotone className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت کاربران",
                url: "/user",
                icon: <FaUsers className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "اعلان ها",
                url: "/notification",
                icon: <FaBell className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت کامنت ها",
                url: "/comment",
                icon: <FaCommentDots className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت پیام ها",
                url: "/contact",
                icon: <FaMessage className="h-6 w-6 text-gray-500"/>,

            },
        ]
    },

    {
        title: " پیامک",
        url: "/",
        icon: <FaSms className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: " پیامک",
                url: "/sms",
                icon: <FaSms className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت دفترچه تلفن",
                url: "/phone-bock",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن دفترچه تلفن ",
                url: "/phone-bock/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن دفترچه تلفن با اکسل",
                url: "/phone-bock/excel",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },
    {
        title: "ولاگ ها",
        url: "/",
        icon: <FaFileVideo className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت ولاگ ها",
                url: "/vlog",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن ولاگ",
                url: "/vlog/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن ولاگ (آپلود مستقیم)",
                url: "/vlog/live-create",
                icon: <FaFileVideo className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "ولاگ های صفحه اصلی",
                url: "/homepage_vlog",
                icon: <FaFileVideo className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت دسته بندی ولاگ ها",
                url: "/vlog_category",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن دسته بندی ولاگ",
                url: "/vlog_category/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },
    {
        title: "پست های اینستاگرام",
        url: "/",
        icon: <FaInstagram className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "تنظیمات پروفایل",
                url: "/instagram_post/profile",
                icon: <FaInstagram className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت پست ها",
                url: "/instagram_post",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن پست",
                url: "/instagram_post/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "ترتیب پست ها",
                url: "/instagram_post/sort",
                icon: <FaInstagram className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },
    {
        title: "دسته بندی ها",
        url: "/",
        icon: <InboxIcon className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت دسته بندی ها",
                url: "/category",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن دسته بندی",
                url: "/category/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    }, {
        title: "تخفیف ها",
        url: "/",
        icon: <RiDiscountPercentFill className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت تخفیف ها",
                url: "/discount",
                icon: <RiDiscountPercentFill className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت کد تخفیف ها",
                url: "/coupon",
                icon: <RiDiscountPercentFill className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "  کد تخفیف گروهی",
                url: "/coupon/group-create",
                icon: <RiDiscountPercentFill className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },


    {
        title: "تجهیزکست",
        url: "/",
        icon: <SiWayland className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت دسته بندی tajhizcast",
                url: "/cast-category",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },     {
                title: "مدیریت tajhizcast",
                url: "/cast",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن tajhizcast ",
                url: "/cast/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },
    {
        title: "جشنواره ها",
        url: "/",
        icon: <RiDiscountPercentFill className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت جشنواره ها",
                url: "/campaign",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن جشنواره",
                url: "/campaign/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    }, {
        title: "برند ها",
        url: "/product",
        icon: <TbBrandApple className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت برند ها",
                url: "/brand",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن برند",
                url: "/brand/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },
    {
        title: "بنر و اسلایدر",
        url: "/",
        icon: <ImImages className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت بنر ها",
                url: "/banner",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت اسلابدر",
                url: "/slider",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت پوستر ها",
                url: "/poster",
                icon: <GiTargetPoster className="h-6 w-6 text-gray-500"/>,
            },
        ]
    },
    {
        title: "بلاگ ها",
        url: "/",
        icon: <NewspaperIcon className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت بلاگ ها",
                url: "/news",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن بلاگ",
                url: "/news/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت دسته بندی بلاگ ها",
                url: "/blog_category",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن دسته بندی بلاگ",
                url: "/blog_category/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },

    {
        title: "گارانتی",
        url: "/guaranty",
        icon: <GiSevenPointedStar className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت گارانتی ها",
                url: "/guaranty",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن گارانتی",
                url: "/guaranty/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },
    {
        title: "منو ها",
        url: "/",
        icon: <VscLayoutMenubar className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت منو ها",
                url: "/menu",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن منو",
                url: "/menu/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }
        ]
    },
    {
        title: "صفحات و لندینگ",
        url: "/",
        icon: <SiPagespeedinsights className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت صفحات",
                url: "/page",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن صفحه جدید",
                url: "/page/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت لندینگ",
                url: "/landing",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "افزودن لندینگ ",
                url: "/landing/create",
                icon: <PencilIcon className="h-6 w-6 text-gray-500"/>,

            }, {
                title: "نمونه پروژه ها",
                url: "/sample",
                icon: <SiElectronbuilder className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "مدیریت پرسش های متداول",
                url: "/faq",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
        ]
    },

    {
        title: "لاین محصولات صفحه اصلی",
        url: "/",
        icon: <MdCoffeeMaker className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "مدیریت concept",
                url: "/concept",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت برند های تجهیز شده",
                url: "/trusted-brand",
                icon: <TbBrandApple className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "تجهیزات خاص",
                url: "/special_product",
                icon: <MdFolderSpecial className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "دسته بندی های پرطرفدار",
                url: "/homepage_category",
                icon: <MdOutlineWaterfallChart className="h-6 w-6 text-gray-500"/>,
            },
            {
                title: "دسته بندی های محصولات منتخب",
                url: "/random_product_category",
                icon: <MdOutlineWaterfallChart className="h-6 w-6 text-gray-500"/>,
            },
        ]
    },


    {
        title: "تنظیمات",
        url: "/",
        icon: <IoMdSettings className="h-6 w-6 text-gray-500"/>,
        sub: [
            {
                title: "درگاه پرداخت",
                url: "/gateway",
                icon: <FaCcPaypal className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "روش ارسال ",
                url: "/delivery",
                icon: <FaTruckMoving className="h-6 w-6 text-gray-500"/>,

            },

            {
                title: "مدیریت ادمین ها",
                url: "/admin",
                icon: <RiAdminLine className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت نقش ها",
                url: "/role",
                icon: <MdOutlinePrivacyTip className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت دسترسی ها",
                url: "/permission",
                icon: <RiChatPrivateLine className="h-6 w-6 text-gray-500"/>,

            },
            {
                title: "مدیریت دیکشنری",
                url: "/dictionary",
                icon: <ChartBarSquareIcon className="h-6 w-6 text-gray-500"/>,

            },
        ]

    },

];
