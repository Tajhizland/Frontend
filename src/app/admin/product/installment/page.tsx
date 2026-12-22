"use client";

import {useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {LuCreditCard, LuImage, LuPencil} from "react-icons/lu";
import {BsCoin} from "react-icons/bs";
import ColorPriceModal from "@/components/Product/ColorPriceModal";
import Breadcrump from "@/components/Breadcrumb/Breadcrump";
import Panel from "@/shared/Panel/Panel";
import PageTitle from "@/shared/PageTitle/PageTitle";
import Table from "@/shared/Table/Table";
import {defineActions, defineColumns} from "@/shared/Table/types";
import {ProductResponse} from "@/services/types/product";
import {productInstallmentTable} from "@/services/api/admin/product";
import GatewayEditor, {gateways, tableKey} from "./GatewayEditor";

function ProductThumbnail({product}: {product: ProductResponse}) {
    const [failed, setFailed] = useState(false);
    const image = product.images?.[0]?.url;
    return <Link href={`/admin/product/edit/${product.id}`} aria-label={`ویرایش ${product.name}`}
                 className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white p-2 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-teal-500">
        {image && !failed ? <Image src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/product/${image}`}
                                  alt={product.name} width={72} height={72} className="h-full w-full object-contain"
                                  onError={() => setFailed(true)}/>
            : <span className="flex flex-col items-center gap-1 text-[10px] text-slate-400"><LuImage className="h-6 w-6"/>بدون تصویر</span>}
    </Link>;
}

const columns = defineColumns<ProductResponse>([
    {key: "images", header: "تصویر", filter: false, sortable: false,
        render: row => <ProductThumbnail key={row.images?.[0]?.url ?? row.id} product={row}/>},
    {key: "id", header: "شناسه"},
    {key: "name", header: "نام محصول", render: row => <div className="min-w-[220px] max-w-[340px] text-right">
        <Link href={`/admin/product/edit/${row.id}`} className="font-semibold leading-7 text-slate-800 hover:text-teal-700 focus-visible:ring-2 focus-visible:ring-teal-500">{row.name}</Link>
        <p className="mt-1 text-xs text-slate-400">{row.brand_name || "بدون برند"}</p>
    </div>},
    {key: "category", header: "دسته‌بندی", render: row => <span className="inline-block min-w-24 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600">{row.category || "—"}</span>},
    ...gateways.map(({gateway, label}) => ({
        key: `allow_${gateway}` as keyof ProductResponse,
        header: label,
        filter: "select" as const,
        options: [{label: "فعال", value: 1}, {label: "غیرفعال", value: 0}],
        render: (row: ProductResponse, helpers: {refresh: () => void}) => (
            <GatewayEditor key={`${row.id}-${gateway}-${row[`${gateway}_extra_price`] ?? 0}`}
                           product={row} gateway={gateway} label={label} refresh={helpers.refresh}/>
        ),
    })),
]);

export default function Page() {
    const [priceProductId, setPriceProductId] = useState<number>();
    const actions = defineActions<ProductResponse>([
        {label: <><LuPencil className="h-3.5 w-3.5"/>ویرایش</>, title: "ویرایش اطلاعات محصول", href: row => `/admin/product/edit/${row.id}`},
        {label: <><BsCoin className="h-3.5 w-3.5"/>ویرایش قیمت</>, title: "ویرایش سریع قیمت رنگ‌ها", onClick: row => setPriceProductId(row.id)},
    ]);

    return (
        <>
            <ColorPriceModal open={priceProductId !== undefined} productId={priceProductId}
                             onClose={() => setPriceProductId(undefined)}/>
            <Breadcrump breadcrumb={[{title: "محصولات", href: "product"}, {title: "محصولات قسطی", href: "product/installment"}]}/>
            <Panel>
                <PageTitle>محصولات قسطی</PageTitle>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-100 bg-gradient-to-l from-teal-50 to-white p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                        <span className="rounded-xl bg-white p-2.5 text-teal-700 shadow-sm"><LuCreditCard className="h-5 w-5"/></span>
                        <div>
                            <h2 className="text-sm font-bold text-slate-800">مدیریت درگاه‌ها و درصد افزایش قیمت</h2>
                            <p className="mt-1.5 max-w-xl text-xs leading-6 text-slate-500">وضعیت هر درگاه با کلید آن ذخیره می‌شود. برای تغییر درصد، عدد جدید را وارد کنید و «ثبت» را بزنید.</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {gateways.map(({gateway, label, accent}) => <span key={gateway} className="inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600"><span className={`h-2 w-2 rounded-full ${accent}`}/>{label}</span>)}
                    </div>
                </div>
                <p className="text-xs leading-6 text-slate-500">فهرست محصولاتی که حداقل یک درگاه قسطی فعال دارند؛ با غیرفعال‌کردن آخرین درگاه، محصول از این فهرست خارج می‌شود.</p>
                <Table fetcher={productInstallmentTable} queryKey={tableKey} columns={columns} actions={actions}
                       emptyText="محصولی با این فیلترها پیدا نشد. فیلترها را پاک کنید یا یک درگاه قسطی برای محصول فعال کنید."/>
            </Panel>
        </>
    );
}
