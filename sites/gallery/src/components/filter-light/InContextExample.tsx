import { FilterLight, type FilterLightFilter } from 'filter-light'

// An order list on a light admin page.
interface Order {
  id: string
  customer: string
  total: string
  status: 'Paid' | 'Delivered' | 'Refunded'
}

const ORDERS: Order[] = [
  { id: '#4821', customer: 'Mara Ortiz', total: '$128.00', status: 'Paid' },
  { id: '#4820', customer: 'Sam Lee', total: '$42.50', status: 'Delivered' },
  { id: '#4819', customer: 'Ana Ruiz', total: '$310.00', status: 'Refunded' },
  { id: '#4818', customer: 'Jon Park', total: '$76.20', status: 'Paid' },
  { id: '#4817', customer: 'Ivy Chen', total: '$19.99', status: 'Delivered' },
  { id: '#4816', customer: 'Leo Grant', total: '$54.00', status: 'Delivered' },
]

const FILTERS: FilterLightFilter<Order>[] = [
  { id: 'delivered', label: 'Hide delivered', match: (o) => o.status === 'Delivered' },
  { id: 'refunded', label: 'Hide refunded', match: (o) => o.status === 'Refunded' },
]

export function InContextExample() {
  return (
    <div className="flp-light">
      <div className="flp-light-head">
        <b>Orders</b>
        <span>Today</span>
      </div>
      <FilterLight
        theme="light"
        hue={150}
        items={ORDERS}
        getKey={(o) => o.id}
        filters={FILTERS}
        label="Hide orders"
        listLabel="Orders"
        renderItem={(o) => (
          <div className="flp-order">
            <span className="flp-order-id">{o.id}</span>
            <span className="flp-order-name">{o.customer}</span>
            <span className="flp-order-status" data-status={o.status}>
              {o.status}
            </span>
            <span className="flp-order-total">{o.total}</span>
          </div>
        )}
      />
    </div>
  )
}
