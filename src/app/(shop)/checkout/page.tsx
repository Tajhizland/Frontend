"use client";
import TorobPayOption from "@/components/Checkout/TorobPayOption";
import {torobpayEligible} from "@/services/api/shop/payment";


import React, {useEffect, useMemo, useState} from "react";
import ButtonPrimary from "@/shared/Button/ButtonPrimary";
import ShippingAddress from "../../../components/Checkout/ShippingAddress";
import Image from "next/image";
import Link from "next/link";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {getCart} from "@/services/api/shop/cart";
import {CartResponse} from "@/services/types/cart";
import {
    setCart,
    useCart,
    useUser
} from "@/services/globalState/GlobalState";
import {useRouter} from "next/navigation";
import {paymentByWallet, paymentRequest, snappayEligible} from "@/services/api/shop/payment";
import {decreaseItem, increaseItem, isLoggedIn, removeItem} from "@/services/cart/cartActions";
import {BarLoader} from "react-spinners";
import snappBoxLogo from "@/images/snappayLogo.svg";
import walletIcon from "@/images/walletIcon.png";
import digipayIcon from "@/images/digipayIcon.png";
import {CheckIcon, ExclamationTriangleIcon, NoSymbolIcon} from "@heroicons/react/24/outline";
import {Alert} from "@/shared/Alert/Alert";
import {GuarantyPrice} from "@/hooks/GuarantyPrice";
import {IoMdDownload} from "react-icons/io";
import Checkbox from "@/shared/Checkbox/Checkbox";
import {findActive} from "@/services/api/shop/address";
import CartController from "@/components/CartController/CartController";
import Prices from "@/components/Price/Prices";
import Badge from "@/shared/Badge/Badge";
import ContactInfo from "@/components/Checkout/ContactInfo";
import MySwitch from "@/shared/Switch/MySwitch";
import ShippingMethod from "@/components/Checkout/ShippingMethod";
import Input from "@/shared/Input/Input";
import Label from "@/shared/Label/Label";
import {check} from "@/services/api/shop/coupon";
import {CouponResponse} from "@/services/types/coupon";
import {getDelivery} from "@/services/api/shop/checkout";
import {availableShipping} from "@/utils/shipping";
import {useApiMutation} from "@/hooks/useApiMutation";

