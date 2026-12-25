from decimal import Decimal
import hashlib
import secrets
from django.conf import settings
from django.db import models
from django.db.models import F, Q
from rest_framework import viewsets, filters, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from .models import Category, Brand, Product, ProductReview, ReviewHelpfulVote


class ReviewCreateThrottle(ScopedRateThrottle):
    scope = 'review_create'


class ReviewHelpfulThrottle(ScopedRateThrottle):
    scope = 'review_helpful'
from .serializers import (
    CategorySerializer,
    BrandSerializer,
    ProductListSerializer,
    ProductDetailSerializer,
    ProductReviewSerializer,
    CreateProductReviewSerializer,
)


class CataloguePagination(PageNumberPagination):
    # Storefront loads the whole (small) catalogue in one request;
    # page_size is honoured up to a sane cap instead of the fixed
    # 24/page waterfall (2026-12-25 empty-catalogue report).
    page_size = 24
    page_size_query_param = 'page_size'
    max_page_size = 100


class NoStoreCatalogueMixin:
    """Catalogue API responses must never be HTTP-cached.

    LiteSpeed was serving /api/v1/products/ with
    'Cache-Control: public, max-age=2592000' (30 days), so a browser
    that visited before products were activated kept the empty
    response. Explicit no-store from Django wins over host defaults.
    """

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response['Cache-Control'] = 'no-store'
        return response


class CategoryViewSet(NoStoreCatalogueMixin, viewsets.ReadOnlyModelViewSet):
    # Only categories with active products; counts are active-only
    # (archived mock products must not inflate storefront counts).
    queryset = Category.objects.annotate(
        product_count=models.Count(
            'products', filter=Q(products__status='active'))
    ).filter(product_count__gt=0)
    serializer_class = CategorySerializer
    lookup_field = 'slug'


