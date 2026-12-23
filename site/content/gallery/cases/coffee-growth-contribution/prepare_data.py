#!/usr/bin/env python3
"""Aggregate the raw Maven Roasters transactions into the work's static data.ts.

Usage:
    python prepare_data.py [path/to/coffee-shop-sales-revenue.csv] [output.ts]

The raw file is pipe-delimited: 149,116 transactions, 2023-01-01 .. 2023-06-30,
3 stores (Astoria, Hell's Kitchen, Lower Manhattan) and 9 product categories.
Revenue = unit_price * transaction_qty.
Q1 = Jan–Mar, Q2 = Apr–Jun; both are compared as monthly averages.

Note: the generated data.ts uses JSON-style double quotes; run `npx prettier --write data.ts`
after regenerating so it matches the repo's formatting check.
"""

import csv
import json
import sys
from collections import defaultdict
from pathlib import Path

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('coffee-shop-sales-revenue.csv')
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).with_name('data.ts')

STORES = ['Astoria', "Hell's Kitchen", 'Lower Manhattan']
MONTHS = ['2023-01', '2023-02', '2023-03', '2023-04', '2023-05', '2023-06']
MONTH_LABELS = {
    '2023-01': '1月',
    '2023-02': '2月',
    '2023-03': '3月',
    '2023-04': '4月',
    '2023-05': '5月',
    '2023-06': '6月',
}
CATEGORY_LABELS = {
    'Coffee': '咖啡',
    'Tea': '茶饮',
    'Bakery': '烘焙',
    'Drinking Chocolate': '巧克力饮品',
    'Coffee beans': '咖啡豆',
    'Branded': '品牌周边',
    'Loose Tea': '散茶',
    'Flavours': '风味糖浆',
    'Packaged Chocolate': '包装巧克力',
}

Q1, Q2 = MONTHS[:3], MONTHS[3:]

rev_month = defaultdict(float)
orders_month = defaultdict(int)
rev_store_month = defaultdict(float)
orders_store_month = defaultdict(int)
rev_sc_month = defaultdict(float)

with SRC.open(newline='', encoding='utf-8-sig') as f:
    for row in csv.DictReader(f, delimiter='|'):
        qty = int(row['transaction_qty'])
        value = float(row['unit_price']) * qty
        month = row['transaction_date'][:7]
        store = row['store_location']
        category = row['product_category']
        rev_month[month] += value
        orders_month[month] += 1
        rev_store_month[(store, month)] += value
        orders_store_month[(store, month)] += 1
        rev_sc_month[(store, category, month)] += value

CATEGORIES = sorted({key[1] for key in rev_sc_month})


def r2(value):
    return round(value, 2)


def monthly_points(store=None):
    points = []
    for month in MONTHS:
        if store is None:
            revenue, orders = rev_month[month], orders_month[month]
        else:
            revenue = rev_store_month[(store, month)]
            orders = orders_store_month[(store, month)]
        points.append({'month': MONTH_LABELS[month], 'revenue': r2(revenue), 'orders': int(orders)})
    return points


def category_growth(store=None):
    rows = []
    for category in CATEGORIES:
        if store is None:
            q1 = sum(rev_sc_month[(s, category, m)] for s in STORES for m in Q1) / 3
            q2 = sum(rev_sc_month[(s, category, m)] for s in STORES for m in Q2) / 3
        else:
            q1 = sum(rev_sc_month[(store, category, m)] for m in Q1) / 3
            q2 = sum(rev_sc_month[(store, category, m)] for m in Q2) / 3
        rows.append((category, q1, q2, q2 - q1))
    total = sum(row[3] for row in rows)
    rows.sort(key=lambda row: -row[3])
    return [
        {
            'name': CATEGORY_LABELS.get(category, category),
            'q1Avg': r2(q1),
            'q2Avg': r2(q2),
            'growth': r2(growth),
            'sharePct': round(growth / total * 100, 1),
        }
        for category, q1, q2, growth in rows
    ]


