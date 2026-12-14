"use client";

import Breadcrump from "@/components/Breadcrumb/Breadcrump";
import Panel from "@/shared/Panel/Panel";
import PageTitle from "@/shared/PageTitle/PageTitle";
import Table from "@/shared/Table/Table";
import {defineActions, defineColumns} from "@/shared/Table/types";
import {ProductResponse} from "@/services/types/product";
import {
    productInstallmentTable, groupChangeDigipay, groupChangeSnappay, groupChangeTorobpay,
} from "@/services/api/admin/product";
import {useApiMutation} from "@/hooks/useApiMutation";
import {useIsFetching} from "@tanstack/react-query";

type Gateway = "digipay" | "snappay" | "torobpay";
const tableKey = ["table", "/admin/product/installment"];

function GatewayCheckbox({product, gateway, label, refresh}: {
    product: ProductResponse;
    gateway: Gateway;
    label: string;
    refresh: () => void;
}) {
    const fetching = useIsFetching({queryKey: tableKey});
    const mutation = useApiMutation((enabled: number) => {
        const ids = [product.id];
        if (gateway === "digipay") return groupChangeDigipay({ids, digipay: enabled});
        if (gateway === "snappay") return groupChangeSnappay({ids, snappay: enabled});
        return groupChangeTorobpay({ids, torobpay: enabled});
    }, {onSuccess: refresh, successMessage: "وضعیت درگاه ذخیره شد"});

    return (
        <input
            type="checkbox"
            aria-label={`${label} برای ${product.name}`}
            checked={Number(product[`allow_${gateway}`]) === 1}
            disabled={mutation.isPending || fetching > 0}
            onChange={(event) => mutation.mutate(event.target.checked ? 1 : 0)}
            className="h-5 w-5 cursor-pointer rounded border-slate-300 accent-teal-600 disabled:cursor-wait disabled:opacity-50"
        />
    );
}

const gateways: {gateway: Gateway; label: string}[] = [
    {gateway: "digipay", label: "دیجی‌پی"},
    {gateway: "snappay", label: "اسنپ‌پی"},
    {gateway: "torobpay", label: "ترب‌پی"},
];

const columns = defineColumns<ProductResponse>([
    {key: "id", header: "شناسه"},
    {key: "name", header: "نام محصول"},
    {key: "category", header: "دسته‌بندی"},
    ...gateways.map(({gateway, label}) => ({
        key: `allow_${gateway}` as keyof ProductResponse,
        header: label,
        filter: "select" as const,
        options: [{label: "فعال", value: 1}, {label: "غیرفعال", value: 0}],
        render: (row: ProductResponse, helpers: {refresh: () => void}) => (
            <GatewayCheckbox product={row} gateway={gateway} label={label} refresh={helpers.refresh}/>
        ),
    })),
]);

const actions = defineActions<ProductResponse>([
    {label: "ویرایش محصول", href: (row) => `/admin/product/edit/${row.id}`},
]);

export default function Page() {
    return (
        <>
            <Breadcrump breadcrumb={[{title: "محصولات", href: "product"}, {title: "محصولات قسطی", href: "product/installment"}]}/>
            <Panel>
                <PageTitle>محصولات قسطی</PageTitle>
                <p className="mb-5 text-sm text-slate-500">
                    محصولاتی که حداقل یک درگاه قسطی فعال دارند. با تغییر تیک هر درگاه، وضعیت آن ذخیره می‌شود.
                </p>
                <Table fetcher={productInstallmentTable} queryKey={tableKey} columns={columns} actions={actions}/>
            </Panel>
        </>
    );
}
