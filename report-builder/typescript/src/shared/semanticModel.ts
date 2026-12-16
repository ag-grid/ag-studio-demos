import type {
    AgDataShape,
    AgDataSourceDefinition,
    AgDataSourcesDefinition,
    AgSemanticModelField,
    AgSemanticModelItem,
} from 'ag-studio';

type DataSource = AgDataSourcesDefinition['sources'][number];

/** Foreign keys that only join one table to another, so analysts never pick them. */
const JOIN_KEYS = new Set([
    'orders.customer_id',
    'orders.store_id',
    'order_items.order_id',
    'order_items.product_id',
    'shipments.order_id',
    'return_costs.subcategory',
]);

const fields = (fieldIds: string[]): AgSemanticModelField[] => fieldIds.map((fieldId) => ({ type: 'field', fieldId }));

const calendarLevels = (bucketIds: string[]): AgSemanticModelField[] =>
    bucketIds.map((bucketId) => ({ type: 'field', hierarchyId: 'calendar', bucketId }));

/**
 * The Report Builder's fields grouped by business area rather than by table, each area leading
 * with its measures. Groups that match a table keep the table's id, so fields users created in the
 * default model's group stay in it.
 */
export const reportBuilderSemanticModel: AgSemanticModelItem[] = [
    {
        type: 'group',
        id: 'sales',
        name: 'Sales',
        children: [
            ...fields([
                'net_sales',
                'gross_sales',
                'discount_amount',
                'COGS',
                'gross_margin',
                'gross_margin_percentage',
                'gross_margin_pct',
                'average_order_value',
            ]),
            {
                type: 'group',
                id: 'order_items',
                name: 'Order Lines',
                children: fields([
                    'order_items.order_item_id',
                    'order_items.quantity',
                    'order_items.unit_price',
                    'order_items.discount_pct',
                    'order_items.tax_rate',
                    'line_gross',
                    'line_discount_amount',
                    'line_net',
                    'line_cogs',
                    'line_margin',
                ]),
            },
        ],
    },
    {
        type: 'group',
        id: 'orders',
        name: 'Orders',
        children: fields([
            'order_count',
            'orders.order_id',
            'orders.order_datetime',
            'order_month',
            'orders.channel',
            'orders.status',
            'order_status_group',
            'is_closed',
            'orders.payment_method',
            'orders.currency',
            'orders.promo_code',
            'orders.notes',
        ]),
    },
    {
        type: 'group',
        id: 'customers',
        name: 'Customers',
        children: fields([
            'active_customers',
            'customers.customer_id',
            'customers.customer_name',
            'customers.segment',
            'customers.region',
            'customers.signup_date',
            'customers.is_active',
            'customers.marketing_opt_in',
        ]),
    },
    {
        type: 'group',
        id: 'products',
        name: 'Products',
        children: fields([
            'products.product_id',
            'products.product_name',
            'products.category',
            'products.subcategory',
            'products.brand',
            'products.launch_date',
            'products.list_price',
            'products.unit_cost',
            'products.is_discontinued',
        ]),
    },
    {
        type: 'group',
        id: 'stores',
        name: 'Stores',
        children: fields([
            'stores.store_id',
            'stores.store_name',
            'stores.store_type',
            'stores.region',
            'stores.city',
            'stores.opened_date',
        ]),
    },
    {
        type: 'group',
        id: 'shipments',
        name: 'Fulfilment',
        children: fields([
            'on_time_rate',
            'delay_rate',
            'avg_ship_to_delivery_days',
            'shipped_orders',
            'delivered_orders',
            'on_time_deliveries',
            'delivered_not_returned_orders',
            'shipments.shipment_id',
            'shipments.carrier',
            'delivery_status',
            'shipments.ship_datetime',
            'shipments.delivery_datetime',
            'shipments.delayed',
            'ship_to_delivery_days',
            'order_to_ship_hours',
        ]),
    },
    {
        type: 'group',
        id: 'returns',
        name: 'Returns',
        children: [
            ...fields([
                'return_rate',
                'returned_lines',
                'returned_orders',
                'return_value',
                'return_margin_impact',
                'order_items.returned',
                'order_items.return_reason',
                'return_refunds',
                'return_shipping',
                'return_write_offs',
            ]),
            {
                type: 'group',
                id: 'return_costs',
                name: 'Monthly Return Costs',
                children: fields([
                    'return_costs.period',
                    'subcategories.subcategory',
                    'return_costs.return_reason',
                    'return_costs.refunds',
                    'return_costs.shipping',
                    'return_costs.write_offs',
                ]),
            },
        ],
    },
    {
        type: 'group',
        id: 'calendar',
        name: 'Calendar',
        children: calendarLevels([
            'year',
            'quarter',
            'month',
            'week',
            'day',
            'monthOfYear',
            'dayOfWeek',
            'hour',
            'minute',
        ]),
    },
];

const hasTables = (source: DataSource): source is AgDataSourceDefinition<AgDataShape> => 'tables' in source;

/** `data` with the join keys hidden, leaving the shared dataset the other demos read untouched. */
export function withJoinKeysHidden(data: AgDataSourcesDefinition): AgDataSourcesDefinition {
    return {
        ...data,
        sources: data.sources.map((source) => {
            if (!hasTables(source)) return source;
            return {
                ...source,
                tables: source.tables.map((table) => ({
                    ...table,
                    fields: table.fields.map((tableField) =>
                        JOIN_KEYS.has(`${table.id}.${tableField.id}`) ? { ...tableField, hide: true } : tableField
                    ),
                })),
            };
        }),
    };
}
