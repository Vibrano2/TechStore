"""Atomic stock reservation/restore (H10)."""
from django.db import transaction

from apps.catalogue.models import Product, ProductVariant


class InsufficientStock(Exception):
    pass


def reserve_stock(items):
    """Decrement stock for resolved order items inside the caller's
    transaction. Items: dicts with product, variant, quantity.
    Raises InsufficientStock without partial decrements (atomic)."""
    # Lock rows in a stable order to avoid deadlocks.
    product_ids = sorted({i['product'].id for i in items})
    variant_ids = sorted({i['variant'].id for i in items if i.get('variant')})
    products = {
        p.id: p for p in Product.objects.select_for_update().filter(id__in=product_ids)
    }
    variants = {
        v.id: v for v in ProductVariant.objects.select_for_update().filter(id__in=variant_ids)
    }
    # Aggregate demand per stock pool first.
    demand = {}
    for i in items:
        key = ('variant', i['variant'].id) if i.get('variant') else ('product', i['product'].id)
        demand[key] = demand.get(key, 0) + i['quantity']
    for (kind, pk), qty in demand.items():
        pool = variants[pk] if kind == 'variant' else products[pk]
        if pool.stock < qty:
            raise InsufficientStock(
                f'Nicht genügend Lagerbestand für {pool}.'
            )
    for (kind, pk), qty in demand.items():
        pool = variants[pk] if kind == 'variant' else products[pk]
        pool.stock -= qty
        pool.save(update_fields=['stock'])


def restore_stock(order):
    """Return reserved stock exactly once (cancel/reject paths)."""
    if not order.stock_reserved:
        return False
    with transaction.atomic():
        locked = type(order).objects.select_for_update().get(pk=order.pk)
        if not locked.stock_reserved:
            return False
        for item in locked.items.all():
            if item.variant_id:
                ProductVariant.objects.filter(id=item.variant_id).update(
                    stock=_f_stock(item.quantity)
                )
            else:
                Product.objects.filter(id=item.product_id).update(
                    stock=_f_stock(item.quantity)
                )
        locked.stock_reserved = False
        locked.save(update_fields=['stock_reserved'])
        order.stock_reserved = False
    return True


def _f_stock(qty):
    from django.db.models import F
    return F('stock') + qty
