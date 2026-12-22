"use client";

import {useId, useState} from "react";
import {useIsFetching} from "@tanstack/react-query";
import {LuCheck, LuLoaderCircle, LuRotateCcw} from "react-icons/lu";
import {ProductResponse} from "@/services/types/product";
import {
    groupChangeDigipay, groupChangeSnappay, groupChangeTorobpay,
    groupChangeDigipayPercent, groupChangeSnappayPercent, groupChangeTorobpayPercent,
} from "@/services/api/admin/product";
import {useApiMutation} from "@/hooks/useApiMutation";

export type Gateway = "digipay" | "snappay" | "torobpay";
export const tableKey = ["table", "/admin/product/installment"];
export const gateways: {gateway: Gateway; label: string; accent: string}[] = [
    {gateway: "digipay", label: "دیجی‌پی", accent: "bg-blue-500"},
    {gateway: "snappay", label: "اسنپ‌پی", accent: "bg-emerald-500"},
    {gateway: "torobpay", label: "ترب‌پی", accent: "bg-rose-500"},
];

export default function GatewayEditor({product, gateway, label, refresh}: {
    product: ProductResponse;
    gateway: Gateway;
    label: string;
    refresh: () => void;
}) {
    const inputId = useId();
    const savedPercent = Number(product[`${gateway}_extra_price`] ?? 0);
    const [percent, setPercent] = useState(String(savedPercent));
    const fetching = useIsFetching({queryKey: tableKey});
    const enabled = Number(product[`allow_${gateway}`]) === 1;
    const valid = percent.trim() !== "" && Number.isInteger(Number(percent)) && Number(percent) >= 0 && Number(percent) <= 100;
    const changed = Number(percent) !== savedPercent || percent.trim() === "";
    const colorPrices = (product.colors ?? []).map(color => Number(color.price))
        .filter(price => Number.isFinite(price) && price > 0);
    const basePrice = colorPrices.length > 0 ? Math.min(...colorPrices) : null;
    const hasMultiplePrices = new Set(colorPrices).size > 1;
    const finalPrice = basePrice !== null && valid
        ? basePrice + Math.round(basePrice * Number(percent) / 100) : null;
    const formatPrice = (price: number) => `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;

    const statusMutation = useApiMutation((value: number) => {
        const ids = [product.id];
        if (gateway === "digipay") return groupChangeDigipay({ids, digipay: value});
        if (gateway === "snappay") return groupChangeSnappay({ids, snappay: value});
        return groupChangeTorobpay({ids, torobpay: value});
    }, {onSuccess: refresh, successMessage: `وضعیت ${label} ذخیره شد`});

    const percentMutation = useApiMutation((value: number) => {
        const dto = {ids: [product.id], percent: value};
        if (gateway === "digipay") return groupChangeDigipayPercent(dto);
        if (gateway === "snappay") return groupChangeSnappayPercent(dto);
        return groupChangeTorobpayPercent(dto);
    }, {onSuccess: refresh, successMessage: `درصد ${label} ذخیره شد`});

    const busy = statusMutation.isPending || percentMutation.isPending || fetching > 0;

    return (
        <div className={`min-w-[190px] rounded-xl border p-3 text-right transition-colors ${changed ? "border-amber-300 bg-amber-50/50" : "border-slate-200 bg-slate-50/60"}`}>
            <div className="mb-3 flex items-center justify-between gap-3">
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${enabled ? "text-emerald-700" : "text-slate-500"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${enabled ? "bg-emerald-500" : "bg-slate-300"}`}/>
                    {enabled ? "فعال" : "غیرفعال"}
                </span>
                <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={`فعال‌سازی ${label} برای ${product.name}`}
                    disabled={busy}
                    onClick={() => statusMutation.mutate(enabled ? 0 : 1)}
                    className={`relative h-6 w-10 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100 disabled:cursor-wait disabled:opacity-50 ${enabled ? "bg-teal-600" : "bg-slate-300"}`}
                    dir="ltr"
                >
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${enabled ? "left-5" : "left-1"}`}/>
                </button>
            </div>
            <form onSubmit={event => {
                event.preventDefault();
                if (valid && changed && !busy) percentMutation.mutate(Number(percent));
            }}>
                <label htmlFor={inputId} className="mb-1.5 block text-[11px] font-medium text-slate-500">درصد افزایش قیمت</label>
                <div className="flex items-center gap-1.5">
                    <div className="relative min-w-0 flex-1">
                        <input
                            id={inputId}
                            type="number"
                            min={0}
                            max={100}
                            step={1}
                            value={percent}
                            disabled={busy}
                            aria-label={`درصد ${label} برای ${product.name}`}
                            aria-invalid={!valid}
                            aria-describedby={`${inputId}-hint`}
                            onChange={event => setPercent(event.target.value)}
                            onKeyDown={event => {
                                if (event.key === "Escape") setPercent(String(savedPercent));
                            }}
                            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-2 pl-6 text-center text-sm font-semibold tabular-nums text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 disabled:opacity-60"
                        />
                        <span className="pointer-events-none absolute left-2 top-2 text-sm text-slate-400">٪</span>
                    </div>
                    <button type="submit" disabled={busy || !valid || !changed}
                            aria-label={`ذخیره درصد ${label} برای ${product.name}`}
                            className="inline-flex h-9 items-center gap-1 rounded-lg bg-teal-700 px-2.5 text-xs font-medium text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100 disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-400">
                        {percentMutation.isPending ? <LuLoaderCircle className="h-3.5 w-3.5 animate-spin"/> : <LuCheck className="h-3.5 w-3.5"/>}
                        ثبت
                    </button>
                    {changed && <button type="button" title="لغو تغییر" aria-label={`لغو تغییر درصد ${label} برای ${product.name}`}
                                        disabled={busy} onClick={() => setPercent(String(savedPercent))}
                                        className="rounded-md p-1 text-slate-500 hover:bg-white focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-50">
                        <LuRotateCcw className="h-3.5 w-3.5"/>
                    </button>}
                </div>
                <p id={`${inputId}-hint`} role={!valid ? "alert" : undefined} className={`mt-1.5 min-h-4 text-[10px] ${!valid ? "text-rose-600" : changed ? "text-amber-700" : "text-slate-400"}`}>
                    {!valid ? "عدد صحیح بین ۰ تا ۱۰۰ وارد کنید" : changed ? "تغییر ثبت نشده" : "درصد فعلی · ۰ تا ۱۰۰"}
                </p>
            </form>
            <dl className="mt-2 space-y-2 border-t border-slate-200 pt-3 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <dt className="text-slate-500">قیمت اصلی{hasMultiplePrices ? " (از)" : ""}</dt>
                    <dd className="font-medium tabular-nums text-slate-700">{basePrice !== null ? formatPrice(basePrice) : "قیمت ثبت نشده"}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <dt className="text-slate-500">پس از افزایش{hasMultiplePrices ? " (از)" : ""}</dt>
                    <dd className="font-semibold tabular-nums text-teal-700">{finalPrice !== null ? formatPrice(finalPrice) : "—"}</dd>
                </div>
            </dl>
        </div>
    );
}