def store_growth():
    rows = []
    for store in STORES:
        q1 = sum(rev_store_month[(store, m)] for m in Q1) / 3
        q2 = sum(rev_store_month[(store, m)] for m in Q2) / 3
        rows.append((store, q1, q2, q2 - q1))
    total = sum(row[3] for row in rows)
    rows.sort(key=lambda row: -row[3])
    return [
        {
            'store': store,
            'q1Avg': r2(q1),
            'q2Avg': r2(q2),
            'growth': r2(growth),
            'sharePct': round(growth / total * 100, 1),
        }
        for store, q1, q2, growth in rows
    ]


def q(value):
    return json.dumps(value, ensure_ascii=False)


def ts_rows(rows, indent='  '):
    return ',\n'.join(indent + json.dumps(row, ensure_ascii=False) for row in rows)


monthly_totals = monthly_points()
store_monthly = {store: monthly_points(store) for store in STORES}
stores = store_growth()
categories = category_growth()
store_categories = {store: category_growth(store) for store in STORES}

parts = []
parts.append('// 数据来源：Kaggle · Maven Roasters Coffee Shop Sales（CC0）。')
parts.append('// 由同目录 prepare_data.py 从 149,116 笔原始交易聚合生成，金额单位为美元。')
parts.append('// 口径：营收 = unit_price × transaction_qty；Q1 = 1—3 月，Q2 = 4—6 月，均取月均值。')
parts.append('')
parts.append('export type StoreName = "Astoria" | "Hell\'s Kitchen" | "Lower Manhattan";')
parts.append('')
parts.append('export interface MonthPoint {')
parts.append('  month: string;')
parts.append('  revenue: number;')
parts.append('  orders: number;')
parts.append('}')
parts.append('')
parts.append('export interface StoreGrowthRow {')
parts.append('  store: StoreName;')
parts.append('  q1Avg: number;')
parts.append('  q2Avg: number;')
parts.append('  growth: number;')
parts.append('  sharePct: number;')
parts.append('}')
parts.append('')
parts.append('export interface CategoryGrowthRow {')
parts.append('  name: string;')
parts.append('  q1Avg: number;')
parts.append('  q2Avg: number;')
parts.append('  growth: number;')
parts.append('  sharePct: number;')
parts.append('}')
parts.append('')
parts.append('export const stores: StoreName[] = ' + q(STORES) + ';')
parts.append('')
parts.append('export const monthlyTotals: MonthPoint[] = [')
parts.append(ts_rows(monthly_totals) + ',')
parts.append('];')
parts.append('')
parts.append('export const storeMonthly: Record<StoreName, MonthPoint[]> = {')
for store in STORES:
    parts.append('  ' + q(store) + ': [')
    parts.append(ts_rows(store_monthly[store], '    ') + ',')
    parts.append('  ],')
parts.append('};')
parts.append('')
parts.append('export const storeGrowth: StoreGrowthRow[] = [')
parts.append(ts_rows(stores) + ',')
parts.append('];')
parts.append('')
parts.append('export const categoryGrowth: CategoryGrowthRow[] = [')
parts.append(ts_rows(categories) + ',')
parts.append('];')
parts.append('')
parts.append('export const storeCategoryGrowth: Record<StoreName, CategoryGrowthRow[]> = {')
for store in STORES:
    parts.append('  ' + q(store) + ': [')
    parts.append(ts_rows(store_categories[store], '    ') + ',')
    parts.append('  ],')
parts.append('};')
parts.append('')

OUT.write_text('\n'.join(parts), encoding='utf-8')
print('wrote', OUT, '|', len(parts), 'lines')

# --- verification -------------------------------------------------------
total_growth = sum(row['growth'] for row in categories)
print('category growth sum:', round(total_growth, 2))
print('store growth sum   :', round(sum(row['growth'] for row in stores), 2))
print('top2 category share:', round((categories[0]['growth'] + categories[1]['growth']) / total_growth * 100, 1))
print('store spread       :', round(max(r['sharePct'] for r in stores) - min(r['sharePct'] for r in stores), 1))
print('store top2 shares  :', {s: round((store_categories[s][0]['growth'] + store_categories[s][1]['growth'])
                                        / sum(r['growth'] for r in store_categories[s]) * 100, 1) for s in STORES})