class BrandViewSet(NoStoreCatalogueMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Brand.objects.annotate(
        active_products=models.Count(
            'products', filter=Q(products__status='active'))
    ).filter(active_products__gt=0)
    serializer_class = BrandSerializer
    lookup_field = 'slug'


class ProductViewSet(NoStoreCatalogueMixin, viewsets.ReadOnlyModelViewSet):
    pagination_class = CataloguePagination
    queryset = Product.objects.filter(status='active').select_related(
        'category', 'brand', 'emobility_compliance'
    ).prefetch_related('images', 'specifications', 'variants')
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductListSerializer

    def get_throttles(self):
        if self.action == 'reviews' and self.request.method == 'POST':
            return [ReviewCreateThrottle()]
        return super().get_throttles()

    def get_object(self):
        lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
        lookup_value = self.kwargs[lookup_url_kwarg]

        try:
            return self.get_queryset().get(slug=lookup_value)
        except Product.DoesNotExist:
            return self.get_queryset().get(id=lookup_value)

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params

        category = params.get('category')
        if category:
            qs = qs.filter(Q(category__slug__iexact=category) | Q(category__name__iexact=category))

        brand = params.get('brand')
        if brand:
            qs = qs.filter(Q(brand__slug__iexact=brand) | Q(brand__name__iexact=brand))

        road_legal = params.get('road_legal')
        if road_legal is not None:
            is_legal = road_legal.lower() in ('true', '1')
            if is_legal:
                # Only evidenced claims count as road-legal (M7).
                qs = qs.filter(
                    emobility_compliance__road_legal=True,
                    emobility_compliance__abe_available=True,
                ).filter(
                    Q(emobility_compliance__abe_number__gt='')
                    | Q(emobility_compliance__evidence_source__gt=''))
            else:
                qs = qs.filter(emobility_compliance__road_legal=False)

        in_stock = params.get('in_stock')
        if in_stock and in_stock.lower() in ('true', '1'):
            qs = qs.filter(stock__gt=0)

        min_price = params.get('min_price')
        if min_price:
            try:
                qs = qs.filter(price__gte=float(min_price))
            except ValueError:
                pass

        max_price = params.get('max_price')
        if max_price:
            try:
                qs = qs.filter(price__lte=float(max_price))
            except ValueError:
                pass

        search_query = params.get('q') or params.get('search')
        if search_query:
            # Tokenized AND search, DB-portable (SQLite now, Postgres
            # later); matches name/brand/category/specs/SKU (feature 2).
            for token in search_query.split()[:8]:
                qs = qs.filter(
                    Q(name__icontains=token) |
                    Q(short_description__icontains=token) |
                    Q(description__icontains=token) |
                    Q(brand__name__icontains=token) |
                    Q(category__name__icontains=token) |
                    Q(specifications__name__icontains=token) |
                    Q(specifications__value__icontains=token) |
                    Q(variants__sku__icontains=token)
                ).distinct()

        featured = params.get('featured')
        if featured and featured.lower() in ('true', '1'):
            qs = qs.filter(featured=True)
        on_sale = params.get('on_sale')
        if on_sale and on_sale.lower() in ('true', '1'):
            qs = qs.filter(original_price__isnull=False, original_price__gt=models.F('price'))

        sort = params.get('sort')
        if sort == 'price_asc':
            qs = qs.order_by('price', 'name')
        elif sort == 'price_desc':
            qs = qs.order_by('-price', 'name')
        elif sort == 'rating':
            qs = qs.order_by('-rating', '-review_count', 'name')
        elif sort == 'newest':
            qs = qs.order_by('-created_at')
        elif sort == 'name_asc':
            qs = qs.order_by('name')
        elif sort == 'name_desc':
            qs = qs.order_by('-name')
        elif sort == 'stock_desc':
            qs = qs.order_by('-stock', 'name')
        return qs

    @action(detail=False, methods=['get', 'post'])
    def compare(self, request):
        """Structured comparison of 2-4 real products (feature 1).
        Missing specs are explicit nulls, never invented."""
        raw = request.query_params.get('ids') or ''
        if request.method == 'POST':
            raw_ids = request.data.get('ids') or []
            ids = [str(i).strip() for i in raw_ids if str(i).strip()]
        else:
            ids = [i.strip() for i in raw.split(',') if i.strip()]
        ids = list(dict.fromkeys(ids))
        if len(ids) < 2 or len(ids) > 4:
            return Response({'error': 'Bitte 2 bis 4 Produkte zum Vergleich auswählen.'},
                            status=status.HTTP_400_BAD_REQUEST)
        found = {}
        for product in self.get_queryset().filter(Q(id__in=ids) | Q(slug__in=ids)):
            found[product.id] = product
            found[product.slug] = product
        products = [found[i] for i in ids if i in found]
        if len(products) != len(ids):
            missing = [i for i in ids if i not in found]
            return Response({'error': f'Produkt nicht gefunden: {", ".join(missing)}'},
                            status=status.HTTP_404_NOT_FOUND)
        spec_names = []
        for product in products:
            for spec in product.specifications.all():
                key = (spec.group, spec.name)
                if key not in spec_names:
                    spec_names.append(key)
        rows = []
        for group, name in spec_names:
            values = {}
            for product in products:
                match = next((sp.value for sp in product.specifications.all()
                              if sp.group == group and sp.name == name), None)
                values[product.id] = match  # null = not specified, honest
            rows.append({'group': group, 'name': name, 'values': values})
        return Response({
            'products': ProductDetailSerializer(products, many=True).data,
            'spec_rows': rows,
        })

    @action(detail=False, methods=['get'])
    def featured(self, request):
        featured_products = self.get_queryset().filter(featured=True)[:8]
        serializer = ProductListSerializer(featured_products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def deals(self, request):
        deal_products = self.get_queryset().filter(original_price__isnull=False)[:8]
        serializer = ProductListSerializer(deal_products, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'], url_path='reviews')
    def reviews(self, request, slug=None):
        product = self.get_object()

        if request.method == 'GET':
            reviews_qs = product.reviews.filter(status='approved').order_by('-created_at')
            total = reviews_qs.count()

            distribution = []
            for star in [5, 4, 3, 2, 1]:
                count = reviews_qs.filter(rating=star).count()
                pct = round((count / total) * 100) if total > 0 else 0
                distribution.append({
                    "stars": star,
                    "count": count,
                    "percentage": pct
                })

            serializer = ProductReviewSerializer(reviews_qs, many=True)
            return Response({
                "productId": product.id,
                "averageRating": float(reviews_qs.aggregate(models.Avg('rating'))['rating__avg'] or 0),
                "totalReviews": total,
                "distribution": distribution,
                "reviews": serializer.data
            })

        serializer = CreateProductReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        user = request.user if request.user and request.user.is_authenticated else None
        author_email = data['author_email'].lower().strip()

        # Verified-buyer only with proven purchase: authenticated owner
        # of a paid order containing the product, or its guest token.
        # An email claim alone never verifies (C7).
        from apps.orders.models import Order
        from apps.orders.guest_access import guest_token_valid
        is_verified = False
        if user:
            is_verified = Order.objects.filter(
                user=user, items__product=product, payment_status='paid'
            ).exists()
        if not is_verified:
            guest_token = request.headers.get('X-Guest-Access-Token') or request.data.get('guest_token')
            if guest_token:
                for candidate in Order.objects.filter(
                    items__product=product, payment_status='paid'
                ):
                    if guest_token_valid(guest_token, candidate):
                        is_verified = True
                        break

        review_id = f"REV-{secrets.token_hex(4).upper()}"
        review = ProductReview.objects.create(
            id=review_id,
            product=product,
            user=user,
            author_name=data['author_name'].strip(),
            author_email=author_email,
            rating=data['rating'],
            title=data['title'].strip(),
            comment=data['comment'].strip(),
            is_verified_buyer=is_verified,
            status='pending',  # moderation before publication
        )

        approved_reviews = product.reviews.filter(status='approved')
        avg_rating = approved_reviews.aggregate(models.Avg('rating'))['rating__avg'] or 0
        product.rating = Decimal(str(round(avg_rating, 1)))
        product.review_count = approved_reviews.count()
        product.save(update_fields=['rating', 'review_count'])

        return Response(ProductReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class ReviewViewSet(viewsets.GenericViewSet):
    queryset = ProductReview.objects.filter(status='approved')
    serializer_class = ProductReviewSerializer
    throttle_classes = [ReviewHelpfulThrottle]

    @action(detail=True, methods=['post'])
    def helpful(self, request, pk=None):
        review = ProductReview.objects.filter(id=pk, status='approved').first()
        if not review:
            return Response({"error": "Bewertung nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        # One vote per voter (L1): keyed hash of user id or client IP,
        # unique constraint makes the increment race-safe.
        if request.user and request.user.is_authenticated:
            voter = f"user:{request.user.id}"
        else:
            ip = (request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
                  or request.META.get('REMOTE_ADDR', ''))
            voter = f"ip:{ip}"
        voter_key = hashlib.sha256(
            f"{voter}:{settings.SECRET_KEY}".encode()).hexdigest()
        _, created = ReviewHelpfulVote.objects.get_or_create(
            review=review, voter_key=voter_key)
        if created:
            ProductReview.objects.filter(pk=review.pk).update(
                helpful_count=F('helpful_count') + 1)
            review.refresh_from_db(fields=['helpful_count'])
        return Response({
            "id": review.id,
            "helpfulCount": review.helpful_count,
            "message": "Danke für Ihr Feedback!"
        })
