import MySwitch from "@/shared/Switch/MySwitch";
import type {TorobpayOffer} from "@/services/api/shop/payment";

export default function TorobPayOption({offer, selected, onChange}: {
    offer?: TorobpayOffer; selected: boolean; onChange: () => void;
}) {
    if (!offer?.eligible) return null;
    return (
        <div className="flex items-center justify-between gap-3 pt-8 text-slate-900 dark:text-slate-200">
            <div className="min-w-0">
                <p className="text-base font-semibold text-red-600">{offer.title_message || "پرداخت اعتباری با ترب‌پی"}</p>
                {offer.description && <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">{offer.description}</p>}
            </div>
            <MySwitch label="" ariaLabel="پرداخت با ترب‌پی" desc="" className="shrink-0" enabled={!selected} onChange={onChange}/>
        </div>
    );
}