const CheckoutPage = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [cart] = useCart();
    const [user] = useUser();
    const [acceptRule, setAcceptRule] = useState(false);
    const [useWallet, setUseWallet] = useState(false);
    const [coupon, setCoupon] = useState<CouponResponse>();
    const [code, setCode] = useState("");
    const [preferredShippingMethod, setShippingMethod] = useState(0);
    const [gateway, setGateway] = useState(1);

    // کاربر مهمان برای پرداخت باید ابتدا وارد شود و پس از ورود به همین صفحه بازگردد.
    // تا زمان مشخص شدن وضعیت احراز هویت، هیچ درخواستی زده نمی‌شود تا خطای ۴۰۱ رخ ندهد.
    const [authorized, setAuthorized] = useState<boolean | null>(null);
    useEffect(() => {
        const ok = isLoggedIn();
        if (!ok) {
            router.replace("/login?callbackUrl=" + encodeURIComponent("/checkout"));
        }
        setAuthorized(ok);
    }, []);

    const {data, isSuccess} = useQuery({
        queryKey: ['cart'],
        queryFn: () => getCart(),
        staleTime: 5000,
        enabled: authorized === true,
    });

    // TanStack Query v5 removed onSuccess/onError from useQuery; side effects live in an effect.
    useEffect(() => {
        if (isSuccess && data) setCart(data);
    }, [isSuccess, data]);

    const {data: address} = useQuery({
        queryKey: ['address'],
        queryFn: () => findActive(),
        staleTime: 5000,
        enabled: authorized === true,
    });

    const {data: deliveries, isSuccess: shippingLoaded, isFetching: shippingFetching} = useQuery({
        queryKey: ['get-shipping-methods'],
        queryFn: () => getDelivery(),
        staleTime: 5000,
        enabled: authorized === true,
    });
    const selectedShipping = availableShipping(deliveries, preferredShippingMethod);
    const shippingMethod = selectedShipping?.id ?? 0;
    const shippingPrice = selectedShipping?.price ?? 0;
    const shippingReady = authorized === true && shippingLoaded && !shippingFetching && !!selectedShipping;

    useEffect(() => {
        if (useWallet) {
            setGateway(1)
        }

    }, [useWallet]);
    useEffect(() => {
        // با انتخاب پرداخت قسطی/اعتباری (دیجی‌پی یا اسنپ‌پی) پرداخت با کیف پول غیرفعال می‌شود
        if (gateway == 3 || gateway == 4 || gateway == 5) {
            setUseWallet(false)
        }

    }, [gateway]);

    const couponMutation = useApiMutation(() => check(code), {
        silent: true,
        onSuccess: (response) => {
            if (response) setCoupon(response);
        },
    });

    // درگاه فقط زمانی نمایش داده می‌شود که همه‌ی محصولات سبد اجازه‌ی آن را داشته باشند.
    // مستقیم از سبد محاسبه می‌شود (نه state پیش‌فرض true در effect) تا قبل از بارگذاری سبد
    // یا برای سبدی که اسنپ‌پی ندارد، API اِلیجیبل اسنپ‌پی بی‌دلیل صدا زده نشود.
    const allowDigipay = useMemo(() => cart.every((item) => item.product?.allow_digipay != 0), [cart]);
    const allowSnappay = useMemo(
        () => cart.length > 0 && cart.every((item) => item.product?.allow_snappay != 0),
        [cart]
    );
    const allowTorobpay = useMemo(
        () => cart.length > 0 && cart.every((item) => item.product?.allow_torobpay == 1),
        [cart]
    );

    const paymentMutation = useApiMutation(
        () => {
            if (gateway === 5 && !torobpayReady) return Promise.reject(new Error("درگاه ترب‌پی برای این سفارش در دسترس نیست یا در حال بررسی است."));
            if (!shippingReady) return Promise.reject(new Error("لطفاً منتظر دریافت روش‌های ارسال بمانید."));
            return paymentRequest(useWallet, shippingMethod, shippingPrice, code, gateway);
        },
        {
            silent: true,
            onSuccess: (response) => {
                if (response.type == "payment") window.location.href = response.path;
                else if (response.type == "paid") router.push("/thank_you_page");
                else router.push("/thank_you_page/limit");
            },
        }
    );

    const walletPaymentMutation = useApiMutation(() => paymentByWallet(), {
        silent: true,
        onSuccess: (response) => {
            router.push(response.type == "paid" ? "/thank_you_page" : "/thank_you_page/limit");
        },
    });

    // پس از هر تغییر در سبد خرید، API چک‌اوت (روش‌های ارسال و هزینه پستی) دوباره فراخوانی می‌شود.
    // اِلیجیبل بودن اسنپ‌پی به‌صورت خودکار با تغییر مبلغ نهایی (که در queryKey است) دوباره اجرا می‌شود.
    async function refreshCheckout() {
        await queryClient.invalidateQueries({ queryKey: ['get-shipping-methods'] });
    }

    async function increaseHandle(selectedColorId: number, guarantyId: number | undefined) {
        const ok = await increaseItem(selectedColorId, guarantyId);
        if (ok) await refreshCheckout();
        return ok;
    }

    async function decreaseHandle(selectedColorId: number, guarantyId: number | undefined) {
        const ok = await decreaseItem(selectedColorId, guarantyId);
        if (ok) await refreshCheckout();
        return ok;
    }

    async function removeHandle(selectedColorId: number, guarantyId: number | undefined) {
        const ok = await removeItem(selectedColorId, guarantyId);
        if (ok) await refreshCheckout();
        return ok;
    }

    const [tabActive, setTabActive] = useState<
        "ContactInfo" | "ShippingAddress" | "ShippingMethod" | "PaymentMethod"
    >("ContactInfo");

    const handleScrollToEl = (id: string) => {
        const mobileElement = document.getElementById(id + "Mobile");
        const element = mobileElement?.getClientRects().length ? mobileElement : document.getElementById(id);
        setTimeout(() => {
            element?.scrollIntoView({behavior: "smooth"});
        }, 80);
    };

    const renderStatusSoldout = () => {
        return (
            <div
                className="rounded-full flex items-center justify-center px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <NoSymbolIcon className="w-3.5 h-3.5"/>
                <span className="mr-1 leading-none">ناموجود</span>
            </div>
        );
    };

    const renderStatusInstock = () => {
        return (
            <div
                className="rounded-full flex items-center justify-center px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <CheckIcon className="w-3.5 h-3.5"/>
                <span className="mr-1 leading-none">  موجود</span>
            </div>
        );
    };

    const renderShippingSelector = () => (
        <ShippingMethod
                                setShippingMethod={setShippingMethod}
                                deliveries={deliveries}
                                shippingMethod={shippingMethod}
                                isActive={tabActive === "ShippingMethod"}
                                onOpenActive={() => {
                                    setTabActive("ShippingMethod");
                                    handleScrollToEl("ShippingMethod");
                                }}
                                onCloseActive={() => {
                                    setTabActive("ShippingAddress");
                                    handleScrollToEl("ShippingAddress");
                                }}
                            />
    );

    const renderProduct = (item: CartResponse, index: number) => {
        let guarantyPrice = 0;
        if (item.guaranty && item.guaranty.free == 0) {
            guarantyPrice = GuarantyPrice(item.color.price) ?? 0;
        }
        // در پرداخت قسطی با دیجی‌پی یا اسنپ‌پی، تخفیف محصول اعمال نمی‌شود
        const hasDiscount = gateway != 3 && gateway != 4 && gateway != 5
            && !!item.color.discountedPrice
            && item.color.discountedPrice > 0
            && item.color.discountedPrice < item.color.price;
        return (
            <div key={index} className="relative flex py-7 first:pt-0 last:pb-0">
                <div className="relative h-24 w-24  shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <Image
                        src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/product/${item.product.image}`}
                        fill
                        alt={item.product.name}
                        className="h-full w-full object-contain object-center"
                        sizes="150px"
                    />
                    <Link href={"product/" + item.product.url} className="absolute inset-0"></Link>
                </div>

                <div className="mr-3 sm:ml-6 flex flex-1 flex-col">
                    <div>
                        <div className="flex justify-between gap-1 flex-col ">
                            <div className="flex-[1.5] ">
                                <h3 className="text-xs md:text-sm font-semibold">
                                    <Link href={"product/" + item.product.url}>{item.product.name}</Link>
                                </h3>
                                <div className="mt-1.5 sm:mt-2.5 flex text-sm text-slate-600 dark:text-slate-300">
                                    <div className="flex items-center gap-x-1.5">
                                        <span>{item.color.title}</span>
                                    </div>
                                    <span className="mx-4 border-l border-slate-200 dark:border-slate-700 "></span>

                                </div>

                            </div>
                            <div className="flex items-center gap-x-1">
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {item.guaranty.name}
                                </span>
                                {
                                    (item.guaranty.free == null || item.guaranty.free) ?
                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            (رایگان)
                                        </span>
                                        :
                                        <span
                                            className={`text-xs text-slate-500 dark:text-slate-400`}>{new Intl.NumberFormat('en-US').format(GuarantyPrice(item.color.price))} تومان </span>
                                }
                            </div>
                            <div className="flex flex-1 sm:flex justify-end">
                                <div className="flex items-center gap-2">
                                    {hasDiscount &&
                                        <del className="text-xs text-red-500">
                                            {item.color.price.toLocaleString()} تومان
                                        </del>
                                    }
                                    <Prices
                                        price={hasDiscount ? item.color.discountedPrice : item.color.price}
                                        className="mt-0.5"/>
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="flex mt-auto pt-4 items-start justify-between text-sm flex-col sm:flex-row gap-1">
                        <div className=" sm:block text-center relative">
                            <CartController className="relative z-10"
                                            defaultValue={item.count}
                                            increaseHandle={() =>
                                                increaseHandle(item.color.id as number, item.guaranty?.id as number)
                                            }
                                            decreaseHandel={() =>
                                                decreaseHandle(item.color.id as number, item.guaranty?.id as number)
                                            }
                                            removeHandle={() =>
                                                removeHandle(item.color.id as number, item.guaranty?.id as number)
                                            }
                            />
                        </div>
                        {!item.hasStock
                            ? renderStatusSoldout()
                            : renderStatusInstock()}
                    </div>
                </div>
            </div>
        );
    };

    const renderSumPrice = () => {
        let sumPrice: number = 0;
        cart?.map((item) => {
            sumPrice += Number(item.color.price * item.count);
        })
        return sumPrice;
    }
    const renderDiscount = () => {
        // با انتخاب اسنپ پی / دیجی پی تخفیف اعمال نمی‌شود
        if (gateway == 3 || gateway == 4 || gateway == 5)
            return 0;
        let sumDiscount: number = 0;
        cart.map((item) => {
            if (item.color.discountedPrice > 0)
                sumDiscount += Number((item.color.price - item.color.discountedPrice) * item.count);
        })
        return sumDiscount;
    }
    const renderDiscountedPrice = () => {

        return sumPrice - sumDiscount + sumGuarantyPrice + shippingPrice;
    }
    const renderCouponDiscount = () => {
        if (!coupon)
            return 0;
        let discountAmount = 0;

        if (coupon.price > 0) {
            // تخفیف ثابت: مستقیماً مبلغ price کم می‌شه
            discountAmount = coupon.price;
        } else if (coupon.percent > 0) {
            // تخفیف درصدی: درصد از مجموع سبد خرید
            discountAmount = (coupon.percent / 100) * couponBase;
        }

        return (gateway == 4 || gateway == 5) ? Math.min(couponBase, Math.round(discountAmount)) : discountAmount;
    }
    const renderAllow = () => {
        let allow: boolean = true;
        cart.map((item) => {
            if (item.color.status == 0 || !item.hasStock) {
                allow = false
            }
        })
        return allow;
    }
    const renderLimit = () => {
        let limit: boolean = false;
        cart.map((item) => {
            if (item.color.status == 2) {
                limit = true
            }
        })
        return limit;
    }
    const renderMaxDeliveryDelay = () => {
        let maxDeliveryDelay: number = 0;
        cart.map((item) => {
            if (item.color.delivery_delay > maxDeliveryDelay)
                maxDeliveryDelay = item.color.delivery_delay
        })
        return maxDeliveryDelay;
    }

    const renderSumGuarantyPrice = () => {
        let sumPrice: number = 0;
        cart.map((item) => {
            if (item.guaranty && item.guaranty.free == 0) {
                const price = GuarantyPrice(item.color.price) ?? 0;
                sumPrice += ((gateway == 4 || gateway == 5) ? Math.round(price) : price) * item.count;
            }
        })
        return sumPrice;
    }

    const renderExtraPrice = () => {
        let extraPrice: number = 0;

        cart?.forEach((item) => {
            const basePrice = item.color.price * item.count;
            const percent = item.product.digipay_extra_price || 0;

            extraPrice += (basePrice * percent) / 100;

        });

        return extraPrice;
    };


    const sumPrice = useMemo(() => renderSumPrice(), [cart]);
    const allow = useMemo(() => renderAllow(), [cart]);
    const limit = useMemo(() => renderLimit(), [cart]);
    const sumGuarantyPrice = useMemo(() => renderSumGuarantyPrice(), [cart, renderSumGuarantyPrice]);
    const sumDiscount = useMemo(() => renderDiscount(), [cart, gateway]);
    const sumDiscountedPrice = useMemo(() => renderDiscountedPrice(), [cart, shippingPrice, gateway, sumGuarantyPrice]);
    const sumSnappayExtraPrice = useMemo(() => cart.reduce((sum, item) => {
        const price = item.color.price;
        const guarantyPrice = item.guaranty?.id && !item.guaranty.free ? Math.round(GuarantyPrice(item.color.price) ?? 0) : 0;
        return sum + Math.round((price + guarantyPrice) * (item.product.snappay_extra_price || 0) / 100) * item.count;
    }, 0), [cart]);
    const sumTorobpayExtraPrice = useMemo(() => cart.reduce((sum, item) => {
        const price = item.color.price;
        const guarantyPrice = item.guaranty?.id && !item.guaranty.free ? Math.round(GuarantyPrice(item.color.price) ?? 0) : 0;
        return sum + Math.round((price + guarantyPrice) * (item.product.torobpay_extra_price || 0) / 100) * item.count;
    }, 0), [cart]);
    const couponBase = sumDiscountedPrice + (gateway == 4 ? sumSnappayExtraPrice : gateway == 5 ? sumTorobpayExtraPrice : 0);
    const couponDiscount = useMemo(() => renderCouponDiscount(), [coupon, couponBase, gateway]);
    const maxDeliveryDelay = useMemo(() => renderMaxDeliveryDelay(), [cart]);
    const sumExtraPrice = useMemo(() => renderExtraPrice(), [cart, shippingPrice]);

    // مبلغی که پس از کسر کیف پول و کد تخفیف باید از درگاه بانکی پرداخت شود.
    // سقف درگاه بانکی ۲۰۰ میلیون تومان است؛ اگر مبلغِ باقیمانده برای درگاه از این سقف بیشتر باشد
    // پرداخت مجاز نیست (چه با کیف پول و چه بدون آن).
    const GATEWAY_LIMIT = 200000000;
    const walletDeduction = useWallet ? (user?.wallet ?? 0) : 0;
    const gatewayPayable = Math.max(0, couponBase - couponDiscount - walletDeduction);
    const exceedsGatewayLimit = gatewayPayable > GATEWAY_LIMIT;

    // مبلغ نهایی قابل پرداخت برای اسنپ‌پی = مجموع بدون تخفیف محصول و پس از کسر کد تخفیف (اسنپ‌پی با کیف پول ترکیب نمی‌شود)
    const snappayBase = cart.reduce((sum, item) => {
        const price = item.color.price;
        const guarantyPrice = item.guaranty?.id && !item.guaranty.free ? Math.round(GuarantyPrice(item.color.price) ?? 0) : 0;
        return sum + (price + guarantyPrice) * item.count;
    }, 0) + sumSnappayExtraPrice + shippingPrice;
    const snappayCouponDiscount = coupon?.price ? coupon.price : snappayBase * (coupon?.percent || 0) / 100;
    const snappayAmount = Math.max(0, snappayBase - Math.round(snappayCouponDiscount));

    // بررسی مجاز بودن پرداخت با اسنپ‌پی بر اساس مبلغ نهایی قابل پرداخت.
    // هر بار که مبلغ نهایی تغییر کند (تغییر روش ارسال یا اعمال کد تخفیف) به‌صورت خودکار دوباره فراخوانی می‌شود.
    const {data: snappay} = useQuery({
        queryKey: ['snappay-eligible', snappayAmount],
        queryFn: () => snappayEligible({amount: snappayAmount}),
        staleTime: 5000,
        enabled: authorized === true && isSuccess && allowSnappay && snappayAmount > 0,
    });

    const torobpayBase = cart.reduce((sum, item) => {
        const price = item.color.price;
        const guarantyPrice = item.guaranty?.id && !item.guaranty.free ? Math.round(GuarantyPrice(item.color.price) ?? 0) : 0;
        return sum + (price + guarantyPrice) * item.count;
    }, 0) + sumTorobpayExtraPrice + shippingPrice;
    const torobpayCouponDiscount = coupon?.price ? coupon.price : torobpayBase * (coupon?.percent || 0) / 100;
    const torobpayAmount = Math.max(0, torobpayBase - Math.round(torobpayCouponDiscount));

    // بررسی مجاز بودن پرداخت با ترب‌پی بر اساس مبلغ نهایی قابل پرداخت.
    // هر بار که مبلغ نهایی تغییر کند (تغییر روش ارسال یا اعمال کد تخفیف) به‌صورت خودکار دوباره فراخوانی می‌شود.
    const {data: torobpay, isFetching: torobpayFetching} = useQuery({
        queryKey: ['torobpay-eligible', torobpayAmount],
        queryFn: () => torobpayEligible({amount: torobpayAmount}),
        staleTime: 0,
        refetchOnMount: "always",
        retry: false,
        enabled: authorized === true && isSuccess && allowTorobpay && torobpayAmount > 0 && torobpayAmount <= 100000000,
    });

    const torobpayReady = allowTorobpay && torobpayAmount <= 100000000 && torobpay?.eligible === true && !torobpayFetching;

    // تا زمان مشخص شدن احراز هویت یا برای کاربر مهمان (که در حال ریدایرکت است) بدنه رندر نمی‌شود
    if (authorized !== true) {
        return (
            <div className="nc-CheckoutPage dark:text-white dark:bg-slate-900">
                <div className="container flex items-center justify-center py-40">
                    <BarLoader color="#fcb415"/>
                </div>
            </div>
        );
    }

    return (
        <div className="nc-CheckoutPage  dark:text-white dark:bg-slate-900">
            {/*<head>*/}
            {/*    <title>پرداخت</title>*/}
            {/*</head>*/}

            <main className="container py-16 lg:pb-28 lg:pt-20 ">
                <div className="mb-16">
                    <h2 className="block text-2xl sm:text-3xl lg:text-4xl font-semibold ">
                        پرداخت
                    </h2>
                    <div
                        className="block mt-3 sm:mt-5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-400">
                        <Link href={"/"} className="">
                            صفحه اصلی
                        </Link>
                        <span className="text-xs mx-1 sm:mx-1.5">/</span>
                        <Link href={"/cart"} className="">
                            سبد خرید
                        </Link>
                        <span className="text-xs mx-1 sm:mx-1.5">/</span>
                        <span className="underline">پرداخت</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
                    {/* ستون راست: آدرس، محصولات و توضیحات */}
                    <div className="space-y-8">
                        <div id="ShippingAddress" className="scroll-mt-24">
                            <ShippingAddress
                                isActive={tabActive === "ShippingAddress"}
                                onOpenActive={() => {
                                    setTabActive("ShippingAddress");
                                    handleScrollToEl("ShippingAddress");
                                }}
                                onCloseActive={() => {
                                    setTabActive("ShippingMethod");
                                    handleScrollToEl("ShippingMethod");
                                }}
                            />
                        </div>
                        <div id="ShippingMethodMobile" className="scroll-mt-24 lg:hidden">{renderShippingSelector()}</div>

                        <div>
                            <h3 className="text-lg font-semibold">مشخصات سفارش</h3>
                            <div className="mt-8 divide-y divide-slate-200/70 dark:divide-slate-700 ">
                                {cart && cart.map(renderProduct)}
                            </div>
                        </div>

                        {address &&
                            <div
                                className={"border rounded-2xl flex flex-col w-full gap-5 p-5 bg-slate-100 dark:bg-black/20"}>
                                <div>
                                    <p className={"text-xs sm:text-sm  text-slate-800 dark:text-white"}>
                                        سفارش شما پس از پرداخت در بازه زمانی
                                        {" "}
                                        {renderMaxDeliveryDelay()}
                                        {" "}
                                        روز کاری ، با توجه به شرایط ارسال اعلامی به ادرس
                                        {" "}
                                        {address?.province?.name} ,
                                        {" "}
                                        {address?.city?.name} ,
                                        {" "}
                                        {address?.address}
                                        {" "}
                                        به کد پستی
                                        {" "}
                                        {address?.zip_code}
                                        {" "}
                                        ارسال خواد شد.
                                    </p>
                                </div>
                            </div>}

                        <div
                            className={"border rounded-2xl hidden lg:flex flex-col w-full gap-5 p-5 bg-slate-100 dark:bg-black/20"}>
                            <div>
                                <strong className={"text-sm sm:text-base"}>
                                    شرایط ارسال کالا
                                </strong>
                            </div>
                            <div>
                                <p className={"text-xs sm:text-sm  text-slate-800 dark:text-white"}>
                                    ۱ . نحوه ارسال کالا پس از پرداخت صورتحساب با هماهنگی و بنا به درخواست خریدار از طریق
                                    باربری، تیپاکس، پست، اسنپ و یا تحویل حضوری درب انبار تجهیزلند امکان‌پذیر می‌باشد
                                </p>
                            </div>
                            <div>
                                <p className={"text-xs sm:text-sm text-slate-800 dark:text-white"}>
                                    ۲ . هزینه ارسال کالا در استان تهران و حومه توسط کارشناسان تجهیزلند پس از پرداخت صورت
                                    حساب کالا به خریدار اعلام می‌گردد و در کلیه شهرستان‌ها به صورت پس کرایه می‌باشد.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ستون چپ: روش ارسال، خلاصه و پرداخت */}
                    <div className="w-full ">
                        <div className="space-y-8">
                            <div id="ShippingMethod" className="hidden scroll-mt-24 lg:block">{renderShippingSelector()}</div>

                            {user && (user.name == null || user.last_name == null || user.national_code == null) &&
                                <div id="ContactInfo" className="scroll-mt-24">
                                    <ContactInfo
                                        isActive={tabActive === "ContactInfo"}
                                        onOpenActive={() => {
                                            setTabActive("ContactInfo");
                                            handleScrollToEl("ContactInfo");
                                        }}
                                        onCloseActive={() => {
                                            setTabActive("PaymentMethod");
                                            handleScrollToEl("PaymentMethod");
                                        }}
                                    />
                                </div>}
                        </div>

                        <div
                            className="mt-10 pt-6 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-slate-700 ">
                            <div className="mt-4  flex justify-end py-2.5">
                                {
                                    allow &&
                                    <Link href={"/checkout/prefactor"}
                                          className={"flex gap-2 items-center  "}>
                                        <IoMdDownload/>
                                        <span>
                                        دریافت پیش فاکتور
                                        </span>
                                    </Link>
                                }
                            </div>
                            <div className="mt-4  flex justify-between py-2.5">
                                <span>نام  </span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                    {user?.name}
                                </span>
                            </div>
                            <div className="flex justify-between py-2.5">
                                <span>نام خانوادگی</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                    {user?.last_name}
                                </span>
                            </div>

                            <div className="flex justify-between py-2.5">
                                <span>زمان آماده سازی</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                    {maxDeliveryDelay} روز
                                </span>
                            </div>

                            <div className="flex justify-between py-2.5">
                                <span>محصولات</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                    {sumPrice.toLocaleString()} تومان
                                </span>
                            </div>

                            <div className="flex justify-between py-2.5">
                                <span> هزینه ارسال  </span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                    {shippingPrice == 0 ? "(هزینه ارسال با مشتری)" : shippingPrice.toLocaleString() + " تومان "}
                                </span>
                            </div>

                            <div className="flex justify-between py-2.5">
                                <span> تخفیف  </span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                    {sumDiscount.toLocaleString()} تومان
                                </span>
                            </div>
                            <div className="flex justify-between py-4">
                                <span>مجموع قیمت گارانتی</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                        {sumGuarantyPrice.toLocaleString()} تومان
                                    </span>
                            </div>
                            {(gateway == 3 || gateway == 4 || gateway == 5) && <div className="flex justify-between py-4">
                                <span> هزینه پرداخت قسطی    </span>
                                <span className="font-semibold text-slate-900 dark:text-slate-200">
                                        {(gateway == 4 ? sumSnappayExtraPrice : gateway == 5 ? sumTorobpayExtraPrice : sumExtraPrice).toLocaleString()} تومان
                                    </span>
                            </div>}
                            {gateway == 3 ? <div
                                className="flex justify-between font-semibold text-slate-900 dark:text-slate-200 text-base pt-4">
                                <span> مجموع  </span>
                                <span>
                                    {(sumDiscountedPrice + sumExtraPrice).toLocaleString()} تومان
                                </span>
                            </div> : <div
                                className="flex justify-between font-semibold text-slate-900 dark:text-slate-200 text-base pt-4">
                                <span> مجموع  </span>
                                <span>
                                    {couponBase.toLocaleString()} تومان
                                </span>
                            </div>}
                            <div
                                className="flex justify-between font-semibold text-slate-900 dark:text-slate-200 text-base pt-4">
                                <div className={"flex items-center gap-1"}>
                                    موجودی کیف پول
                                    <Link className={"text-green-600 text-xs"} href={"/account-wallet"}>
                                        (
                                        افزایش موجودی
                                        )
                                    </Link>
                                </div>
                                <span>
                                    {(user?.wallet ?? 0).toLocaleString()} تومان
                                </span>
                            </div>
                            <hr className={"mt-4"}/>

                            <div className={"mt-4"}>
                                <Label className="text-sm">کد تخفیف</Label>
                                <div className="flex mt-1.5">
                                    <Input sizeClass="h-10 px-4 py-3" className="flex-1" value={code} onChange={(e) => {
                                        setCode(e.target.value)
                                    }}/>
                                    <button
                                        onClick={() => couponMutation.mutate()}
                                        className="text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 rounded-2xl px-4 mr-3 font-medium text-sm bg-neutral-200/70 dark:bg-neutral-700 dark:hover:bg-neutral-800 w-24 flex justify-center items-center transition-colors">
                                        اعمال
                                    </button>
                                </div>
                                {(coupon && couponDiscount > 0) && <div className={" mt-1.5"}>
                                    <Alert type={"success"}>
                                        کد تخفیف اعمال شد و مبلغ {couponDiscount} از سفارش شما کم شد
                                    </Alert>
                                </div>}
                            </div>

                            <div
                                className="flex justify-between font-semibold text-slate-900 dark:text-slate-200 text-base pt-8">
                                <div className={"flex items-center gap-2"}>
                                    <Image src={walletIcon} alt="کیف پول" className="w-8 h-8 object-contain"/>
                                    پرداخت با موجودی کیف پول
                                </div>
                                <span>
                                      <MySwitch
                                          label=" "
                                          desc=" "
                                          enabled={!useWallet}
                                          disabled={gateway == 3 || gateway == 4 || gateway == 5}
                                          onChange={() => {
                                              setUseWallet(!useWallet)
                                          }}
                                      />
                                </span>
                            </div>
                            {
                                gateway == 3 &&
                                <div className="mt-3">
                                    <Alert type={"warning"}>
                                        در صورت انتخاب پرداخت با دیجی پی، امکان استفاده از موجودی کیف پول وجود ندارد
                                    </Alert>
                                </div>
                            }
                            {
                            gateway == 4 &&
                            <div className="mt-3">
                                <Alert type={"warning"}>
                                    در صورت انتخاب پرداخت با اسنپ پی، امکان استفاده از موجودی کیف پول وجود ندارد و تخفیف کالاها اعمال نمی‌شود
                                </Alert>
                            </div>
                        }
                            {
                                useWallet ?
                                    <>
                                        <div>
                                            مبلغ
                                            {" "}
                                            {(user?.wallet ?? 0).toLocaleString()} تومان
                                            از سفارش شما کسر میگردد
                                        </div>
                                        <div>
                                            مبلغ قابل پرداخت :
                                            {
                                                (
                                                    (couponBase - couponDiscount - (user?.wallet ?? 0)) > 0 ?
                                                        (couponBase - couponDiscount - (user?.wallet ?? 0))
                                                        :
                                                        0
                                                ).toLocaleString()} تومان
                                        </div>
                                    </>
                                    :
                                    couponDiscount > 0 ?
                                        <div>
                                            مبلغ قابل پرداخت :
                                            {
                                                (
                                                    (couponBase - couponDiscount) > 0 ?
                                                        (couponBase - couponDiscount)
                                                        :
                                                        0
                                                ).toLocaleString()} تومان
                                        </div>
                                        : null
                            }
                        </div>


                        {allowDigipay && <div
                            className="flex justify-between font-semibold text-slate-900 dark:text-slate-200 text-base pt-8">
                            <div className={"flex items-center gap-2"}>
                                <Image src={digipayIcon} alt="دیجی پی" className="w-8 h-8 object-contain"/>
                                پرداخت با دیجی پی
                            </div>
                            <span>
                                      <MySwitch
                                          label=" "
                                          desc=" "
                                          enabled={gateway != 3}
                                          onChange={() => {
                                              setGateway(gateway != 3 ? 3 : 1)
                                          }}
                                      />
                                </span>
                        </div>}
                        {allowSnappay && snappay?.eligible && (
                            <div
                                className="flex items-center justify-between gap-3 font-semibold text-slate-900 dark:text-slate-200 text-base pt-8">
                                <div className="flex items-center gap-2">
                                    <div className="relative w-8 h-8 shrink-0">
                                        <Image
                                            src={snappBoxLogo}
                                            alt="اسنپ‌پی"
                                            fill
                                            className="object-contain"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <strong className="text-base text-slate-900 dark:text-slate-200">
                                            {snappay.title_message}
                                        </strong>
                                        <span className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                                            {snappay.description}
                                        </span>
                                    </div>
                                </div>
                                <span className="shrink-0">
                                      <MySwitch
                                          label=" "
                                          desc=" "
                                          enabled={gateway != 4}
                                          onChange={() => {
                                              setGateway(gateway != 4 ? 4 : 1)
                                          }}
                                      />
                                </span>
                            </div>
                        )}
                        <TorobPayOption offer={allowTorobpay ? torobpay : undefined} selected={gateway === 5}
                            onChange={() => { setGateway(gateway === 5 ? 1 : 5); setUseWallet(false); }}/>
                        {gateway === 5 && !torobpayReady && <p className="mt-3 text-sm text-red-500">درگاه ترب‌پی در حال بررسی است یا برای این سفارش در دسترس نیست.</p>}

                        <ButtonPrimary className="mt-8 w-full" onClick={() => paymentMutation.mutate()}
                                       loading={paymentMutation.isPending}
                                       disabled={(gateway === 5 && !torobpayReady) || !shippingReady || !allow || !acceptRule || sumDiscountedPrice <= 0 ||
                                           exceedsGatewayLimit
                                       }>پرداخت</ButtonPrimary>

                        {/*<ButtonPrimary className="mt-4 w-full" onClick={() => walletPaymentMutation.mutate()}*/}
                        {/*               disabled={sumDiscountedPrice > (user?.wallet ?? 0) || !allow || !acceptRule || sumDiscountedPrice <= 0}>*/}
                        {/*پرداخت با کیف پول*/}
                        {/*</ButtonPrimary>*/}

                        {
                            exceedsGatewayLimit &&
                            <div
                                className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                                <ExclamationTriangleIcon
                                    className="mt-0.5 h-6 w-6 shrink-0 text-amber-500"/>
                                <p className="text-xs leading-6 text-amber-800 dark:text-amber-200 sm:text-sm">
                                    برای سفارش‌های با مبلغ بیش از ۲۰۰ میلیون تومان، به دلیل محدودیت سقف درگاه بانکی،
                                    امکان
                                    پرداخت مستقیم از طریق بانک وجود ندارد. لطفاً کیف پول خود را در هر نوبت تا سقف ۲۰۰
                                    میلیون
                                    تومان شارژ کنید و سپس پرداخت را با استفاده از موجودی کیف پول انجام دهید.
                                </p>
                            </div>
                        }
                        <div className={"flex items-center gap-2 mt-5 justify-center"}>
                            {/*
                              چک‌باکس کنترل‌شده است؛ قبلا uncontrolled بود و مرورگر (مثلا با برگشت از صفحه قوانین)
                              تیک را بازیابی می‌کرد در حالی که acceptRule هنوز false بود و دکمه پرداخت فعال نمی‌شد.
                            */}
                            <Checkbox name={"rule"} checked={acceptRule} onChange={setAcceptRule}/>
                            <label htmlFor={"rule"} className={"cursor-pointer select-none"}>با
                                {" "}
                                <Link className={"text-[#fcb415] font-bold"} href={"/page/rule"}>
                                    قوانین
                                </Link>
                                {" "}
                                سایت موافقم</label>
                        </div>
                        <div className={"flex justify-center mt-5"}>
                            {!acceptRule &&
                                <Badge color={"red"} name={" برای ثبت سفارش ابتدا باید با قوانین سایت موافقت کنید"}>
                                </Badge>}
                        </div>
                        {
                            !allow &&
                            <Alert containerClassName={"justify-center mt-4"} type={"error"}>محصول غیرفعال یا ناموجود در
                                سبد خرید موجود میباشد </Alert>
                        } {
                        limit &&
                        <Alert containerClassName={" justify-center mt-4"} type={"warning"}>محصول محدود کننده در سبد
                            خرید موجود میباشد . پس از تایید مدیریت امکان پرداخت وجود دارد </Alert>
                    }

                    </div>
                </div>

                {/* شرایط ارسال کالا در موبایل، در انتهای صفحه */}
                <div
                    className={"border rounded-2xl flex lg:hidden flex-col w-full gap-5 p-5 mt-8 bg-slate-100 dark:bg-black/20"}>
                    <div>
                        <strong className={"text-sm sm:text-base"}>
                            شرایط ارسال کالا
                        </strong>
                    </div>
                    <div>
                        <p className={"text-xs sm:text-sm  text-slate-800 dark:text-white"}>
                            ۱ . نحوه ارسال کالا پس از پرداخت صورتحساب با هماهنگی و بنا به درخواست خریدار از طریق باربری،
                            تیپاکس، پست، اسنپ و یا تحویل حضوری درب انبار تجهیزلند امکان‌پذیر می‌باشد
                        </p>
                    </div>
                    <div>
                        <p className={"text-xs sm:text-sm text-slate-800 dark:text-white"}>
                            ۲ . هزینه ارسال کالا در استان تهران و حومه توسط کارشناسان تجهیزلند پس از پرداخت صورت حساب
                            کالا به خریدار اعلام می‌گردد و در کلیه شهرستان‌ها به صورت پس کرایه می‌باشد.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CheckoutPage;
